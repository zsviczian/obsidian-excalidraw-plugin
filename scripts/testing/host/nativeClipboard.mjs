/** Keep trusted native clipboard tests from replacing data they cannot restore. */
export async function preserveNativeClipboard(c, win) {
  const remote = win.require("@electron/remote");
  const clipboard = remote.clipboard;
  const legacy = typeof clipboard.availableFormats === "function";
  const plain = types => types.length === 1 && types[0] === "text/plain";
  const readText = async () => await clipboard.readText();
  const formats = async () => legacy
    ? await clipboard.availableFormats()
    : (await clipboard.read()).flatMap(item => item.types);
  const originalText = await readText();
  let originalFormats, restore;
  if (legacy) {
    originalFormats = await formats();
    // The old API cannot atomically round-trip arbitrary formats, including
    // native file lists and additional formats accompanying HTML or images.
    if (originalFormats.length && !plain(originalFormats))
      throw Error("Native clipboard test needs an empty or plain-text clipboard on this installer; existing clipboard kept.");
    restore = () => originalFormats.length ? clipboard.writeText(originalText) : clipboard.clear();
  } else {
    let items = await clipboard.read();
    originalFormats = items.flatMap(item => item.types);
    // Some Electron versions return one item with no MIME types after clear().
    // A real ClipboardItem cannot be constructed from that empty placeholder.
    if (!originalFormats.length && originalText === "" && items.length === 1) items = [];
    if ((!originalFormats.length && originalText !== "") || items.some(item => !item.types.length))
      throw Error("Cannot snapshot unidentified clipboard data; existing clipboard kept.");
    const { ClipboardItem } = remote.require("electron");
    const saved = await Promise.all(items.map(async item => new ClipboardItem(Object.fromEntries(
      await Promise.all(item.types.map(async type => [type, await item.getType(type)])),
    ))));
    restore = () => saved.length ? clipboard.write(saved) : clipboard.clear();
  }
  const originalFormatKey = [...originalFormats].sort().join("\n");
  let isOwned;
  const release = async () => {
    if (isOwned?.(await readText())) await restore();
    isOwned = undefined;
  };
  c.defer(release);
  return {
    readText,
    release,
    async claim(matches) {
      const text = await readText();
      const unchanged = isOwned
        ? isOwned(text)
        : text === originalText && (await formats()).sort().join("\n") === originalFormatKey;
      if (!unchanged) throw Error("Clipboard changed outside the native test; existing clipboard kept.");
      isOwned = matches;
    },
    async writeText(text) {
      await this.claim(value => value === text);
      await clipboard.writeText(text);
    },
  };
}
