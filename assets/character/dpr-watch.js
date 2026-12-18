// Re-arm a resolution query after each device-pixel-ratio change.
// Handles browser zoom and moving between displays without polling.
export function watchDpr(onChange) {
  let query;
  const refresh = () => {
    query?.removeEventListener?.('change', refresh);
    query = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    query.addEventListener?.('change', refresh);
    onChange();
  };
  query = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
  query.addEventListener?.('change', refresh);
  window.addEventListener('resize', onChange, { passive: true });
  window.visualViewport?.addEventListener('resize', onChange, { passive: true });
  return () => {
    query?.removeEventListener?.('change', refresh);
    window.removeEventListener('resize', onChange);
    window.visualViewport?.removeEventListener('resize', onChange);
  };
}
