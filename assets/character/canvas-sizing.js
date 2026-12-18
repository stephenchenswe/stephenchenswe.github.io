// CSS layout coordinates are independent from physical backing-store pixels.
export function currentDpr() {
  const value = window.devicePixelRatio;
  return Number.isFinite(value) && value > 0 ? value : 1;
}

export function fitBackingStore(canvas, cssWidth, cssHeight, maxPixels = 6291456) {
  const width = Math.max(1, cssWidth);
  const height = Math.max(1, cssHeight);
  const density = Math.min(currentDpr(), Math.sqrt(maxPixels / (width * height)));
  const pixelWidth = Math.max(1, Math.round(width * density));
  const pixelHeight = Math.max(1, Math.round(height * density));
  // Always sync layout independently, even when rounding leaves the same pixel size.
  const cssW = `${cssWidth}px`, cssH = `${cssHeight}px`;
  if (canvas.style.width !== cssW) canvas.style.width = cssW;
  if (canvas.style.height !== cssH) canvas.style.height = cssH;
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  return { scaleX: pixelWidth / width, scaleY: pixelHeight / height };
}
