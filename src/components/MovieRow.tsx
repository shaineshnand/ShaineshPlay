'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Title } from '@/types/title';
import { MovieCard } from './MovieCard';

export function MovieRow({ title, items, href }: { title: string; items: Title[]; href?: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  if (items.length === 0) return null;

  function scrollBy(direction: number) {
    const node = scroller.current;
    if (!node) return;
    node.scrollBy({ left: direction * Math.max(node.clientWidth * 0.8, 240), behavior: 'smooth' });
  }

  return (
    <section className="rail">
      <div className="rail-head">
        <h2>{title}</h2>
        <div className="rail-nav">
          {href && (
            <Link href={href} className="rail-more">
              Explore all
            </Link>
          )}
          <button type="button" className="rail-btn" aria-label={`Scroll ${title} back`} onClick={() => scrollBy(-1)}>
            <ChevronLeft size={18} />
          </button>
          <button type="button" className="rail-btn" aria-label={`Scroll ${title} forward`} onClick={() => scrollBy(1)}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className="rail-scroller" ref={scroller}>
        {items.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>
    </section>
  );
}
