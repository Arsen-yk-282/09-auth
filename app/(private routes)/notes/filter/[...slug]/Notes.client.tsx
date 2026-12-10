'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useDebouncedCallback } from 'use-debounce';
import { fetchNotes } from '@/lib/api/clientApi';
import type { NoteTag } from '@/types/note';
import NoteList from '@/components/NoteList/NoteList';
import Pagination from '@/components/Pagination/Pagination';
import SearchBox from '@/components/SearchBox/SearchBox';
import css from './NotesPage.module.css';

const PER_PAGE = 12;

interface NotesClientProps {
  tag: NoteTag | undefined;
}

export default function NotesClient({ tag }: NotesClientProps) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const queryKey = useMemo(
    () => ['notes', tag ?? 'all', page, search, PER_PAGE],
    [tag, page, search],
  );
  const notesQuery = useQuery({
    queryKey,
    queryFn: () => fetchNotes({ page, perPage: PER_PAGE, search, tag }),
    placeholderData: keepPreviousData,
  });

  const debouncedSearch = useDebouncedCallback((value: string) => {
    setPage(1);
    setSearch(value.trim());
  }, 400);

  const notes = notesQuery.data?.notes ?? [];
  const totalPages = notesQuery.data?.totalPages ?? 1;

  return (
    <main className={css.app}>
      <div className={css.toolbar}>
        <SearchBox onSearch={debouncedSearch} />
        <Link className={css.button} href="/notes/action/create">Create note +</Link>
      </div>
      {notesQuery.isPending && <p className={css.status}>Loading, please wait...</p>}
      {notesQuery.isError && (
        <p className={css.error}>Could not fetch the list of notes. {notesQuery.error.message}</p>
      )}
      {!notesQuery.isPending && !notesQuery.isError && notes.length === 0 && (
        <p className={css.empty}>
          {search ? 'No notes match your search.' : 'No notes yet. Create your first note.'}
        </p>
      )}
      {notes.length > 0 && <NoteList notes={notes} />}
      {totalPages > 1 && (
        <Pagination pageCount={totalPages} currentPage={page} onPageChange={setPage} />
      )}
    </main>
  );
}
