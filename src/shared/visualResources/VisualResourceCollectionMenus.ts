import { getIcon, Menu, Notice, type App } from "obsidian";
import { nanoid } from "src/constants/constants";
import { t } from "src/lang/helpers";
import type { VisualResource } from "src/types/visualResourceTypes";
import type { ResourceCollections } from "./ResourceCollections";
import { resourceInput } from "./resourceDialogs";

let collectionsIcon: string;

/** Match the collection controls in both gallery surfaces. */
export function collectionIcon(): string {
  return collectionsIcon ??= ["square-library", "library-big"].find(icon => getIcon(icon)) ?? "library";
}

function libraryCollection(resource: VisualResource): string | undefined {
  const { locator } = resource;
  if ((locator.provider === "stencil" || locator.provider === "framework") && locator.path) {
    return "library:" + locator.path;
  }
}

/** Present personal collections and library-backed collections over the existing storage. */
export class VisualResourceCollectionMenus {
  constructor(private readonly app: App, private readonly store: ResourceCollections) {}

  /** Apply the same selection semantics in a picker and in the full browser. */
  public includes(resource: VisualResource, collection: string): boolean {
    if (!collection) return true;
    if (collection.startsWith("library:")) return collection === libraryCollection(resource);
    const state = this.store.state(resource.locator);
    return collection === "favorites" ? state.favorite : state.memberships.includes(collection);
  }

  private collectionName(id: string): string {
    const lists = new Map(this.store.playlists);
    const names: string[] = [];
    for (let list = lists.get(id); list; list = list.parent ? lists.get(list.parent) : undefined) names.unshift(list.name);
    return names.join(" / ");
  }

  /** Pick a collection or manage personal collections without editing library membership. */
  public browse(resources: readonly VisualResource[], current: string, select: (id: string) => void): Menu {
    const menu = new Menu();
    menu.setUseNativeMenu(false);
    const option = (id: string, label: string) => menu.addItem(item =>
      item.setTitle(label).setChecked(current === id).onClick(() => select(id)));
    option("", t("VR_ALL"));
    option("favorites", t("VR_FAVORITES"));
    const lists = this.store.playlists;
    for (const [id] of lists) option(id, this.collectionName(id));
    const libraries = new Map<string, { name: string; path: string }>();
    for (const resource of resources) {
      const id = libraryCollection(resource);
      if (id && !libraries.has(id)) {
        const path = resource.source;
        libraries.set(id, { path, name: path.slice(path.lastIndexOf("/") + 1).replace(/\.excalidrawlib$/i, "") });
      }
    }
    if (libraries.size) {
      menu.addSeparator();
      const entries = [...libraries].sort((a, b) => a[1].name.localeCompare(b[1].name));
      for (const [id, { name, path }] of entries) {
        option(id, entries.some(([other, library]) => other !== id && library.name === name) ? path : name);
      }
    }
    const active = lists.find(([id]) => id === current);
    menu.addSeparator();
    menu.addItem(item => item.setTitle(t("VR_NEW_COLLECTION")).setIcon("folder-plus").onClick(() => {
      this.run(resourceInput(this.app, t("VR_NEW_COLLECTION"), { value: "" }).then(async name => {
        if (name) await this.store.savePlaylist(name, undefined, active?.[0]);
      }));
    }));
    if (active) {
      const [id, info] = active;
      menu.addItem(item => item.setTitle(t("VR_RENAME")).onClick(() => {
        this.run(resourceInput(this.app, t("VR_RENAME"), { value: info.name }).then(async name => {
          if (name) await this.store.savePlaylist(name, id, info.parent);
        }));
      }));
      menu.addItem(item => item.setTitle(t("VR_DELETE_COLLECTION")).setDisabled(lists.some(([, list]) => list.parent === id)).onClick(() => {
        this.run(resourceInput(this.app, t("VR_DELETE_COLLECTION"), { message: info.name, danger: true }).then(async answer => {
          if (answer === null) return;
          await this.store.removePlaylist(id);
          select("");
        }));
      }));
    }
    return menu;
  }

  /** Use one checked menu for Favorites and all other editable collections. */
  public memberships(resources: VisualResource[], menu = new Menu()): Menu {
    menu.setUseNativeMenu(false);
    const locators = resources.map(resource => resource.locator);
    const favorite = resources.every(resource => this.includes(resource, "favorites"));
    menu.addItem(item => item.setTitle(t("VR_FAVORITES")).setChecked(favorite)
      .onClick(() => this.run(this.store.curate(locators, { favorite: !favorite }))));
    for (const [id] of this.store.playlists) {
      const member = resources.every(resource => this.includes(resource, id));
      menu.addItem(item => item.setTitle(this.collectionName(id)).setChecked(member)
        .onClick(() => this.run(this.store.curate(locators, { playlist: id, member: !member }))));
    }
    menu.addSeparator();
    menu.addItem(item => item.setTitle(t("VR_NEW_COLLECTION")).setIcon("folder-plus").onClick(() => {
      this.run(resourceInput(this.app, t("VR_NEW_COLLECTION"), { value: "" }).then(async name => {
        if (!name) return;
        const id = nanoid();
        await this.store.savePlaylist(name, id);
        await this.store.curate(locators, { playlist: id, member: true });
      }));
    }));
    return menu;
  }

  private run(promise: Promise<unknown>): void {
    void promise.catch(() => new Notice(t("VR_ACTION_FAILED")));
  }
}
