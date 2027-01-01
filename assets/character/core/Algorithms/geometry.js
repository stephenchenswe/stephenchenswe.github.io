// Lossless streams. Shared buffers are downloaded once per renderer.
export const packed = true;
const cache = new Map();
const lengths = new Map();
let total = 0;
function shared(key, read) {
  if (lengths.has(key)) {
    const size = lengths.get(key);
    lengths.delete(key);
    lengths.set(key, size);
  }
  if (!/^shared-[0-9]+$/.test(key)) throw Error('Invalid buffer name');
  if (!cache.has(key)) cache.set(key, Promise.resolve().then(() => read(new URL('../../mesh/' + key + '.bin?v=193',
    import.meta.url)))
    .then(r => unpack(r, null)).then(parts => {
    const bytes = parts.reduce((n, p) => n + p.length, 0);
    lengths.set(key, bytes);
    total += bytes;
    while (total > 28 * 1024 * 1024 && lengths.size > 1) {
      const old = lengths.keys().next().value;
      total -= lengths.get(old);
      lengths.delete(old);
      cache.delete(old);
    }
    return parts;
    }).catch (e => {
    cache.delete(key);
    throw e
    }));
  return cache.get(key);
}
async function unpack(r, read) {
  if (!r.ok) throw Error('Missing 3D data');
  const stream = (r.body || new Blob([await r.arrayBuffer()]).stream()).pipeThrough(new DecompressionStream('gzip'));
  const data = new Uint8Array(await new Response(stream).arrayBuffer());
  let p = data.indexOf(10);
  if (p < 1) throw Error('Invalid mesh');
  const parts = JSON.parse(new TextDecoder().decode(data.subarray(0, p++)));
  const result = await Promise.all(parts.map(([width, n, length]) => {
    if (typeof width === 'string' && read) return shared(width, read).then(pieces => pieces[n]);
    const b = data.subarray(p, p += length);
    if (b.length !== length) throw Error('Incomplete geometry');
    if (!width) return b;
    const rows = length / (width * n), bytes = new Uint8Array(length);
    const out = width === 4 ? new Uint32Array(bytes.buffer) : width === 2 ? new Uint16Array(bytes.buffer) : bytes;
    for (let lane = 0; lane < n; lane++) {
      let sum = 0, offset = lane * width * rows;
      for (let i = lane; i < out.length; i += n, offset++) {
        let d = b[offset];
        if (width > 1) d |= b[offset + rows] << 8;
        if (width > 2) d |= (b[offset + 2 * rows] << 16) | (b[offset + 3 * rows] << 24);
        sum = (sum + d) >>> 0;
        out[i] = sum;
      }
    }
    return bytes;
    }));
  if (p !== data.length) throw Error('Incomplete geometry');
  return result;
}

export async function decodeMesh(response, read = url => fetch(url, { credentials: 'omit', redirect: 'error' })) {
  const chunks = await unpack(response, read);
  const out = new Uint8Array(chunks.reduce((s, c) => s + c.length, 0));
  let i = 0;
  for (const c of chunks) {
    out.set(c, i);
    i += c.length
  }
  return out.buffer;
}
