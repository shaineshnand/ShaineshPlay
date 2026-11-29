'use client';

import { usePathname } from 'next/navigation';

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith('/watch')) return null;

  return (
    <footer className="site-footer">
      <p>ShaineshPlay</p>
      <a className="tmdb-credit" href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">
        Data from TMDB
      </a>
    </footer>
  );
}
