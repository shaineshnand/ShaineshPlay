import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="app-main">
      <div className="page-intro">
        <div className="empty-state">
          <h2>We can’t find that title</h2>
          <p>It isn’t in the ShaineshPlay collection.</p>
          <Link className="btn-play" href="/movies">
            Browse movies
          </Link>
        </div>
      </div>
    </main>
  );
}
