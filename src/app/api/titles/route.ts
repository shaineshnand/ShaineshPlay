import { getTitleCards, hasTmdb, TmdbError } from '@/lib/tmdb';

export async function GET(request: Request) {
  if (!hasTmdb()) return Response.json({ error: 'TMDB is not configured' }, { status: 503 });
  const ids = new URL(request.url).searchParams.get('ids') ?? '';
  const keys = ids.split(',').map((key) => key.trim()).filter(Boolean);
  try {
    const titles = await getTitleCards(keys);
    return Response.json(titles);
  } catch (error) {
    const status = error instanceof TmdbError ? error.status : 500;
    return Response.json({ error: 'Could not load titles' }, { status });
  }
}
