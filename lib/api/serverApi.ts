import { cookies } from 'next/headers';
import { api } from './api';
import type { CreateNotePayload, Note, NoteTag } from '@/types/note';
import type { User } from '@/types/user';

export interface FetchNotesParams {
  page: number;
  perPage: number;
  search?: string;
  tag?: NoteTag;
}

export interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}

type NotesPayload = Note[] | { notes?: Note[]; totalPages?: number };

function normalizeNotes(data: NotesPayload): FetchNotesResponse {
  if (Array.isArray(data)) return { notes: data, totalPages: 1 };
  return { notes: data.notes ?? [], totalPages: data.totalPages ?? 1 };
}

async function resolveCookieHeader(cookieHeader?: string): Promise<string> {
  if (cookieHeader !== undefined) return cookieHeader;
  return (await cookies()).toString();
}

export async function fetchNotes(
  params: FetchNotesParams,
  cookieHeader?: string,
): Promise<FetchNotesResponse> {
  const cookie = await resolveCookieHeader(cookieHeader);
  const { data } = await api.get<NotesPayload>('/notes', {
    params: {
      page: params.page,
      perPage: params.perPage,
      ...(params.search ? { search: params.search } : {}),
      ...(params.tag ? { tag: params.tag } : {}),
    },
    headers: { Cookie: cookie },
  });
  return normalizeNotes(data);
}

export async function fetchNoteById(id: string, cookieHeader?: string): Promise<Note> {
  const cookie = await resolveCookieHeader(cookieHeader);
  const { data } = await api.get<Note>(`/notes/${encodeURIComponent(id)}`, {
    headers: { Cookie: cookie },
  });
  return data;
}

export async function getMe(cookieHeader?: string): Promise<User> {
  const cookie = await resolveCookieHeader(cookieHeader);
  const { data } = await api.get<User>('/users/me', {
    headers: { Cookie: cookie },
  });
  return data;
}

export interface SessionCheckResult {
  success: boolean;
  setCookies: string[];
}

export async function checkSession(cookieHeader: string): Promise<SessionCheckResult> {
  try {
    const { data, headers } = await api.get<{ success?: boolean }>('/auth/session', {
      headers: { Cookie: cookieHeader },
    });
    const rawSetCookie = headers['set-cookie'];
    return {
      // The backend returns a user object for a valid session and an empty body otherwise.
      success: Boolean(data && (data.success === true || Object.keys(data).length > 0)),
      setCookies: Array.isArray(rawSetCookie) ? rawSetCookie : rawSetCookie ? [rawSetCookie] : [],
    };
  } catch {
    return { success: false, setCookies: [] };
  }
}

export type ServerCreateNotePayload = CreateNotePayload;
