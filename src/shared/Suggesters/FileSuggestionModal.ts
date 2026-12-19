import {
  FuzzyMatch,
  TFile,
  CachedMetadata,
  TextComponent,
  App,
} from "obsidian";
import { SuggestionModal } from "./SuggestionModal";
import { t } from "src/lang/helpers";
import { LinkSuggestion } from "src/types/types";
import ExcalidrawPlugin from "src/core/main";
import { getLinkSuggestionText, renderLinkSuggestion } from "./LinkSuggesterUtils";
import { setStyle } from "src/utils/styleUtils";

/** Resolve file and alias rows from the same vault files in both picker layouts. */
export function getVaultFileSuggestions(app: App, items: TFile[]): LinkSuggestion[] {
  const filesAndAliases = [];
  for (const file of items) {
    const path = file.path;
    filesAndAliases.push({ file, path, alias: "" });
    const metadata = app.metadataCache.getFileCache(file); // Get metadata for the file
    const frontmatterAliases: unknown = metadata?.frontmatter?.aliases;
    const aliases: readonly unknown[] = typeof frontmatterAliases === "string"
      ? [frontmatterAliases]
      : Array.isArray(frontmatterAliases) ? frontmatterAliases : [];

    for (const alias of aliases) {
      if (typeof alias !== "string" || !alias) {
        continue;
      }
      filesAndAliases.push({ file, path, alias });
    }
  }
  return filesAndAliases;
}

export class FileSuggestionModal extends SuggestionModal<LinkSuggestion> {
  text: TextComponent;
  cache: CachedMetadata;
  filesAndAliases: LinkSuggestion[];
  file: TFile;
  private handleGetFile: () => void;

  constructor(
    app: App,
    input: TextComponent,
    items: TFile[],
    private plugin: ExcalidrawPlugin,
  ) {
    const filesAndAliases = getVaultFileSuggestions(app, items);
    super(app, input.inputEl, filesAndAliases);
    this.limit = 20;
    this.filesAndAliases = filesAndAliases;
    this.text = input;
    setStyle(this.suggestEl, {
      maxWidth: "100%",
      width: `${input.inputEl.clientWidth}px`,
    });

    // Pre-bind the handler
    this.handleGetFile = () => this.getFile();
    this.inputEl.addEventListener("input", this.handleGetFile);

    this.setPlaceholder(t("SELECT_FILE_TO_INSERT"));
    this.emptyStateText = t("NO_MATCH");
  }

  getFile() {
    const v = this.inputEl.value;
    const file = this.app.vault.getAbstractFileByPath(v);
    if (file === this.file) {
      return;
    }
    if (!(file instanceof TFile)) {
      return;
    }
    this.file = file;

    this.onInputChanged();
  }

  getSelectedItem() {
    return this.file;
  }

  getItemText(item: LinkSuggestion) {
    return getLinkSuggestionText(item, item.file?.path);
  }

  onChooseItem(item: LinkSuggestion) {
    this.file = item.file;
    this.text.setValue(this.getItemText(item));
    this.text.onChanged();
  }

  selectSuggestion({ item }: FuzzyMatch<LinkSuggestion>) {
    this.file = item.file;
    this.text.setValue(this.getItemText(item));
    this.onClose();
    this.text.onChanged();
    this.close();
  }

  renderSuggestion(result: FuzzyMatch<LinkSuggestion>, itemEl: HTMLElement) {
    renderLinkSuggestion(this.plugin, result, itemEl, this.emptyStateText, result?.item?.file?.path);
  }

  getItems() {
    return this.filesAndAliases;
  }

  close(): void {
    this.inputEl.removeEventListener("input", this.handleGetFile);
    super.close();
  }
}
