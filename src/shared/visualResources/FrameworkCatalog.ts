import { Modal, Setting, normalizePath, requestUrl } from "obsidian";
import type { LibraryItem } from "@zsviczian/excalidraw/types/excalidraw/types";
import type { ExcalidrawElement } from "@zsviczian/excalidraw/types/element/src/types";
import { restoreLibraryItems } from "src/constants/constants";
import { URLs } from "src/constants/safeUrls";
import type ExcalidrawPlugin from "src/core/main";
import { t } from "src/lang/helpers";
import type { FrameworkRemote } from "src/types/visualResourceTypes";
import { errorlog } from "src/utils/coreUtils";

/** Minimum interval between automatic checks for a newer library revision. */
export const FRAMEWORK_CATALOG_CHECK_INTERVAL = 24 * 60 * 60 * 1000;

export type FrameworkLibraryEntry = FrameworkRemote & {
  status: "download" | "update" | "installed" | "local";
};

/** Read standard v2 libraries with unique stable item IDs and editable geometry. */
export function parseFrameworkLibrary(raw: string): LibraryItem[] {
  if (raw.length > 8 * 1024 * 1024) throw Error("Framework library is too large");
  const data = JSON.parse(raw) as { type?: string; version?: number; libraryItems?: LibraryItem[] };
  const ids = new Set<string>();
  if (data?.type !== "excalidrawlib" || data.version !== 2 || !Array.isArray(data.libraryItems) ||
      !data.libraryItems.length || data.libraryItems.length > 300 || data.libraryItems.some(item => {
        if (!item || typeof item.id !== "string" || !item.id || ids.has(item.id) ||
            !Array.isArray(item.elements) ||
            !item.elements.length || item.elements.length > 3000 || item.elements.some((element: ExcalidrawElement) =>
              !element || typeof element.id !== "string" || typeof element.type !== "string" ||
              ![element.x, element.y, element.width, element.height].every(Number.isFinite) ||
              element.type === "iframe" || element.type === "embeddable" || element.type === "image")) return true;
        ids.add(item.id);
        return false;
      })) throw Error("Invalid framework library");
  return [...restoreLibraryItems(data.libraryItems.map(item => ({
    ...item, name: typeof item.name === "string" ? item.name.trim() : "",
  })), "published")];
}

function parseCatalog(raw: string): FrameworkRemote[] {
  if (raw.length > 64 * 1024) throw Error("Framework catalog is too large");
  const data: unknown = JSON.parse(raw);
  if (!isCatalog(data)) throw Error("Invalid framework catalog");
  return data;
}

function isCatalog(data: unknown): data is FrameworkRemote[] {
  const names = new Set<string>();
  return Array.isArray(data) && data.length <= 100 && !data.some((entry: FrameworkRemote) => {
    if (!entry || typeof entry.fname !== "string" || !/^[a-z0-9][a-z0-9_ &-]{0,100}\.excalidrawlib$/i.test(entry.fname) ||
        !Number.isSafeInteger(entry.mtime) || entry.mtime <= 0 || names.has(entry.fname.toLowerCase())) return true;
    names.add(entry.fname.toLowerCase());
    return false;
  });
}

/** Local framework provider and explicit, validated catalog installation. */
export class FrameworkCatalog {
  private checking: Promise<FrameworkRemote[]> | null = null;
  private installing = false;
  private confirmation: Modal | null = null;
  private disposed = false;
  private readonly cache = new Map<string, { mtime: number; items: LibraryItem[] }>();

  constructor(private readonly plugin: ExcalidrawPlugin) {}

  public destroy(): void {
    this.disposed = true;
    this.confirmation?.close();
    this.cache.clear();
  }

  /** Use the configured folder, defaulting to Frameworks within the Excalidraw root. */
  public get folder(): string {
    return normalizePath(this.plugin.settings.frameworkFolder.trim() || this.plugin.settings.folder + "/Frameworks");
  }

