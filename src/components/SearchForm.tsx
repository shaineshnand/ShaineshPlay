'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function SearchForm({ initial = '' }: { initial?: string }) {
  const router = useRouter();
  const [query, setQuery] = useState(initial);

  return (
    <form
      className="search-form"
      onSubmit={(event) => {
        event.preventDefault();
        const q = query.trim();
        router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
      }}
    >
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Titles, people, genres"
        aria-label="Search movies"
      />
      <button className="btn-play" type="submit">
        Search
      </button>
    </form>
  );
}
