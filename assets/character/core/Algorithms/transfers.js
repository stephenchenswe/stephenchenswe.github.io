// A transport shared by the live renderer and its idle queue. Keep packed
// bytes only here. Decoding, parsing and GPU upload require an actual wearer.
const pending = new Map(), resident = new Map(), fetched = new Set();
const maxResident = (navigator.deviceMemory <= 4 ? 24 : 48) * 1024 * 1024;
const cacheName = 'portfolio-mesh-777';
let size = 0, cache, paused = false;

function storage() {
  return cache ??= (async() => {
    try {
      if (!globalThis.caches || globalThis.localStudio) return null;
      const active = await caches.open(cacheName);
      for (const name of await caches.keys()) {
        if (/^portfolio-mesh-\d+$/.test(name) && name !== cacheName) void caches.delete(name).catch(() => {});
      }
      return active;
    } catch {
      return null;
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
      priority: job.priority || (job.idle ? 'low' : 'auto'),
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
    clearTimeout(timer);
  }
}

export function pauseTransfers(value) {
  paused = value;
  if (value) for (const entry of pending.values()) if (entry.idle) entry.abort.abort();
}

export async function compressed(input, { idle = false, reload = false, requireStore = false, priority = null } = {}) {
  const path = new URL(input, import.meta.url);
  if (path.origin !== location.origin) throw Error('Unexpected origin');
  path.searchParams.delete('attempt');
  const key = path.href;
  if (idle && (paused || (!reload && !requireStore && fetched.has(key)))) return !paused;
  if (!reload && resident.has(key)) return idle ? true : new Response(resident.get(key));
  let task = pending.get(key);
  if (task?.abort.signal.aborted) task = null;
  if (task && !idle && priority === 'high' && task.idle) {
    task.abort.abort();
    task = null;
  }
  if (!task) {
    task = { idle, priority, requireStore, abort: new AbortController() };
    const job = task;
    job.promise = (async() => {
      const store = await storage();
      if (job.requireStore && !store) throw Error('Persistent CacheStorage unavailable');
      if (!reload && store) {
        const hit = await store.match(key).catch(() => null);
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
        const write = store.put(key, new Response(bytes));
        if (job.idle || job.requireStore) await write;
        else void write.catch(() => {});
      } else if (job.requireStore) {
        throw Error('Persistent CacheStorage unavailable');
      }
      return bytes;
    })().finally(() => {
      if (pending.get(key) === job) pending.delete(key);
    });
    pending.set(key, task);
  }
  if (!idle) task.idle = false;
  if (requireStore) task.requireStore = true;
  if (priority === 'high') task.priority = 'high';
  const bytes = await task.promise;
  if (idle) return true;
  if (!bytes) return compressed(path, { priority });
  return new Response(bytes);
}

export async function prefetch(path) {
  if (paused) return false;
  try {
    return await compressed(new URL(path, import.meta.url), { idle: true });
  } catch {
    return !paused;
  }
}

// Store a game resource in the visitor's origin CacheStorage. Verify the write
// before advancing, so quota errors cannot be mistaken for completed downloads.
export async function prefetchStored(input, { priority = 'low' } = {}) {
  if (paused && priority !== 'high') return 'paused';
  const path = new URL(input, import.meta.url);
  if (path.origin !== location.origin) return false;
  path.searchParams.delete('attempt');
  const store = await storage();
  if (!store) return false;
  const key = path.href;
  const hit = await store.match(key).catch(() => null);
  if (hit) {
    fetched.add(key);
    return true;
  }
  try {
    fetched.delete(key);
    await compressed(path, {
      idle: priority !== 'high',
      reload: true,
      requireStore: true,
      priority,
    });
    return !!(await store.match(key).catch(() => null));
  } catch {
    return paused && priority !== 'high' ? 'paused' : false;
  }
}

// Game runtime reads through the same cache used by the final preload queue.
// Missing entries are fetched at foreground priority and stored opportunistically.
export async function cachedFetch(input) {
  const path = new URL(input, import.meta.url);
  return compressed(path, { idle: false, priority: 'high' });
}

// Request persistent origin storage where supported and calculate the missing
// bytes before a large prefetch. Browsers may deny persistence or change quotas.
export async function storagePlan(items = []) {
  const store = await storage();
  if (!store) return { cacheAvailable: false, persisted: false, available: null, missingBytes: 0, enough: false };
  let persisted = false;
  try {
    if (navigator.storage?.persisted) persisted = await navigator.storage.persisted();
    if (!persisted && navigator.storage?.persist) persisted = await navigator.storage.persist();
  } catch {}
  let missingBytes = 0;
  for (const item of items) {
    const path = new URL(item.path, import.meta.url);
    path.searchParams.delete('attempt');
    if (!await store.match(path.href).catch(() => null)) missingBytes += Number(item.bytes) || 0;
  }
  let quota = null, usage = null;
  try {
    const estimate = await navigator.storage?.estimate?.();
    quota = Number.isFinite(estimate?.quota) ? estimate.quota : null;
    usage = Number.isFinite(estimate?.usage) ? estimate.usage : null;
  } catch {}
  const available = quota !== null && usage !== null ? Math.max(0, quota - usage) : null;
  const reserveBytes = 16 * 1024 * 1024;
  return {
    cacheAvailable: true,
    persisted,
    quota,
    usage,
    available,
    missingBytes,
    reserveBytes,
    enough: available === null || available >= missingBytes + reserveBytes,
  };
}
