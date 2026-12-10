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
  if (Array.isArray(data)) {
    return { notes: data, totalPages: 1 };
  }
  return { notes: data.notes ?? [], totalPages: data.totalPages ?? 1 };
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface SessionResponse {
  success: boolean;
}

export async function fetchNotes(params: FetchNotesParams): Promise<FetchNotesResponse> {
  const { data } = await api.get<NotesPayload>('/notes', {
    params: {
      page: params.page,
      perPage: params.perPage,
      ...(params.search ? { search: params.search } : {}),
      ...(params.tag ? { tag: params.tag } : {}),
    },
  });
  return normalizeNotes(data);
}

export async function fetchNoteById(id: string): Promise<Note> {
  const { data } = await api.get<Note>(`/notes/${encodeURIComponent(id)}`);
  return data;
}

export async function createNote(payload: CreateNotePayload): Promise<Note> {
  const { data } = await api.post<Note>('/notes', payload);
  return data;
}

export async function deleteNote(id: string): Promise<Note> {
  const { data } = await api.delete<Note>(`/notes/${encodeURIComponent(id)}`);
  return data;
}

export async function register(credentials: AuthCredentials): Promise<User> {
  const { data } = await api.post<User>('/auth/register', credentials);
  return data;
}

export async function login(credentials: AuthCredentials): Promise<User> {
  const { data } = await api.post<User>('/auth/login', credentials);
  return data;
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
}

export async function checkSession(): Promise<SessionResponse> {
  const { data } = await api.get<SessionResponse>('/auth/session');
  return data;
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>('/users/me');
  return data;
}

export async function updateMe(payload: { username: string }): Promise<User> {
  const { data } = await api.patch<User>('/users/me', payload);
  return data;
}
