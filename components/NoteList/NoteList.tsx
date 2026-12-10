'use client';

import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteNote } from '@/lib/api/clientApi';
import type { Note } from '@/types/note';
import css from './NoteList.module.css';

interface NoteListProps {
  notes: Note[];
}

const tagLabels: Record<Note['tag'], string> = {
  Todo: 'Todo',
  Work: 'Work',
  Personal: 'Personal',
  Meeting: 'Meeting',
  Shopping: 'Shopping',
};

export default function NoteList({ notes }: NoteListProps) {
  const queryClient = useQueryClient();
  const deleteMutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: async (_deletedNote, deletedId) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['notes'] }),
        queryClient.invalidateQueries({ queryKey: ['note', deletedId] }),
      ]);
    },
  });

  if (notes.length === 0) return null;

  return (
    <ul className={css.list}>
      {notes.map((note) => (
        <li className={css.listItem} key={note.id}>
          <span className={css.tag}>{tagLabels[note.tag]}</span>
          <h2 className={css.title}>{note.title}</h2>
          <p className={css.content}>{note.content}</p>
          <div className={css.footer}>
            <Link className={css.link} href={`/notes/${note.id}`}>View details</Link>
            <button
              className={css.button}
              type="button"
              onClick={() => deleteMutation.mutate(note.id)}
              disabled={deleteMutation.isPending && deleteMutation.variables === note.id}
            >
              {deleteMutation.isPending && deleteMutation.variables === note.id ? 'Deleting...' : 'Delete'}
            </button>
          </div>
          {deleteMutation.isError && deleteMutation.variables === note.id && (
            <p role="alert">Could not delete the note. Please try again.</p>
          )}
        </li>
      ))}
    </ul>
  );
}
