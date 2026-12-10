import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { fetchNotes } from '@/lib/api/serverApi';
import { getQueryClient } from '@/lib/getQueryClient';
import type { NoteTag } from '@/types/note';
import NotesClient from './Notes.client';

const PER_PAGE = 12;
const allowedTags: NoteTag[] = ['Todo', 'Work', 'Personal', 'Meeting', 'Shopping'];

interface NotesFilterPageProps {
  params: Promise<{ slug: string[] }>;
}

function resolveTag(slug: string): NoteTag | undefined {
  if (slug === 'all') return undefined;
  return allowedTags.includes(slug as NoteTag) ? (slug as NoteTag) : undefined;
}

export default async function NotesFilterPage({ params }: NotesFilterPageProps) {
  const { slug } = await params;
  if (!slug || slug.length !== 1) notFound();

  const selectedSlug = slug[0];
  const tag = resolveTag(selectedSlug);
  if (selectedSlug !== 'all' && !tag) notFound();

  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();
  const queryClient = getQueryClient();
  const queryKey = ['notes', tag ?? 'all', 1, '', PER_PAGE];

  await queryClient.prefetchQuery({
    queryKey,
    queryFn: () => fetchNotes({ page: 1, perPage: PER_PAGE, tag }, cookieHeader),
  });

  const queryState = queryClient.getQueryState(queryKey);
  if (queryState?.status === 'error') throw queryState.error;

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient tag={tag} key={tag ?? 'all'} />
    </HydrationBoundary>
  );
}
