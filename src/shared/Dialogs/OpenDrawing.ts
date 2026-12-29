import { App, FuzzyMatch, FuzzySuggestModal } from "obsidian";
import ExcalidrawPlugin from "../../core/main";
import { DEVICE, EMPTY_MESSAGE } from "../../constants/constants";
import { t } from "../../lang/helpers";
import { getVaultFileSuggestions } from "src/shared/Suggesters/FileSuggestionModal";
import {
  getSortedLinkMatches,
  renderLinkSuggestion,
} from "src/shared/Suggesters/LinkSuggesterUtils";
import {
  isWinALTorMacOPT,
  isWinCTRLorMacCMD,
  labelALT,
  labelCTRL,
} from "../../utils/modifierkeyHelper";
import type { LinkSuggestion } from "src/types/types";
import type { PaneTarget } from "src/types/utilTypes";

export enum openDialogAction {
  openFile,
  insertLinkToDrawing,
}

/**
 * Orders quick-open rows with the most recently opened drawings first, then
 * by path and alias, so an empty query mirrors Obsidian's Quick Switcher.
 */
export function orderQuickOpenItems(
  items: LinkSuggestion[],
  lastOpenFiles: readonly string[],
): LinkSuggestion[] {
  const rank = new Map(lastOpenFiles.map((path, index) => [path, index]));
  return [...items].sort((a, b) => {
    const aRank = rank.get(a.file.path) ?? Number.MAX_SAFE_INTEGER;
    const bRank = rank.get(b.file.path) ?? Number.MAX_SAFE_INTEGER;
    if (aRank !== bRank) {
      return aRank - bRank;
    }
    const byPath = a.path.localeCompare(b.path);
    if (byPath !== 0) {
      return byPath;
    }
    return (a.alias ?? "").localeCompare(b.alias ?? "");
  });
}

export type QuickOpenModifiers = {
  /** Ctrl on Windows/Linux, Cmd on macOS/iOS. */
  modKey: boolean;
  altKey: boolean;
};

/**
 * Resolves where a chosen drawing opens, following Obsidian's Quick
 * Switcher: Mod+Enter opens a new tab, Mod+Alt+Enter a popout window
 * (new tab where popouts are unavailable), otherwise the default target
 * of the command that opened the dialog.
 */
export function resolveQuickOpenPaneTarget(
  modifiers: QuickOpenModifiers,
  defaultTarget: PaneTarget,
  isDesktop: boolean,
): PaneTarget {
  if (!modifiers.modKey) {
    return defaultTarget;
  }
  if (modifiers.altKey) {
    return isDesktop ? "popout-window" : "new-tab";
  }
  return "new-tab";
}

/**
 * Fuzzy picker that searches only Excalidraw drawings, by path or alias.
 * Backs the "open existing drawing" and "quick open" commands, as well as
 * embedding a drawing into the active document.
 */
export class OpenFileDialog extends FuzzySuggestModal<LinkSuggestion> {
  private plugin: ExcalidrawPlugin;
  private action: openDialogAction;
  private onNewPane: boolean;

  destroy() {
    this.app = null;
    this.plugin = null;
    this.action = null;
    this.inputEl.onkeyup = null;
  }

  constructor(app: App, plugin: ExcalidrawPlugin) {
    super(app);
    this.app = app;
    this.action = openDialogAction.openFile;
    this.plugin = plugin;
    this.onNewPane = false;
    this.limit = 20;
    this.setInstructions([
      {
        command: t("TYPE_FILENAME"),
        purpose: "",
      },
    ]);

    this.inputEl.onkeyup = (e) => {
      if (e.key == "Enter" && this.action == openDialogAction.openFile) {
        if (this.containerEl.innerText.includes(EMPTY_MESSAGE)) {
          void this.plugin.createAndOpenInteractiveDrawing(
            `${this.plugin.settings.folder}/${this.inputEl.value}.excalidraw.md`,
            this.onNewPane ? "new-pane" : "active-pane",
          );
          this.close();
        }
      }
    };
  }

  getItems(): LinkSuggestion[] {
    const excalidrawFiles = (this.app.vault.getFiles() || []).filter((f) =>
      this.plugin.isExcalidrawFile(f),
    );
    return orderQuickOpenItems(
      getVaultFileSuggestions(this.app, excalidrawFiles),
      this.app.workspace.getLastOpenFiles?.() ?? [],
    );
  }

  getSuggestions(query: string): FuzzyMatch<LinkSuggestion>[] {
    const items = this.getItems();
    if (!query?.trim()) {
      // One row per drawing; getItems is already recency-ordered.
      return items
        .filter((item) => !item.alias)
        .map((item) => ({ item, match: { score: 0, matches: [] as [number, number][] } }));
    }
    const seen = new Set<string>();
    return getSortedLinkMatches(query, items).filter(({ item }) => {
      if (seen.has(item.file.path)) {
        return false;
      }
      seen.add(item.file.path);
      return true;
    });
  }

  getItemText(item: LinkSuggestion): string {
    return item.path + (item.alias ? `|${item.alias}` : "");
  }

  renderSuggestion(
    result: FuzzyMatch<LinkSuggestion>,
    itemEl: HTMLElement,
  ): void {
    renderLinkSuggestion(this.plugin, result, itemEl, this.emptyStateText);
  }

  onChooseItem(
    item: LinkSuggestion,
    evt?: MouseEvent | KeyboardEvent,
  ): void {
    switch (this.action) {
      case openDialogAction.openFile: {
        const defaultTarget: PaneTarget = this.onNewPane
          ? "new-pane"
          : "active-pane";
        const target = evt
          ? resolveQuickOpenPaneTarget(
              {
                modKey: isWinCTRLorMacCMD(evt),
                altKey: isWinALTorMacOPT(evt),
              },
              defaultTarget,
              DEVICE.isDesktop,
            )
          : defaultTarget;
        this.plugin.openDrawing(item.file, target, true);
        break;
      }
      case openDialogAction.insertLinkToDrawing:
        void this.plugin.embedDrawing(item.file);
        break;
    }
  }

  public start(action: openDialogAction, onNewPane: boolean): void {
    this.action = action;
    this.onNewPane = onNewPane;
    switch (action) {
      case openDialogAction.openFile:
        this.emptyStateText = EMPTY_MESSAGE;
        this.setPlaceholder(t("SELECT_FILE_OR_TYPE_NEW"));
        this.setInstructions([
          {
            command: t("TYPE_FILENAME"),
            purpose: "",
          },
          {
            command: `${labelCTRL()}+Enter`,
            purpose: t("LINK_CLICK_NEW_TAB"),
          },
          ...(DEVICE.isDesktop
            ? [
                {
                  command: `${labelCTRL()}+${labelALT()}+Enter`,
                  purpose: t("LINK_CLICK_POPOUT"),
                },
              ]
            : []),
        ]);
        break;
      case openDialogAction.insertLinkToDrawing:
        this.emptyStateText = t("NO_MATCH");
        this.setPlaceholder(t("SELECT_TO_EMBED"));
        break;
    }
    this.open();
  }
}
