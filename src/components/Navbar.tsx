'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';

const links = [
  { href: '/', label: 'Home', match: (path: string) => path === '/' },
  { href: '/movies', label: 'Movies', match: (path: string) => path === '/movies' || path.startsWith('/movie/') },
  { href: '/series', label: 'Series', match: (path: string) => path === '/series' || path.startsWith('/tv/') },
  { href: '/my-list', label: 'My List', match: (path: string) => path.startsWith('/my-list') },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  if (pathname.startsWith('/watch')) return null;

  function onSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get('q') ?? query).trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
    setOpen(false);
  }

  return (
    <header className="topbar">
      <Link href="/" className="logo" aria-label="ShaineshPlay home">
        <b>Shainesh</b>Play
      </Link>
      <nav className="top-links" aria-label="Main">
        {links.map((link) => (
          <Link key={link.href} href={link.href} aria-current={link.match(pathname) ? 'page' : undefined}>
            {link.label}
          </Link>
        ))}
      </nav>
      <form className="top-search" onSubmit={onSearch}>
        <Search size={16} />
        <input
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search"
          aria-label="Search"
        />
      </form>
      <Link href="/my-list" className="avatar" aria-label="My List">
        S
      </Link>
      <button type="button" className="menu-hit" aria-label="Menu" onClick={() => setOpen((value) => !value)}>
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      {open && (
        <nav className="mobile-links">
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
