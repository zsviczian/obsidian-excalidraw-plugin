import { Component, Modal, Setting, type Menu } from "obsidian";
import type ExcalidrawPlugin from "src/core/main";
import { t } from "src/lang/helpers";
import type { VisualResource } from "src/types/visualResourceTypes";
import type { LibraryItem } from "@zsviczian/excalidraw/types/excalidraw/types";
import { setElementHidden } from "src/utils/htmlUtils";
import { VisualResourceGallery, visualResourceButton } from "../visualResources/VisualResourceGallery";
import { filterVisualResources, frameworkResource } from "../visualResources/visualResourceModel";
import { collectionIcon, VisualResourceCollectionMenus } from "../visualResources/VisualResourceCollectionMenus";
import { VisualResourceSettings } from "../visualResources/VisualResourceSettings";
import { showResourceMenu } from "../visualResources/resourceDialogs";

export type FrameworkChoice = { kind: "framework"; item: LibraryItem } | { kind: "blank" } | { kind: "cancel" };
const SNOOZE = 7 * 24 * 60 * 60 * 1000;

/** Centered new-drawing chooser. The result is settled before any file or leaf is created. */
export class ThinkingFrameworksPicker extends Modal {
  public readonly result: Promise<FrameworkChoice>;
  private finish: (choice: FrameworkChoice) => void;
  private readonly lifetime = new Component();
  private openPicker = false;

  constructor(private readonly plugin: ExcalidrawPlugin, private readonly automatic = true) {
    super(plugin.app);
    this.result = new Promise(resolve => { this.finish = resolve; });
  }

  /** Render the local framework gallery, including the default choice. */
  public onOpen(): void {
    const service = this.plugin.visualResources;
    const catalog = service.frameworks;
    this.openPicker = true;
    this.lifetime.load();
    this.setTitle(t("VR_FRAMEWORKS"));
    const root = this.contentEl.createDiv({ cls: "excalidraw-framework-picker" });
    const toolbar = root.createDiv({ cls: "excalidraw-resource-toolbar excalidraw-resource-search-row" });
    const search = toolbar.createEl("input", { type: "search", placeholder: t("VR_SEARCH"), attr: { "aria-label": t("VR_SEARCH") } });
    const tools = toolbar.createDiv({ cls: "excalidraw-resource-toolbar excalidraw-resource-search-tools" });
    const collectionMenus = new VisualResourceCollectionMenus(this.plugin.app, service.collections);
    const collections = visualResourceButton(tools, collectionIcon(), t("VR_COLLECTIONS"));
    collections.setAttribute("aria-haspopup", "menu");
    const layout = visualResourceButton(tools, "list", t("VR_LAYOUT"), !!this.plugin.settings.visualResources.list);
    const settings = visualResourceButton(tools, "settings", t("VR_SETTINGS"));
    const update = visualResourceButton(tools, "download", t("VR_UPDATE_FRAMEWORK"));
    setElementHidden(update, true);
    let activeMenu: Menu | null = null;
    let collection = "";
    const show = (menu: Menu, anchor: HTMLElement) => {
      activeMenu?.hide();
      activeMenu = menu;
      showResourceMenu(menu, anchor);
    };
    this.lifetime.register(() => activeMenu?.hide());
    const actions = root.createDiv({ cls: "excalidraw-framework-actions" });
    const download = actions.createEl("button", { text: t("VR_DOWNLOAD_FRAMEWORK"), attr: { type: "button" } });
    setElementHidden(download, true);
    setElementHidden(actions, !this.automatic);
    if (this.automatic) {
      const later = actions.createEl("button", { text: t("VR_SHOW_LATER"), attr: { type: "button" } });
      later.onclick = () => {
        this.plugin.settings.frameworksSnoozedUntil = Date.now() + SNOOZE;
        void this.plugin.saveSettings();
        this.choose({ kind: "blank" });
      };
    }
    let resources: VisualResource[] = [];
    const gallery = this.lifetime.addChild(new VisualResourceGallery(root, service, {
      activate: resource => {
        void service.libraryItem(resource.locator).then(item => {
          if (!this.openPicker || !item) return;
          this.choose({ kind: "framework", item });
        }).catch(() => catalog.notifyFailure());
      },
      collections: (resource, button) => show(collectionMenus.memberships([resource]), button),
    }, { label: t("VR_EMPTY_CANVAS"), activate: () => this.choose({ kind: "blank" }) }));
    const redraw = () => {
      if (!this.openPicker) return;
      layout.setAttribute("aria-pressed", String(!!this.plugin.settings.visualResources.list));
      collections.toggleClass("is-active", !!collection);
      gallery.show(filterVisualResources(resources.filter(resource => collectionMenus.includes(resource, collection)),
        search.value, ["framework"]), service.galleryOptions(root.ownerDocument));
    };
    collections.onclick = () => show(collectionMenus.browse(resources, collection, id => { collection = id; redraw(); }), collections);
    layout.onclick = () => {
      this.plugin.settings.visualResources.list = !this.plugin.settings.visualResources.list;
      void this.plugin.saveSettings();
      redraw();
    };
    settings.onclick = () => new VisualResourceSettings(this.plugin, redraw).open();
    const load = async () => {
      const local = await catalog.list();
      if (!this.openPicker) return;
      resources = local.map(({ path, item }) => frameworkResource(path, item));
      setElementHidden(download, !!resources.length);
      setElementHidden(actions, !this.automatic && !!resources.length);
      redraw();
    };
    const install = async () => {
      update.disabled = download.disabled = true;
      try { await catalog.install(); await load(); setElementHidden(update, !(await catalog.updates()).length); }
      catch { if (this.openPicker) catalog.notifyFailure(); }
      finally { update.disabled = download.disabled = false; }
    };
    update.onclick = download.onclick = () => { void install(); };
    search.oninput = redraw;
    search.onkeydown = event => { if (event.key === "ArrowDown") { event.preventDefault(); gallery.focusFirst(); } };
    new Setting(root).setName(t("VR_DONT_SHOW")).addToggle(toggle => toggle
      .setValue(!this.plugin.settings.frameworksOnBlank).onChange(value => {
        this.plugin.settings.frameworksOnBlank = !value;
        this.plugin.settings.frameworksSnoozedUntil = 0;
        void this.plugin.saveSettings();
      }));
    this.lifetime.register(service.collections.subscribe(redraw));
    this.lifetime.registerEvent(this.plugin.app.workspace.on("css-change", redraw));
    void service.collections.refresh().catch(() => {});
    void load().catch(() => catalog.notifyFailure());
    void catalog.updates().then(updates => {
      if (this.openPicker) setElementHidden(update, !updates.length);
    }).catch(() => {});
  }

  private choose(choice: FrameworkChoice): void {
    this.finish(choice);
    this.close();
  }

  /** Dismissing the picker is an explicit cancellation. */
  public onClose(): void {
    this.openPicker = false;
    this.finish({ kind: "cancel" });
    this.lifetime.unload();
    this.contentEl.empty();
  }
}
