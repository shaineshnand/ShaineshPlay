export function TmdbSetup({ invalid = false }: { invalid?: boolean }) {
  return (
    <main className="app-main">
      <div className="empty-state">
        <h1>Connect The Movie Database</h1>
        <p>
          {invalid
            ? 'TMDB rejected the API key in .env.local. Check the key, save the file, and restart the app.'
            : 'ShaineshPlay loads posters, ratings, movies, and series from TMDB. Add your free API key, then restart.'}
        </p>
        <ol className="setup-steps">
          <li>
            Create a key at{' '}
            <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noreferrer">
              themoviedb.org/settings/api
            </a>
            .
          </li>
          <li>
            Put <code>TMDB_API_KEY=your_key</code> in <code>.env.local</code>.
          </li>
          <li>Stop the app and run <code>npm run dev</code> again.</li>
        </ol>
      </div>
    </main>
  );
}
