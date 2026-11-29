export type ProgressEntry = {
  time: number;
  duration: number;
  updated: number;
};

export const PROGRESS_KEY = 'shaineshplay-progress';

export function readProgress(): Record<string, ProgressEntry> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ProgressEntry>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function writeProgress(entries: Record<string, ProgressEntry>) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(entries));
}

export function canResume(entry: ProgressEntry | undefined) {
  if (!entry || entry.duration <= 0) return false;
  return entry.time > 15 && entry.time / entry.duration < 0.95;
}
