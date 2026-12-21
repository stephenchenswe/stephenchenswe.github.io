// Shared by the player, preview and ZIP builder. Decoding is delegated to the browser.
export const formats = Object.freeze({
  "mp3": "audio/mpeg",
  "mp2": "audio/mpeg",
  "m4a": "audio/mp4",
  "m4b": "audio/mp4",
  "aac": "audio/aac",
  "mp4": "audio/mp4",
  "flac": "audio/flac",
  "wav": "audio/wav",
  "wave": "audio/wav",
  "ogg": "audio/ogg",
  "oga": "audio/ogg",
  "opus": "audio/ogg",
  "webm": "audio/webm",
  "weba": "audio/webm",
  "aif": "audio/aiff",
  "aiff": "audio/aiff",
  "caf": "audio/x-caf",
  "wma": "audio/x-ms-wma",
  "alac": "audio/alac",
  "3gp": "audio/3gpp",
  "mka": "audio/x-matroska"
});
export function audioFile(name) {
 if (typeof name !== 'string' || !name || name.startsWith('.') ||
     name.includes('/') || name.includes(String.fromCharCode(92)) || /[\x00-\x1f]/.test(name)) return false;
 const dot = name.lastIndexOf('.');
 return dot > 0 && Object.hasOwn(formats, name.slice(dot+1).toLowerCase());
}
