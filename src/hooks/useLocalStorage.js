import { useEffect, useState } from 'react';
import { loadStorage, saveStorage } from '../utils/storage';

export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => loadStorage(key, initialValue));
  useEffect(() => saveStorage(key, value), [key, value]);
  return [value, setValue];
}