  /** Discover local libraries without contacting the catalog service. */
  public async list() {
    if (this.disposed) return [];
    const vault = this.plugin.app.vault;
    const paths = (vault.getFolderByPath(this.folder)?.children ?? [])
      .filter(child => child.name.toLowerCase().endsWith(".excalidrawlib") && vault.getFileByPath(child.path))
      .map(child => child.path);
    for (const path of this.cache.keys()) if (!paths.includes(path)) this.cache.delete(path);
    const result: Array<{ path: string; item: LibraryItem }> = [];
    for (const path of paths) {
      for (const item of await this.items(path)) result.push({ path, item });
    }
    return result;
  }

  /** Resolve one local library item, re-reading only when its file changed. */
  public async items(path: string): Promise<LibraryItem[]> {
    if (this.disposed) return [];
    const vault = this.plugin.app.vault;
    const file = vault.getFileByPath(path);
    if (!file || file.parent?.path !== this.folder || file.extension.toLowerCase() !== "excalidrawlib") return [];
    const cached = this.cache.get(path);
    if (cached?.mtime === file.stat.mtime) return cached.items;
    const mtime = file.stat.mtime;
    try {
      const items = parseFrameworkLibrary(await vault.cachedRead(file));
      if (this.disposed || vault.getFileByPath(path) !== file || file.path !== path ||
          file.stat.mtime !== mtime || file.parent?.path !== this.folder) return [];
      this.cache.set(path, { mtime, items });
      return items;
    } catch { return []; }
  }

  /** Check for newer versions of managed files under the plugin update preference. */
  public async updates(): Promise<FrameworkRemote[]> {
    const { vault } = this.plugin.app;
    const folder = this.folder;
    if (this.disposed || !this.plugin.settings.showNewVersionNotification ||
        !Object.keys(this.plugin.settings.frameworkInstalls).some(path => vault.getFileByPath(path)?.parent?.path === folder)) return [];
    const catalog = await this.remote(false).catch(() => this.cachedCatalog());
    if (this.disposed) return [];
    return catalog.filter(entry => this.status(entry) === "update");
  }

  /** Browse the published catalog explicitly, even when automatic checks are off. */
  public async available(): Promise<FrameworkLibraryEntry[]> {
    const catalog = await this.remote(true).catch((error: unknown) => {
      const cached = this.cachedCatalog();
      if (!cached.length) {
        if (!this.disposed) errorlog({ where: "FrameworkCatalog.available", error });
        throw error;
      }
      return cached;
    });
    return this.disposed ? [] : catalog.map(entry => ({ ...entry, status: this.status(entry) }));
  }

  private cachedCatalog(): FrameworkRemote[] {
    const catalog = this.plugin.settings.frameworkCatalog;
    return isCatalog(catalog) ? catalog : [];
  }

  private status(entry: FrameworkRemote, folder = this.folder): FrameworkLibraryEntry["status"] {
    const path = normalizePath(`${folder}/${entry.fname}`);
    if (!this.plugin.app.vault.getFileByPath(path)) return "download";
    const installed = this.plugin.settings.frameworkInstalls[path];
    if (!installed) return "local";
    return installed.mtime < entry.mtime ? "update" : "installed";
  }

  private remote(explicit: boolean): Promise<FrameworkRemote[]> {
    if (this.disposed) return Promise.resolve<FrameworkRemote[]>([]);
    if (this.checking !== null) return this.checking;
    const settings = this.plugin.settings;
    const now = Date.now();
    const elapsed = now - settings.frameworkCatalogCheckedAt;
    const cached = this.cachedCatalog();
    if ((!explicit || cached.length) && elapsed >= 0 && elapsed < FRAMEWORK_CATALOG_CHECK_INTERVAL) {
      return Promise.resolve(cached);
    }
    settings.frameworkCatalogCheckedAt = now;
    const current = () => !this.disposed && this.plugin.settings === settings;
    this.checking = (async () => {
      try {
        const response = await requestUrl({ url: URLs.VISUAL_FRAMEWORKS_CATALOG });
        if (!current()) return [];
        settings.frameworkCatalog = parseCatalog(response.text);
        return settings.frameworkCatalog;
      } finally {
        if (current()) await this.plugin.saveSettings();
      }
    })().finally(() => { this.checking = null; });
    return this.checking;
  }

