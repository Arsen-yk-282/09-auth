'use client';

import { useState } from 'react';
import css from './SearchBox.module.css';

interface SearchBoxProps {
  onSearch: (value: string) => void;
}

export default function SearchBox({ onSearch }: SearchBoxProps) {
  const [value, setValue] = useState('');
  return (
    <input
      className={css.input}
      type="search"
      value={value}
      placeholder="Search notes..."
      aria-label="Search notes"
      onChange={(event) => {
        setValue(event.target.value);
        onSearch(event.target.value);
      }}
    />
  );
}
