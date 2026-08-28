export const STORAGE_KEYS = {
  history: 'cgpaCalculator.history',
  gradeScale: 'cgpaCalculator.gradeScale',
  theme: 'cgpaCalculator.theme',
};

export function safeParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function loadStorage(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    return safeParse(window.localStorage.getItem(key), fallback);
  } catch {
    return fallback;
  }
}

export function saveStorage(key, value) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
