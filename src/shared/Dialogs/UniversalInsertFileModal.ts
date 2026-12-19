import { FuzzySuggestModal, Modal, Notice, Setting, type ButtonComponent, type DropdownComponent, type FuzzyMatch, type TFile } from "obsidian";
import type ExcalidrawView from "../../view/ExcalidrawView";
import type ExcalidrawPlugin from "../../core/main";
import {
  ANIMATED_IMAGE_TYPES,
  IMAGE_TYPES,
  MAX_IMAGE_SIZE,
  sceneCoordsToViewportCoords,
  viewportCoordsToSceneCoords,
} from "src/constants/constants";
import { getEA } from "src/core";
import { t } from "src/lang/helpers";
import { EmbeddedFile } from "src/shared/EmbeddedFileLoader";
import { insertMarkdownImage } from "src/shared/MarkdownImage";
import { getVaultFileSuggestions } from "src/shared/Suggesters/FileSuggestionModal";
import { getLinkSuggestionText, getSortedLinkMatches, renderLinkSuggestion } from "src/shared/Suggesters/LinkSuggesterUtils";
import { getMarkdownHeadingSubpaths } from "src/shared/Suggesters/markdownSubpathSuggester";
import type { LinkSuggestion } from "src/types/types";
import { errorlog } from "src/utils/coreUtils";
import { rewriteDrawingPreviewLink } from "src/utils/drawingPreviewLink";
import { readDrawingPreviewElements } from "src/utils/drawingPreviewScene";
import { insertEmbeddableToView, insertImageToView } from "src/utils/excalidrawViewUtils";
import { getSceneFrames } from "src/utils/frameMetadata";
import { InsertPDFModal } from "./InsertPDFModal";

export type UniversalInsertFileAction = "image" | "embeddable";
type InsertAction = UniversalInsertFileAction | "pdf";

class VaultFilePicker extends FuzzySuggestModal<LinkSuggestion> {
  constructor(
    private readonly plugin: ExcalidrawPlugin,
    private readonly files: LinkSuggestion[],
    private readonly select: (file: TFile) => void,
  ) {
    super(plugin.app);
    this.limit = 20;
    this.setPlaceholder(t("SELECT_FILE_TO_INSERT"));
    this.emptyStateText = t("NO_MATCH");
  }

  getItems(): LinkSuggestion[] { return this.files; }
  getItemText(item: LinkSuggestion): string { return getLinkSuggestionText(item); }
  getSuggestions(query: string): FuzzyMatch<LinkSuggestion>[] { return getSortedLinkMatches(query, this.files); }
  renderSuggestion(result: FuzzyMatch<LinkSuggestion>, itemEl: HTMLElement): void {
    renderLinkSuggestion(this.plugin, result, itemEl, this.emptyStateText);
  }
  onChooseItem(item: LinkSuggestion): void { this.select(item.file); }
}

export class UniversalInsertFileModal extends Modal {
  private center: { x: number; y: number } = { x: 0, y: 0 };
  private readonly api: ExcalidrawView["excalidrawAPI"];
  private readonly drawing: TFile;

  constructor(
    private plugin: ExcalidrawPlugin,
    private view: ExcalidrawView,
  ) {
    super(plugin.app);
    this.api = view.excalidrawAPI;
    this.drawing = view.file;
    const appState = this.api.getAppState();
    const containerRect = view.containerEl.getBoundingClientRect();
    const viewportWidth =
      view.ownerWindow.innerWidth || view.containerEl.ownerDocument.documentElement.clientWidth;
    const viewportHeight =
      view.ownerWindow.innerHeight || view.containerEl.ownerDocument.documentElement.clientHeight;

    const curViewport = sceneCoordsToViewportCoords(
      {
        sceneX: view.currentPosition.x,
        sceneY: view.currentPosition.y,
      },
      appState,
    );

    if (
      curViewport.x >= containerRect.left + 150 &&
      curViewport.x <= containerRect.right - 150 &&
      curViewport.y >= containerRect.top + 150 &&
      curViewport.y <= containerRect.bottom - 150
    ) {
      const sceneX = view.currentPosition.x - MAX_IMAGE_SIZE / 2;
      const sceneY = view.currentPosition.y - MAX_IMAGE_SIZE / 2;
      this.center = { x: sceneX, y: sceneY };
    } else {
      const centerX = containerRect.left + containerRect.width / 2;
      const centerY = containerRect.top + containerRect.height / 2;

      const clientX = Math.max(0, Math.min(viewportWidth, centerX));
      const clientY = Math.max(0, Math.min(viewportHeight, centerY));

      this.center = viewportCoordsToSceneCoords({ clientX, clientY }, appState);
      this.center = {
        x: this.center.x - MAX_IMAGE_SIZE / 2,
        y: this.center.y - MAX_IMAGE_SIZE / 2,
      };
    }
  }

  private isCurrent(): boolean {
    return this.plugin._loaded && this.view.file === this.drawing &&
      this.view.excalidrawAPI === this.api && !this.view.isClosingOrMigrating() &&
      !this.api.getAppState().viewModeEnabled;
  }

  open(file?: TFile, center?: { x: number; y: number }, preferredAction?: UniversalInsertFileAction): void {
    this.center = center ?? this.center;
    void this.chooseFile(file, preferredAction).catch((error: unknown) => {
      if (!this.isCurrent()) return;
      errorlog({ where: "UniversalInsertFileModal.open", error });
      new Notice(t("ERROR_TRY_AGAIN"));
    });
  }

