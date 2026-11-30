// Saves the interview in this browser only (IndexedDB), so a refresh never loses a recording.
// "Delete everything" wipes the whole database.
import type { Coverage, Profile, Turn } from './engine/engine';

export interface Session {
  id: string;
  profile: Profile;
  turns: Turn[];
  coverage: Coverage;
  usedEntities: string[];
  lastScores?: Record<string, number>;
  demo: boolean;
  createdAt: string;
}

const DB = 'tell-me-again', VERSION = 1;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, VERSION);
    r.onupgradeneeded = () => { r.result.createObjectStore('sessions'); r.result.createObjectStore('audio'); };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

async function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const req = fn(db.transaction(store, mode).objectStore(store));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export const saveSession = (s: Session) => tx('sessions', 'readwrite', (st) => st.put(s, 'current')).catch(() => undefined);
export const loadSession = () => tx<Session | undefined>('sessions', 'readonly', (st) => st.get('current')).catch(() => undefined);
export const saveAudio = (turnId: string, blob: Blob) => tx('audio', 'readwrite', (st) => st.put(blob, turnId)).catch(() => undefined);
export const loadAudio = (turnId: string) => tx<Blob | undefined>('audio', 'readonly', (st) => st.get(turnId)).catch(() => undefined);

export function deleteEverything(): Promise<void> {
  return new Promise((resolve) => { const r = indexedDB.deleteDatabase(DB); r.onsuccess = r.onerror = r.onblocked = () => resolve(); });
}
