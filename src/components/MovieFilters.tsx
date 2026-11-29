'use client';

import { useRouter } from 'next/navigation';
import type { Genre } from '@/types/title';

export function MovieFilters({
  base,
  genre,
  year,
  length,
  sort,
  genres,
  years,
  showLength = true,
}: {
  base: '/movies' | '/series';
  genre: string;
  year: string;
  length: string;
  sort: string;
  genres: Genre[];
  years: number[];
  showLength?: boolean;
}) {
  const router = useRouter();

  function update(key: string, value: string) {
    const next = { genre, year, length, sort, [key]: value };
    const params = new URLSearchParams();
    if (next.genre) params.set('genre', next.genre);
    if (next.year) params.set('year', next.year);
    if (showLength && next.length) params.set('length', next.length);
    if (next.sort) params.set('sort', next.sort);
    const query = params.toString();
    router.push(query ? `${base}?${query}` : base);
  }

  return (
    <div className="filters">
      <label>
        Category
        <select value={genre} onChange={(event) => update('genre', event.target.value)} aria-label="Category">
          <option value="">All</option>
          {genres.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Year
        <select value={year} onChange={(event) => update('year', event.target.value)} aria-label="Year">
          <option value="">Any</option>
          {years.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      {showLength && (
        <label>
          Duration
          <select value={length} onChange={(event) => update('length', event.target.value)} aria-label="Duration">
            <option value="">Any length</option>
            <option value="short">Under 30 minutes</option>
            <option value="feature">Feature length</option>
            <option value="long">2 hours or more</option>
          </select>
        </label>
      )}
      <label>
        Sort
        <select value={sort} onChange={(event) => update('sort', event.target.value)} aria-label="Sort">
          <option value="">Popular</option>
          <option value="rating">Top rated</option>
          <option value="newest">Newest</option>
        </select>
      </label>
    </div>
  );
}
