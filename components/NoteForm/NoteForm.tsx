'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createNote } from '@/lib/api/clientApi';
import { useNoteStore } from '@/lib/store/noteStore';
import type { CreateNotePayload, NoteTag } from '@/types/note';
import css from './NoteForm.module.css';

export default function NoteForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const draft = useNoteStore((state) => state.draft);
  const setDraft = useNoteStore((state) => state.setDraft);
  const clearDraft = useNoteStore((state) => state.clearDraft);
  const [isHydrated, setIsHydrated] = useState(false);

  const createMutation = useMutation({ mutationFn: createNote });

  useEffect(() => {
    Promise.resolve(useNoteStore.persist.rehydrate())
      .catch(() => undefined)
      .finally(() => setIsHydrated(true));
  }, []);

  const formAction = async (formData: FormData) => {
    const payload: CreateNotePayload = {
      title: String(formData.get('title') ?? '').trim(),
      content: String(formData.get('content') ?? ''),
      tag: String(formData.get('tag') ?? 'Todo') as NoteTag,
    };

    try {
      await createMutation.mutateAsync(payload);
      clearDraft();
      await queryClient.invalidateQueries({ queryKey: ['notes'] });
      router.push('/notes/filter/all');
      router.refresh();
    } catch {
      // Preserve the draft to let the user retry.
    }
  };

  if (!isHydrated) return <p>Loading draft...</p>;

  return (
    <form className={css.form} action={formAction}>
      <div className={css.formGroup}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          name="title"
          type="text"
          className={css.input}
          minLength={3}
          maxLength={50}
          required
          defaultValue={draft.title}
          onChange={(event) => setDraft({ title: event.currentTarget.value })}
        />
      </div>
      <div className={css.formGroup}>
        <label htmlFor="content">Content</label>
        <textarea
          id="content"
          name="content"
          rows={6}
          className={css.textarea}
          maxLength={500}
          defaultValue={draft.content}
          onChange={(event) => setDraft({ content: event.currentTarget.value })}
        />
      </div>
      <div className={css.formGroup}>
        <label htmlFor="tag">Tag</label>
        <select
          id="tag"
          name="tag"
          className={css.select}
          defaultValue={draft.tag}
          onChange={(event) => setDraft({ tag: event.currentTarget.value as NoteTag })}
        >
          <option value="Todo">Todo</option>
          <option value="Work">Work</option>
          <option value="Personal">Personal</option>
          <option value="Meeting">Meeting</option>
          <option value="Shopping">Shopping</option>
        </select>
      </div>
      {createMutation.isError && (
        <p className={css.error} role="alert">Could not create the note. Please try again.</p>
      )}
      <div className={css.actions}>
        <button type="button" className={css.cancelButton} onClick={() => router.back()}>Cancel</button>
        <button type="submit" className={css.submitButton} disabled={createMutation.isPending}>
          {createMutation.isPending ? 'Creating...' : 'Create note'}
        </button>
      </div>
    </form>
  );
}
