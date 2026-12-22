import { createRenderer } from './renderer.js?v=181';

let engine;
self.onmessage = async ({ data: { id, method, args } }) => {
  try {
    if (method === 'init') {
      engine = await createRenderer(new OffscreenCanvas(8, 8), args);
      self.postMessage({ id, result: true });
      return;
    }
    const result = await engine[method](args);
    self.postMessage({ id, result }, result?.frame ? [result.frame] : []);
  } catch (error) {
    self.postMessage({ id, error: error.message, detail: error.stack });
  }
};
