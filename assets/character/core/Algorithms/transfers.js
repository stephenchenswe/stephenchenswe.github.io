// A transport shared by the live renderer and its idle queue. Keep packed
// bytes only here. Decoding, parsing and GPU upload require an actual wearer.
const pending = new Map(), resident = new Map(), fetched = new Set();
const maxResident = (navigator.deviceMemory <= 4 ? 24 : 48) * 1024 * 1024;
const cacheName = 'portfolio-mesh-670';
let size = 0, cache, paused = false;

function storage() {
  return cache ??= (async() => {
    try {
      if (!globalThis.caches || globalThis.localStudio) return null;
      const active = await caches.open(cacheName);
      for (const name of await caches.keys()) {
        if (/^portfolio-mesh-\d+$/.test(name) && name !== cacheName) void caches.delete(name).catch (() => {});
      }
      return active;
    } catch {
      return null
    }
    })();
}

function retain(key, data) {
  if (resident.has(key)) size -= resident.get(key).byteLength;
  resident.delete(key);
  resident.set(key, data);
  size += data.byteLength;
  while (size > maxResident && resident.size) {
    const first = resident.keys().next().value;
    size -= resident.get(first).byteLength;
    resident.delete(first);
  }
}
async function network(url, job, reload) {
  const timer = setTimeout(() => job.abort.abort(), job.idle ? 120000 : 240000);
  try {
    const options = {
      signal: job.abort.signal,
      redirect: 'error',
      credentials: 'omit',
      cache: reload ? 'reload' : 'default',
      priority: job.idle ? 'low' : 'auto'
    };
    const parts = [];
    for (const suffix of url.pathname.endsWith('/college-fellow.vrm.bin') ? ['.1', '.2'] : ['']) {
      const path = new URL(url);
      path.pathname += suffix;
      const response = await fetch(path, options);
      if (!response.ok || response.headers.get('Content-Type')?.includes('text/html')) throw Error('Unavailable asset ' + url.pathname);
      parts.push(await response.arrayBuffer());
    }
    const result = parts.length === 1 ? parts[0] : await new Blob(parts).arrayBuffer();
    if (!result.byteLength) throw Error('Incomplete asset');
    return result;
  } finally {
    clearTimeout(timer)
  }
}

export function pauseTransfers(value) {
  paused = value;
  if (value) for (const entry of pending.values()) if (entry.idle) entry.abort.abort();
}

export async function compressed(input, { idle = false, reload = false } = {}) {
  const path = new URL(input, import.meta.url);
  if (path.origin !== location.origin) throw Error('Unexpected origin');
  path.searchParams.delete('attempt');
  const key = path.href;
  if (idle && (paused || fetched.has(key))) return !paused;
  if (!reload && resident.has(key)) return idle ? true : new Response(resident.get(key));
  let task = pending.get(key);
  if (task?.abort.signal.aborted) task = null;
  if (!task) {
    task = { idle, abort: new AbortController() };
    const job = task;
    job.promise = (async() => {
      const store = await storage();
      if (!reload && store) {
        const hit = await store.match(key).catch (() => null);
        if (hit) {
          fetched.add(key);
          if (job.idle) return null;
          return hit.arrayBuffer();
        }
      }
      if (job.abort.signal.aborted) throw Error('Paused');
      const bytes = await network(path, job, reload);
      fetched.add(key);
      if (job.idle || reload || resident.has(key)) retain(key, bytes);
      if (store) {
        const write = store.put(key, new Response(bytes)).catch (() => {});
        if (job.idle) await write;
      }
      return bytes;
      })().finally(() => {
      if (pending.get(key) === job) pending.delete(key)
      });
    pending.set(key, job);
  }
  if (!idle) task.idle = false;
  const bytes = await task.promise;
  if (idle) return true;
  if (!bytes) return compressed(path);
  return new Response(bytes);
}

export async function prefetch(path) {
  if (paused) return false;
  try {
    return await compressed(new URL(path, import.meta.url), { idle: true })
  }
  catch {
    return !paused
  }
}
