export type StoredSavedDocument<T> = {
  record: { id: number; recipientId: number; createdAt?: number; updatedAt?: number };
  mode: 'view' | 'edit';
  original: T;
  values: T;
};

export const readSavedDocumentSession = <T>(key?: string): StoredSavedDocument<T> | null => {
  if (!key) return null;
  try {
    const state: unknown = JSON.parse(window.sessionStorage.getItem(key) ?? 'null');
    if (!state || typeof state !== 'object') return null;
    const stored = state as Partial<StoredSavedDocument<T>>;
    if (
      typeof stored.record?.id !== 'number' ||
      typeof stored.record.recipientId !== 'number' ||
      (stored.mode !== 'view' && stored.mode !== 'edit') ||
      !stored.original ||
      typeof stored.original !== 'object' ||
      !stored.values ||
      typeof stored.values !== 'object'
    )
      return null;
    return stored as StoredSavedDocument<T>;
  } catch {
    return null;
  }
};
