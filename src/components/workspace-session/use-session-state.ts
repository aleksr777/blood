import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

export const readSessionState = <T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): T => {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const useSessionState = <T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): [T, Dispatch<SetStateAction<T>>] => {
  const [value, setValue] = useState<T>(() => readSessionState(key, fallback, isValid));
  useEffect(() => {
    try {
      if (value === fallback) window.sessionStorage.removeItem(key);
      else window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Не удалось сохранить состояние окна:', error);
    }
  }, [key, fallback, value]);
  return [value, setValue];
};

export const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';
export const isStringRecord = (value: unknown): value is Record<string, string> =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.values(value).every((item) => typeof item === 'string');
