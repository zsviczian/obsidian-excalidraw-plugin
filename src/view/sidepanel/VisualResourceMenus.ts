import { Menu, Modal, Notice, Setting, SuggestModal, type TFile, type View } from "obsidian";
import type ExcalidrawPlugin from "src/core/main";
import { t } from "src/lang/helpers";
import { KIND_NAMES } from "src/shared/visualResources/VisualResourceGallery";
import { resourceInput } from "src/shared/visualResources/resourceDialogs";
import { SvgStrokeOptions } from "src/shared/visualResources/SvgStrokeOptions";
import { drawingTarget } from "src/shared/visualResources/VisualResourceTargets";
import { VisualResourceCollectionMenus } from "src/shared/visualResources/VisualResourceCollectionMenus";
import type { VisualResource } from "src/types/visualResourceTypes";

type LibrarySnapshot = Awaited<ReturnType<ExcalidrawPlugin["stencilLibraryManager"]["getResourceLibraries"]>>;
type DeleteTarget = { file: TFile | null; stencilIds: string[] };

/** Native action menus shared by cards, list rows, frames, and multi-selection. */
export class VisualResourceMenus {
  public readonly collections: VisualResourceCollectionMenus;
  constructor(private readonly plugin: ExcalidrawPlugin, private readonly refresh: () => void,
    private readonly target: () => View | null) {
    this.collections = new VisualResourceCollectionMenus(plugin.app, plugin.visualResources.collections);
  }

  private get service() { return this.plugin.visualResources; }

  /** Construct a resource's applicable actions using its live capability checks. */
  public resource(resource: VisualResource, panelOpen: () => boolean,
    rename: (name: string) => void): Menu {
    const menu = new Menu();
    const view = this.target();
    const file = view?.file;
    const active = () => panelOpen() && this.target() === view && view?.file === file;
    const drawing = drawingTarget(view);
    const source = this.service.sourceFile(resource);
    const svg = resource.locator.provider === "vault" && source?.extension.toLowerCase() === "svg";
    menu.addItem(item => item.setTitle(t("VR_RESOURCE_INFO")).setIcon("info").onClick(() => {
      const modal = new Modal(this.plugin.app);
      modal.setTitle(resource.title);
      modal.contentEl.createEl("p", { text: t(KIND_NAMES[resource.locator.provider === "lucide" ? "lucide" : resource.kind]) });
      if (resource.source) modal.contentEl.createEl("p", { text: resource.source });
      modal.open();
    }));
    const insertLabel = view?.getViewType() === "markdown" ? "VR_INSERT_NOTE" : view?.getViewType() === "canvas" ? "VR_INSERT_CANVAS" : "VR_INSERT";
    menu.addItem(item => item.setTitle(t(svg && drawing ? "VR_INSERT_SVG" : insertLabel)).setIcon("plus")
      .setDisabled(!this.service.canInsertInto(resource, view))
      .onClick(() => { void this.service.insertInto(resource, view, active); }));
    if (svg) {
      if (this.service.writable(drawing)) {
        menu.addItem(item => item.setTitle(t("VR_INSERT_STROKES")).setIcon("pen-tool").onClick(() => {
          const insert = (property: string | false) => this.run(this.service.insertSvgStrokes(resource, drawing, active, property));
          if (drawing.file.extension === "md") new SvgStrokeOptions(this.plugin, insert).open();
          else insert(false);
        }));
      }
      menu.addItem(item => item.setTitle(t("VR_SVG_OPTIONS")).setIcon("settings").onClick(() => new SvgStrokeOptions(this.plugin).open()));
    }
    if (resource.locator.provider === "vault" && source) menu.addItem(item =>
      item.setTitle(t("VR_OPEN_SOURCE")).setIcon("file-up").onClick(() => this.run(this.service.openSource(resource))));
    if (source) this.addReveal(menu, resource, source);
    if (resource.locator.provider === "stencil") {
      menu.addSeparator();
      menu.addItem(item => item.setTitle(t("VR_RENAME")).setIcon("pencil").onClick(() => {
        void resourceInput(this.plugin.app, t("VR_RENAME"), { value: resource.title }).then(name => {
          if (name && panelOpen()) rename(name);
        }).catch(() => new Notice(t("VR_ACTION_FAILED")));
      }));
      menu.addItem(item => item.setTitle(t("VR_MOVE_LIBRARY")).onClick(() => this.run(this.move([resource]))));
      menu.addItem(item => item.setTitle(t("VR_MANAGE_LIBRARIES")).onClick(() => this.run(this.manage())));
    }
    this.addDelete(menu, [resource], panelOpen);
    return menu;
  }

