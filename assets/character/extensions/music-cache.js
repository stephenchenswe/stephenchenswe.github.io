import { audioFile } from '../../music-formats.js?v=777';
const root = new URL('../../music/', import.meta.url);
const prepared = new Map(), pending = new Map();
let catalogue;
export const clean = names => [...new Set(names.filter(audioFile))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
export function musicIndex() {
  return catalogue ??= (async() => {
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 10000);
    try {
      const r = await fetch(new URL('../../music-index.json', import.meta.url), {
        priority: 'low',
        cache: 'no-cache',
        signal: controller.signal
        });
      const songs = r.ok ? await r.json() : [];
      return Array.isArray(songs) ? clean(songs) : [];
    } catch {
      return []
    }
    finally {
      clearTimeout(timer)
    }
    })();
}

export function musicURL(name) {
  return prepared.get(name) || new URL(encodeURIComponent(name), root).href;
}

export function warmTrack(name) {
  if (!audioFile(name) || globalThis.localStudio) return false;
  if (prepared.has(name)) return true;
  if (pending.has(name)) return pending.get(name).request;
  const controller = new AbortController();
  const task = (async() => {
    const timer = setTimeout(() => controller.abort(), 120000);
    try {
      const r = await fetch(musicURL(name), { signal: controller.signal, priority: 'low', credentials: 'omit' });
      if (!r.ok || r.status === 206 || /html/i.test(r.headers.get('content-type') || '')) return false;
      const blob = await r.blob();
      if (!blob.size || prepared.size >= 3) return false;
      prepared.set(name, URL.createObjectURL(blob));
      return true;
    } catch {
      return false
    }
    finally {
      clearTimeout(timer);
      pending.delete(name)
    }
    })();
  pending.set(name, { controller, request: task });
  return task;
}

export function playURL(name) {
  // Preserve the user activation for play(), even during an unfinished fetch.
  pending.get(name)?.controller.abort();
  return musicURL(name);
}
if (typeof window !== 'undefined') window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  for (const task of pending.values()) task.controller.abort();
  for (const url of prepared.values()) URL.revokeObjectURL(url);
  prepared.clear();
  });