  /** Apply selected revisions. Report failed files and continue with the other selections. */
  public async install(entries: readonly FrameworkRemote[], isOpen: () => boolean): Promise<string[]> {
    if (this.installing) throw Error("Framework installation is already running");
    const folder = this.folder;
    const settings = this.plugin.settings;
    const current = () => isOpen() && !this.disposed && this.folder === folder && this.plugin.settings === settings;
    const selected = new Map(entries.map(entry => [entry.fname, entry.mtime]));
    const failures: string[] = [];
    this.installing = true;
    try {
      for (const entry of this.cachedCatalog()) {
        if (!current()) break;
        if (selected.get(entry.fname) !== entry.mtime) continue;
        selected.delete(entry.fname);
        if (this.status(entry, folder) === "installed") continue;
        try { await this.download(entry, folder, current); }
        catch (error: unknown) {
          if (!current()) break;
          errorlog({ where: "FrameworkCatalog.install", library: entry.fname, error });
          failures.push(entry.fname);
        }
      }
      return [...failures, ...selected.keys()];
    } finally { this.installing = false; }
  }

  private async download(entry: FrameworkRemote, folder: string, isCurrent: () => boolean): Promise<void> {
    const vault = this.plugin.app.vault;
    const path = normalizePath(`${folder}/${entry.fname}`);
    const file = vault.getFileByPath(path);
    const validate = () => {
      if (!isCurrent() || vault.getFileByPath(path) !== file)
        throw Error("Framework folder changed during installation");
    };
    const previous = this.plugin.settings.frameworkInstalls[path];
    const content = (await requestUrl({ url: URLs.VISUAL_FRAMEWORKS_DIRECTORY + "/" + encodeURIComponent(entry.fname) })).text;
    validate();
    parseFrameworkLibrary(content);
    const before = file ? await vault.read(file) : null;
    const digest = await this.digest(content);
    if (before !== null && before !== content && previous?.digest !== await this.digest(before)) {
      validate();
      if (!await this.confirmReplace(entry.fname)) return;
    }
    validate();
    if (file) await vault.process(file, current => {
      validate();
      if (current !== before) throw Error("Framework library changed during installation");
      return content;
    });
    else {
      if (!vault.getFolderByPath(folder)) await vault.createFolder(folder);
      validate();
      await vault.create(path, content);
    }
    if (this.disposed) return;
    this.plugin.settings.frameworkInstalls[path] = { mtime: entry.mtime, digest };
    this.cache.delete(path);
    await this.plugin.saveSettings();
  }

  private async digest(content: string): Promise<string> {
    const win = this.plugin.app.workspace.containerEl.ownerDocument.defaultView;
    const bytes = new Uint8Array(await win.crypto.subtle.digest("SHA-256", new TextEncoder().encode(content)));
    return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  }

  private confirmReplace(name: string): Promise<boolean> {
    return new Promise(resolve => {
      const modal = new Modal(this.plugin.app);
      modal.setTitle(t("VR_REPLACE_FRAMEWORK"));
      modal.contentEl.createEl("p", { text: name });
      this.confirmation = modal;
      modal.onClose = () => { this.confirmation = null; resolve(false); };
      new Setting(modal.contentEl)
        .addButton(button => button.setButtonText(t("PROMPT_BUTTON_CANCEL")).onClick(() => modal.close()))
        .addButton(button => button.setWarning().setButtonText(t("VR_REPLACE_FRAMEWORK_ACTION")).onClick(() => {
          resolve(true);
          modal.close();
        }));
      modal.open();
    });
  }
}