  private async chooseFile(file: TFile | undefined, preferredAction: UniversalInsertFileAction | undefined): Promise<void> {
    if (!this.isCurrent()) return;
    if (!file) {
      const sections = await getMarkdownHeadingSubpaths(this.app, this.drawing, true);
      if (!this.isCurrent()) return;
      const files = this.app.vault.getFiles().filter(candidate => candidate !== this.drawing || sections.length);
      new VaultFilePicker(this.plugin, getVaultFileSuggestions(this.app, files), selected => {
        this.view.ownerWindow.queueMicrotask(() => this.open(selected, undefined, preferredAction));
      }).open();
      return;
    }

    const extension = file.extension.toLowerCase();
    const drawing = this.plugin.isExcalidrawFile(file);
    const markdown = extension === "md";
    const self = file === this.drawing;
    const animated = ANIMATED_IMAGE_TYPES.includes(extension);
    const image = IMAGE_TYPES.includes(extension);
    const actions: InsertAction[] = drawing || markdown ? ["embeddable", "image"]
      : extension === "pdf" ? ["embeddable", "pdf"]
      : animated && image ? ["embeddable", "image"]
      : image ? ["image"] : ["embeddable"];
    if (actions.length === 1) {
      await this.insert(file, actions[0]);
      return;
    }

    const headings = markdown ? await getMarkdownHeadingSubpaths(this.app, file, drawing) : [];
    if (!this.isCurrent() || (self && !headings.length)) return;
    const frames = drawing && !self
      ? getSceneFrames(await readDrawingPreviewElements(this.app.vault, file)).filter(frame => typeof frame.name === "string" && frame.name.trim() && /^[A-Za-z0-9_-]+$/.test(frame.id))
      : [];
    if (!this.isCurrent()) return;

    super.open();
    this.containerEl.addClass("excalidraw-release", "excalidraw-modal");
    this.modalEl.addClass("excalidraw-modal");
    this.titleEl.setText(t("UIFM_TITLE"));
    this.contentEl.createEl("p", { text: file.name, attr: { title: file.path } });
    let targetPicker: DropdownComponent;
    let embeddableButton: ButtonComponent;
    let anchor = false;
    if (headings.length || frames.length) {
      new Setting(this.contentEl)
        .setName(t(frames.length ? "FRAME_PICK" : "UIFM_SECTION_HEAD"))
        .setDesc(frames.length ? t("UIFM_FRAME_DESC") : "")
        .addDropdown(dropdown => {
          if (!self) dropdown.addOption("", t(drawing ? "FRAME_DEFAULT" : "SHOW_ENTIRE_FILE"));
          const addFrame = (id: string, label: string) => {
            const reference = rewriteDrawingPreviewLink(file.path, { frame: id })?.slice(file.path.length);
            if (reference) dropdown.addOption(reference, label);
          };
          if (frames.length) addFrame("", t("FRAME_WHOLE"));
          for (const heading of headings) dropdown.addOption(heading.subpath, heading.display);
          const counts = new Map<string, number>();
          for (const frame of frames) counts.set(frame.name, (counts.get(frame.name) ?? 0) + 1);
          for (const frame of frames) {
            const label = counts.get(frame.name) > 1 ? `${frame.name} (${frame.id})` : frame.name;
            addFrame(frame.id, label);
          }
          targetPicker = dropdown;
          dropdown.onChange(target => embeddableButton?.setDisabled(target.startsWith("#^frame=")));
        });
    }
    if (drawing && !self) {
      new Setting(this.contentEl).setName(t("UIFM_ANCHOR")).setDesc(t("UIFM_ANCHOR_DESC"))
        .addToggle(toggle => toggle.onChange(value => { anchor = value; }));
    }
    const buttons = new Setting(this.contentEl);
    const labels = { image: "UIFM_BTN_IMAGE", embeddable: "UIFM_BTN_EMBEDDABLE", pdf: "UIFM_BTN_PDF" } as const;
    for (const action of actions) {
      buttons.addButton(button => {
        if (action === "embeddable") embeddableButton = button;
        if (preferredAction === action) button.setCta();
        button.setButtonText(t(labels[action])).onClick(async () => {
          const target = targetPicker?.getValue() ?? "";
          if (action === "embeddable" && target.startsWith("#^frame=")) return;
          this.close();
          try {
            await this.insert(file, action, target, anchor);
          } catch (error: unknown) {
            if (!this.isCurrent()) return;
            errorlog({ where: "UniversalInsertFileModal.insert", error });
            new Notice(t("ERROR_TRY_AGAIN"));
          }
        });
      });
    }
  }

  private async insert(file: TFile, action: InsertAction, target = "", anchor = false): Promise<void> {
    if (!this.isCurrent()) return;
    if (action === "pdf") {
      new InsertPDFModal(this.plugin, this.view).open(file);
      return;
    }
    const markdown = file.extension.toLowerCase() === "md";
    const drawing = this.plugin.isExcalidrawFile(file);
    const frame = target.startsWith("#^frame=");
    if (action === "image" && markdown && (!drawing || (target && !frame))) {
      await insertMarkdownImage(this.view, target
        ? new EmbeddedFile(this.plugin, this.drawing.path, `${file.path}${target}`)
        : file, this.center);
      return;
    }
    const ea = getEA(this.view);
    try {
      const path = this.app.metadataCache.fileToLinktext(file, this.drawing.path, markdown);
      const id = action === "embeddable"
        ? await insertEmbeddableToView(ea, this.center, undefined, `[[${path}${target}]]`)
        : await insertImageToView(ea, this.center, target ? `${file.path}${target}` : file, drawing ? !anchor : undefined);
      if (id && this.isCurrent()) ea.selectElementsInView([id]);
    } finally {
      ea.destroy();
    }
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
