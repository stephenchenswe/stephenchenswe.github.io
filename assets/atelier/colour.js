// Keep colour values in a closed, portable format across local and source presets.
export function customColour(id) {
  const match = /^mix-([a-f0-9]{6})-(100|[1-9]?[0-9])$/i.exec(id || '');
  return match && { hex: match[1], amount: Number(match[2]) / 100 };
}

export function isColourField(key) {
  return key === 'skin' || key === 'hairColor';
}

export function colour(choice, presets) {
  return customColour(choice) || {
    hex: Object.hasOwn(presets, choice) ? presets[choice] : null,
    amount: Object.hasOwn(presets, choice) ? 1 : 0,
  };
}