  /** Apply each bulk action to the selected resources it supports. */
  public selection(selection: VisualResource[], panelOpen: () => boolean, scriptName?: string): Menu {
    const menu = new Menu();
    const view = this.target();
    const file = view?.file;
    const drawing = drawingTarget(view);
    if (this.service.writable(drawing)) {
      menu.addItem(item => item.setTitle(t("VR_INSERT_SELECTED")).setIcon("plus").onClick(() =>
        this.run(this.service.insertMany(selection, drawing, () => panelOpen() && this.target() === view && view.file === file, undefined, scriptName))));
      menu.addSeparator();
    }
    this.collections.memberships(selection, menu);
    const stencils = selection.filter(resource => resource.locator.provider === "stencil");
    if (stencils.some(resource => resource.locator.provider === "stencil" && resource.locator.path)) {
      menu.addSeparator();
      menu.addItem(item => item.setTitle(t("VR_MOVE_LIBRARY")).onClick(() => this.run(this.move(stencils))));
    }
    this.addDelete(menu, selection, panelOpen);
    return menu;
  }

  private addDelete(menu: Menu, resources: readonly VisualResource[], panelOpen: () => boolean): void {
    const targets = new Map<string | undefined, DeleteTarget>();
    const labels: string[] = [];
    for (const resource of resources) {
      const { locator } = resource;
      if (locator.provider !== "stencil" && !(locator.provider === "vault" && locator.frame === undefined)) continue;
      const file = this.service.sourceFile(resource);
      if (locator.path !== undefined && !file) continue;
      const target = targets.get(locator.path) ?? { file, stencilIds: [] };
      if (locator.provider === "stencil") target.stencilIds.push(locator.id);
      targets.set(locator.path, target);
      labels.push(locator.provider === "vault" ? locator.path : locator.path ? `${resource.title} · ${locator.path}` : resource.title);
    }
    if (!targets.size) return;
    menu.addSeparator();
    menu.addItem(item => item.setTitle(t("VR_DELETE")).setIcon("trash").onClick(() =>
      this.run(this.confirmDelete(targets, labels, panelOpen))));
  }

  private async confirmDelete(targets: ReadonlyMap<string | undefined, DeleteTarget>, labels: readonly string[], panelOpen: () => boolean): Promise<void> {
    if (!panelOpen()) return;
    const answer = await resourceInput(this.plugin.app, t("VR_DELETE"), {
      message: t("VR_DELETE_RESOURCES_CONFIRM"), items: labels, danger: true,
    });
    if (answer === null) return;
    const { vault, fileManager } = this.plugin.app;
    let failed = false;
    for (const [path, { file, stencilIds }] of targets) {
      if (!panelOpen() || !this.plugin._loaded) break;
      const active = () => panelOpen() && this.plugin._loaded && (path === undefined || vault.getFileByPath(path) === file);
      try {
        if (!active()) throw Error("Resource deletion target retired");
        if (stencilIds.length) {
          await this.plugin.stencilLibraryManager.deleteResourceStencils(path, stencilIds, active);
          await this.service.collections.markStencilsMissing(path, stencilIds);
        } else if (file) await fileManager.trashFile(file);
      } catch { failed = true; }
    }
    if (failed) throw Error("Some resources could not be deleted");
  }

  private addReveal(menu: Menu, resource: VisualResource, file: TFile): void {
    const vaultResource = resource.locator.provider === "vault";
    const leaf = this.plugin.app.workspace.getLeavesOfType("file-explorer")[0];
    const view = leaf?.view as { revealInFolder?: (file: TFile) => void };
    if (view?.revealInFolder) menu.addItem(item => item.setTitle(t(vaultResource ? "VR_REVEAL" : "VR_REVEAL_LIBRARY"))
      .onClick(() => this.run(this.plugin.app.workspace.revealLeaf(leaf).then(() => view.revealInFolder?.(file)))));
    const system = this.service.revealSystem(resource);
    if (system) menu.addItem(item => item.setTitle(t(vaultResource ? "VR_REVEAL_SYSTEM" : "VR_REVEAL_LIBRARY_SYSTEM")).onClick(system));
  }

  /** Manage actual stencil libraries, including empty destinations. */
  public async manage(): Promise<void> {
    const snapshot = await this.plugin.stencilLibraryManager.getResourceLibraries();
    if (!snapshot.defaultPath) { this.legacy(); return; }
    const modal = new Modal(this.plugin.app);
    modal.setTitle(t("VR_MANAGE_LIBRARIES"));
    for (const path of snapshot.paths) {
      const count = snapshot.items.filter(entry => entry.path === path).length;
      new Setting(modal.contentEl).setName(this.libraryName(path, snapshot)).setDesc(String(count))
        .addExtraButton(button => button.setIcon("trash").setTooltip(t("VR_DELETE_LIBRARY")).onClick(() => {
          modal.close();
          this.run(this.deleteLibrary(path, snapshot));
        }));
    }
    new Setting(modal.contentEl).addButton(button => button.setCta().setButtonText(t("VR_CREATE_LIBRARY")).onClick(() => {
      this.run(this.createLibrary().then(path => { if (path) { modal.close(); return this.manage(); } }));
    }));
    modal.open();
  }

