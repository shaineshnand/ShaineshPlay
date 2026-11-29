import { TmdbError, hasTmdb } from '@/lib/tmdb';
import { TmdbSetup } from './TmdbSetup';

export async function loadTmdb<T>(loader: () => Promise<T>) {
  if (!hasTmdb()) return { missing: true as const, invalid: false, data: null };
  try {
    return { missing: false as const, invalid: false, data: await loader() };
  } catch (error) {
    if (error instanceof TmdbError && (error.status === 401 || error.status === 403)) {
      return { missing: false as const, invalid: true, data: null };
    }
    throw error;
  }
}
