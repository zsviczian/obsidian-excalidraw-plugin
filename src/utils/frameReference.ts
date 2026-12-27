/** Resolve authored names and IDs, allowing escaped characters in frame names. */
export function resolveFrameReference<T extends { id: string; name: string | null }>(
  ref: string, frames: readonly T[],
): T | undefined {
  const byId = frames.find(frame => frame.id === ref);
  if (byId) return byId;
  const byName = (name: string) => frames.filter(frame => frame.name === name);
  let matches = byName(ref);
  if (!matches.length && ref.includes("%")) {
    try { matches = byName(decodeURIComponent(ref)); }
    catch { /* A literal percent is valid in a saved name. */ }
  }
  return matches.length === 1 ? matches[0] : undefined;
}

/** Wiki names stay readable. Escape a terminal padding-looking suffix to keep it part of the name. */
export function encodeFrameName(name: string, markdown = false): string | null {
  if (!name?.trim() || name.trim() !== name || /[\r\n#^|[\]\\]/.test(name)) return null;
  const encoded = markdown ? encodeURI(name).replace(/[()]/g, char => char === "(" ? "%28" : "%29") : name.replace(/%/g, "%25");
  return encoded.replace(/,padding=(?=(?:\d+(?:\.\d+)?|\.\d+)$)/, ",padding%3D");
}
