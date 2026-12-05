import type { App, TFile } from "obsidian";

type LoadedPreviewFont = {
  document: Document;
  face: FontFace;
  family: string;
  modified: number;
};

let previewId = 0;

/** Owns temporary, document-scoped registrations for a vault font picker. */
export class VaultFontPreview {
  private readonly loaded = new Map<string, LoadedPreviewFont>();

  constructor(private readonly vault: App["vault"]) {}

  ensure(file: TFile, document: Document): string | null {
    const existing = this.loaded.get(file.path);
    if (existing?.document === document && existing.modified === file.stat.mtime) return existing.family;
    if (existing) {
      existing.document.fonts.delete(existing.face);
      this.loaded.delete(file.path);
    }

    const ownerWindow = document.defaultView;
    const FontFaceConstructor: typeof FontFace | undefined = ownerWindow && Reflect.get(ownerWindow, "FontFace");
    if (!FontFaceConstructor) return null;

    const family = `Excalidraw Font Preview ${++previewId}`;
    const source = `url(${JSON.stringify(this.vault.getResourcePath(file))})`;
    const face = new FontFaceConstructor(family, source);
    document.fonts.add(face);
    this.loaded.set(file.path, { document, face, family, modified: file.stat.mtime });
    void face.load().catch((): void => {});
    return family;
  }

  prune(files: TFile[]): void {
    const currentFiles = new Map(files.map((file) => [file.path, file.stat.mtime]));
    for (const [path, loaded] of this.loaded) {
      if (currentFiles.get(path) === loaded.modified) continue;
      loaded.document.fonts.delete(loaded.face);
      this.loaded.delete(path);
    }
  }

  clear(): void {
    for (const {document, face} of this.loaded.values()) document.fonts.delete(face);
    this.loaded.clear();
  }
}
