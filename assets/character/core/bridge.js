// Each session owns one WebGL context. The document receives only completed frames.
function background(attempt) {
  const url = new URL('./worker.js?v=179', import.meta.url);
  if (attempt) url.searchParams.set('attempt', attempt);
  const worker = new Worker(url, { type: 'module', name: 'Scholar' });
  const pending = new Map();
  let sequence = 0;
  let closed = false;

  function stop(reason = 'Closed') {
    closed = true;
    worker.terminate();
    for (const request of pending.values()) request.reject(Error(reason));
    pending.clear();
  }
  worker.onerror = (event) => {
    event.preventDefault();
    stop('WORKER_UNAVAILABLE');
  };
  worker.onmessage = ({ data }) => {
    const request = pending.get(data.id);
    if (!request) {
      data.result?.frame?.close();
      return;
    }
    pending.delete(data.id);
    if (data.error) request.reject(Object.assign(Error(data.error), { detail: data.detail }));
    else request.resolve(data.result);
  };
  function call(method, args) {
    if (closed) return Promise.reject(Error('Closed'));
    const id = ++sequence;
    let timer;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      timer = setTimeout(
        () => {
          pending.delete(id);
          reject(Error('Renderer timeout'));
        },
        method === 'init' ? 32000 : args?.trial ? 15000 : 50000
      );
      worker.postMessage({ id, method, args });
    }).finally(() => clearTimeout(timer));
  }
  return { call, stop, mode: 'worker' };
}

export async function connect(config) {
  if (
    !config.detached &&
    typeof Worker === 'function' &&
    typeof OffscreenCanvas === 'function' &&
    OffscreenCanvas.prototype.transferToImageBitmap &&
    typeof createImageBitmap === 'function'
  ) {
    let session;
    try {
      session = background(config.attempt);
      await session.call('init', config);
      return session;
    } catch (error) {
      session?.stop();
      // Retry in a detached canvas with the same asset and silhouette checks.
      if (/^(Damaged asset|Incomplete asset|Unavailable asset|Unknown avatar rig|Missing required bone)/.test(error.message)) throw error;
      config = { ...config, attempt: config.attempt || 1 };
    }
  }
  // Older engines can still draw into an unattached WebGL surface.
  const source = new URL('./renderer.js?v=179', import.meta.url);
  if (config.attempt) source.searchParams.set('attempt', config.attempt);
  const { createRenderer } = await import(source.href);
  const canvas = document.createElement('canvas');
  let engine;
  try {
    engine = await createRenderer(canvas, config);
  } catch (error) {
    canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();
    throw error;
  }
  return {
    call: async (method, args) => engine[method](args),
    stop: () => engine.dispose(),
    mode: 'detached',
  };
}
