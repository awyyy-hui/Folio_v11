import type { AppStoreData } from '../types/vocab';
import { createInitialStoreData, validateBackupData } from './studyEngine';

const DB_NAME = 'kaoyan_list_vocab_db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const RECORD_KEY = 'main_store_v2';
const LS_FALLBACK_KEY = 'kaoyan_list_vocab_fallback_v2';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'));
  });
}

function readLocalStorageFallback(): AppStoreData | null {
  try {
    const raw = window.localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) return null;
    return validateBackupData(JSON.parse(raw));
  } catch {
    return null;
  }
}

function writeLocalStorageFallback(data: AppStoreData): void {
  try {
    window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota / privacy mode errors
  }
}

export async function loadAppStore(): Promise<AppStoreData> {
  // A save may still be inside the debounce window; the pending snapshot
  // is newer than anything on disk, so it wins.
  if (pendingSave !== null) return pendingSave;
  try {
    const db = await openDatabase();
    const record = await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(RECORD_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    db.close();

    const validated = validateBackupData(record);
    if (validated) {
      return validated;
    }
  } catch {
    // Fall back to localStorage below
  }

  return readLocalStorageFallback() ?? createInitialStoreData();
}

/**
 * Debounced persistence: every study tap used to JSON.stringify the whole
 * store and write it twice (localStorage mirror + IndexedDB). Consecutive
 * saves within SAVE_DEBOUNCE_MS now collapse into one write of the latest
 * snapshot; the page-hide flush below covers tab close / backgrounding.
 * Crash caveat: at most ~400ms of progress can be lost if the WebView is
 * killed before the timer fires — the in-memory store (storeRef in App)
 * is unaffected, only the on-disk copy lags.
 */
const SAVE_DEBOUNCE_MS = 400;

let pendingSave: AppStoreData | null = null;
let saveTimer: number | null = null;

function clearSaveTimer(): void {
  if (saveTimer !== null) {
    window.clearTimeout(saveTimer);
    saveTimer = null;
  }
}

async function writeAppStore(data: AppStoreData): Promise<void> {
  // The localStorage mirror joins the same debounced queue — it is no
  // longer written synchronously on every save.
  writeLocalStorageFallback(data);
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(data, RECORD_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // localStorage mirror already saved
  }
}

/** Writes the newest pending snapshot now, if any (timer or page-hide). */
function flushPendingSave(): void {
  clearSaveTimer();
  if (pendingSave === null) return;
  const data = pendingSave;
  pendingSave = null;
  void writeAppStore(data);
}

// Flush on hide so a backgrounded/killed tab does not wait out the timer.
// Registered once at module load; harmless in Node/test (no window).
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPendingSave();
  });
  window.addEventListener('pagehide', flushPendingSave);
}

export async function saveAppStore(data: AppStoreData): Promise<void> {
  // Signature unchanged: resolves immediately, callers never wait on the
  // debounce. Only the latest snapshot is kept, so a burst of taps costs
  // one disk write instead of one per tap.
  pendingSave = data;
  if (saveTimer === null) {
    saveTimer = window.setTimeout(flushPendingSave, SAVE_DEBOUNCE_MS);
  }
  return Promise.resolve();
}

/** Triggers a standard browser file download from string content */
export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Checks if browser supports sharing a Markdown File via Web Share API */
export function canShareMarkdownFile(filename: string, content: string): boolean {
  if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) {
    return false;
  }
  try {
    const file = new File([content], filename, { type: 'text/markdown;charset=utf-8' });
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

/** Shares a Markdown file via native Web Share API (for WeChat/Notes on mobile) */
export async function shareMarkdownFile(filename: string, content: string, title: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.share) {
    return false;
  }
  try {
    const file = new File([content], filename, { type: 'text/markdown;charset=utf-8' });
    await navigator.share({
      title,
      files: [file],
    });
    return true;
  } catch {
    return false;
  }
}