  private legacy(): void {
    const modal = new Modal(this.plugin.app);
    modal.setTitle(t("VR_MANAGE_LIBRARIES"));
    modal.contentEl.createEl("p", { text: t("VR_LEGACY_LIBRARY") });
    new Setting(modal.contentEl).addButton(button => button.setButtonText(t("VR_LIBRARY_STORAGE")).onClick(() => {
      modal.close();
      this.plugin.app.setting.open();
      this.plugin.app.setting.openTabById(this.plugin.manifest.id);
    }));
    modal.open();
  }

  private libraryName(path: string, snapshot: LibrarySnapshot): string {
    const name = path.slice(path.lastIndexOf("/") + 1);
    return path === snapshot.defaultPath ? name + " · " + t("VR_DEFAULT_LIBRARY") : name;
  }

  private async createLibrary(): Promise<string | null> {
    const name = await resourceInput(this.plugin.app, t("VR_CREATE_LIBRARY"), { value: "" });
    return name ? this.plugin.stencilLibraryManager.createResourceLibrary(name) : null;
  }

  private async move(resources: VisualResource[]): Promise<void> {
    const snapshot = await this.plugin.stencilLibraryManager.getResourceLibraries();
    if (!snapshot.defaultPath) { this.legacy(); return; }
    const sources = new Map<string, string[]>();
    for (const { locator } of resources) {
      if (locator.provider !== "stencil" || !locator.path) continue;
      const ids = sources.get(locator.path) ?? [];
      ids.push(locator.id);
      sources.set(locator.path, ids);
    }
    const destination = await this.chooseLibrary(snapshot, sources.size === 1 ? [...sources.keys()][0] : undefined);
    if (!destination) return;
    for (const [source, ids] of sources) {
      if (source === destination) continue;
      await this.plugin.stencilLibraryManager.moveResourceStencils(source, destination, ids);
      await this.service.collections.moveStencils(ids, source, destination);
    }
  }

  private chooseLibrary(snapshot: LibrarySnapshot, source?: string): Promise<string | null> {
    return new Promise(resolve => {
      let chosen = false;
      const entries = snapshot.paths.map(path => ({ path, name: this.libraryName(path, snapshot) + (path === source ? " ✓" : "") }));
      entries.push({ path: "", name: t("VR_CREATE_LIBRARY") });
      const create = () => this.createLibrary();
      const modal = new class extends SuggestModal<{ path: string; name: string }> {
        public getSuggestions(query: string) { return entries.filter(item => item.name.toLowerCase().includes(query.toLowerCase())); }
        public renderSuggestion(item: { name: string }, el: HTMLElement) { el.setText(item.name); }
        public selectSuggestion(item: { path: string; name: string }, event: MouseEvent | KeyboardEvent) {
          chosen = true;
          super.selectSuggestion(item, event);
        }
        public onChooseSuggestion(item: { path: string }) {
          if (item.path) resolve(item.path);
          else void create().then(resolve).catch(() => { new Notice(t("VR_ACTION_FAILED")); resolve(null); });
        }
        public onClose() { super.onClose(); if (!chosen) resolve(null); }
      }(this.plugin.app);
      modal.setPlaceholder(t("VR_MOVE_LIBRARY"));
      modal.open();
    });
  }

  private async deleteLibrary(path: string, snapshot: LibrarySnapshot): Promise<void> {
    const items = snapshot.items.filter(entry => entry.path === path).map(entry => entry.item.id);
    const action = await new Promise<"move" | "delete" | null>(resolve => {
      const modal = new Modal(this.plugin.app);
      modal.setTitle(t("VR_DELETE_LIBRARY"));
      new Setting(modal.contentEl).setName(this.libraryName(path, snapshot)).setDesc(String(items.length))
        .addButton(button => button.setWarning().setButtonText(t("VR_DELETE")).onClick(() => { resolve("delete"); modal.close(); }));
      if (items.length) new Setting(modal.contentEl).addButton(button => button.setButtonText(t("VR_MOVE_AND_DELETE"))
        .onClick(() => { resolve("move"); modal.close(); }));
      modal.onClose = () => resolve(null);
      modal.open();
    });
    if (!action) return;
    const destination = action === "move" ? await this.chooseLibrary(snapshot, path) : null;
    if (action === "move" && (!destination || destination === path)) return;
    await this.plugin.stencilLibraryManager.deleteResourceLibrary(path, destination, items);
    if (destination) await this.service.collections.moveStencils(items, path, destination);
  }

  private run(promise: Promise<unknown>): void {
    void promise.then(this.refresh).catch(() => { this.refresh(); new Notice(t("VR_ACTION_FAILED")); });
  }
}
