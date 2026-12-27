import { Component, Modal, Notice, Setting, type ToggleComponent } from "obsidian";
import { t } from "src/lang/helpers";
import type ExcalidrawView from "src/view/ExcalidrawView";
import { CLIPPED_AREA_PREFIX } from "src/utils/embeddedFilenameParts";
import { getSelectedClippedAreaShape } from "src/utils/clippedAreaGeometry";
import { svgToBase64 } from "src/utils/embeddedAssetUtils";
import { errorlog } from "src/utils/coreUtils";
import { hideElement, showElement, setComponentVisibility } from "src/utils/styleUtils";

const referenceNames = {
  "": "COPY_REFERENCE_ELEMENT",
  "area=": "COPY_REFERENCE_AREA",
  [CLIPPED_AREA_PREFIX]: "CLIPPED_AREA",
  "group=": "COPY_REFERENCE_GROUP",
  "frame=": "COPY_REFERENCE_FRAME",
  "clippedframe=": "COPY_REFERENCE_CLIPPED_FRAME",
} as const;
type ReferenceKind = keyof typeof referenceNames;
/** Render the current drawing in the requesting modal's document. */
export type CopyImageReferenceRenderer = (target: string, owner: Document, current: () => boolean) => Promise<SVGSVGElement>;

/** Choose a drawing reference and preview the exact Markdown that will be copied. */
export class CopyImageReferenceModal extends Modal {
  private readonly file: ExcalidrawView["file"];
  private readonly api: ExcalidrawView["excalidrawAPI"];
  private readonly elementId: string;
  private readonly shape: ReturnType<typeof getSelectedClippedAreaShape>;
  private readonly frameId: string | undefined;
  private readonly frameName: string | undefined;
  private readonly kinds: ReferenceKind[];
  private kind: ReferenceKind;
  private alias = "";
  private embedOverride: boolean | undefined;
  private showShape = true;
  private anchor: boolean;
  private frameByName: boolean;
  private readonly initialAnchor: boolean;
  private readonly initialFrameByName: boolean;
  private events: Component | null = null;
  private generation = 0;
  private previewTimer: number | null = null;
  private owner: Window;
  private code: HTMLElement;
  private preview: HTMLElement;
  private image: HTMLImageElement;
  private status: HTMLElement;

  constructor(private readonly view: ExcalidrawView, requested: string, private readonly render: CopyImageReferenceRenderer) {
    super(view.app);
    this.file = view.file;
    this.api = view.excalidrawAPI;
    const elements = view.getViewSelectedElements();
    const label = elements.length === 2 ? elements.find(element => element.type === "text" &&
      elements.some(container => container.id === element.containerId)) : undefined;
    this.elementId = label?.id ?? view.plugin.ea.getLargestElement(elements)?.id;
    this.shape = getSelectedClippedAreaShape(view.getViewSelectedElements(false));
    this.kinds = ["", "area="];
    if (this.shape) this.kinds.push(CLIPPED_AREA_PREFIX);
    if (!requested || elements.some(element => element.groupIds.length)) this.kinds.push("group=");
    const frames = elements.filter(element => element.type === "frame");
    if (frames.length === 1) {
      this.frameId = frames[0].id;
      const name = frames[0].name?.trim();
      if (name && /[\p{L}\p{N}_ -]+/u.test(name)) this.frameName = name;
      this.kinds.push("frame=");
      if (frames[0].frameRole !== "marker") this.kinds.push("clippedframe=");
    }
    this.kind = this.kinds.find(kind => kind === requested) ?? "";
    this.initialAnchor = this.anchor = Boolean(view.plugin.settings.copyLinkToElemenetAnchorTo100);
    this.initialFrameByName = this.frameByName = Boolean(view.plugin.settings.copyFrameLinkByName);
  }

  private get asEmbed(): boolean {
    return this.embedOverride ?? this.kind !== "";
  }

  private get frameReference(): boolean {
    return this.kind === "frame=" || this.kind === "clippedframe=";
  }

  private get target(): string {
    const id = this.frameReference ? (this.frameByName && this.frameName ? this.frameName : this.frameId)
      : this.kind === CLIPPED_AREA_PREFIX ? this.shape.id : this.elementId;
    const visibility = this.kind === CLIPPED_AREA_PREFIX && !this.showShape ? ",hideShape=true" : "";
    return `${this.file.path}#^${this.kind}${id}${visibility}`;
  }

  private get markdown(): string {
    const alias = this.alias || (this.asEmbed && this.anchor ? "100%" : "");
    return `${this.asEmbed ? "!" : ""}[[${this.target}${alias ? `|${alias}` : ""}]]`;
  }

  /** Render the reference selector, copy options, and previews in the modal's window. */
  onOpen(): void {
    this.setTitle(t("COPY_IMAGE_REFERENCE"));
    this.owner = this.modalEl.ownerDocument.defaultView;
    this.events = new Component();
    this.events.load();
    const form = this.contentEl.createEl("form", { cls: "excalidraw-copy-image-reference" });

    let embedToggle: ToggleComponent;
    const kindSetting = new Setting(form).setName(t("COPY_REFERENCE_KIND"));
    kindSetting.addDropdown(dropdown => {
      for (const kind of this.kinds) dropdown.addOption(kind, t(referenceNames[kind]));
      dropdown.selectEl.setAttribute("aria-label", t("COPY_REFERENCE_KIND"));
      dropdown.setValue(this.kind).onChange(value => {
        this.kind = this.kinds.find(kind => kind === value) ?? "";
        embedToggle.setValue(this.asEmbed);
        updateOptions();
      });
    });
    let focus: HTMLInputElement;
    new Setting(form).setName(t("COPY_REFERENCE_ALIAS")).addText(input => {
      focus = input.inputEl;
      input.inputEl.setAttribute("aria-label", t("COPY_REFERENCE_ALIAS"));
      input.onChange(value => { this.alias = value; this.updateCode(); });
    });
    new Setting(form).setName(t("COPY_REFERENCE_EMBED")).addToggle(toggle => {
      toggle.toggleEl.setAttribute("aria-label", t("COPY_REFERENCE_EMBED"));
      embedToggle = toggle.setValue(this.asEmbed).onChange(value => {
        this.embedOverride = value;
        updateOptions();
      });
    });
    const option = (name: string, checked: boolean, update: (value: boolean) => void) =>
      new Setting(form).setName(name).addToggle(toggle => {
        toggle.toggleEl.setAttribute("aria-label", name);
        toggle.setValue(checked).onChange(update);
      });
    const anchorSetting = option(t("UIFM_ANCHOR"), this.anchor, value => { this.anchor = value; this.updateCode(); });
    const shapeSetting = this.shape ? option(t("CLIPPED_AREA_SHOW_SHAPE"), this.showShape, value => {
      this.showShape = value; this.updatePreview();
    }) : null;
    const frameSetting = this.frameName ? option(t("FRAME_WITH_NAME"), this.frameByName, value => {
      this.frameByName = value; this.updatePreview();
    }) : null;
    this.code = form.createEl("pre", { attr: { "aria-label": t("COPY_REFERENCE_CODE") } }).createEl("code");
    this.preview = form.createDiv({ cls: "excalidraw-copy-reference-preview" });
    this.status = this.preview.createDiv({ attr: { role: "status" } });
    this.image = this.preview.createEl("img", { attr: { alt: t("COPY_REFERENCE_IMAGE") } });
    const buttons = form.createDiv({ cls: "modal-button-container" });
    const cancel = buttons.createEl("button", { text: t("PROMPT_BUTTON_CANCEL"), attr: { type: "button" } });
    const copy = buttons.createEl("button", { cls: "mod-cta", text: t("COPY_REFERENCE_ACTION"), attr: { type: "submit" } });
    this.events.registerDomEvent(cancel, "click", () => this.close());
    this.events.registerDomEvent(form, "submit", event => {
      event.preventDefault();
      if (!copy.disabled && this.isCurrent()) void this.copy(copy);
    });
    this.events.registerDomEvent(this.owner, "pagehide", () => this.close());
    const updateOptions = () => {
      setComponentVisibility(anchorSetting, this.asEmbed);
      if (shapeSetting !== null) setComponentVisibility(shapeSetting, this.kind === CLIPPED_AREA_PREFIX);
      if (frameSetting !== null) setComponentVisibility(frameSetting, this.frameReference);
      this.updatePreview();
    };
    updateOptions();
    focus.focus();
  }

  private isCurrent(): boolean {
    return Boolean(this.events && this.view.file === this.file && this.view.excalidrawAPI === this.api &&
      this.view.plugin._loaded && !this.view.isClosingOrMigrating());
  }

  private updateCode(): void {
    this.code.setText(this.markdown);
  }

  private updatePreview(): void {
    this.updateCode();
    const generation = ++this.generation;
    this.cancelPreviewTimer();
    hideElement(this.image);
    this.image.removeAttribute("src");
    if (!this.asEmbed) { hideElement(this.preview); return; }
    showElement(this.preview);
    showElement(this.status);
    if (this.kind === "") { this.status.setText(t("COPY_REFERENCE_UNAVAILABLE")); return; }
    this.status.setText(t("COPY_REFERENCE_LOADING"));
    this.previewTimer = this.owner.setTimeout(() => {
      this.previewTimer = null;
      void this.renderPreview(generation);
    }, 120);
  }

  private async renderPreview(generation: number): Promise<void> {
    const current = () => this.isCurrent() && generation === this.generation;
    if (!current()) return;
    try {
      const svg = await this.render(this.target, this.modalEl.ownerDocument, current);
      if (!current()) return;
      if (!svg) { this.status.setText(t("COPY_REFERENCE_UNAVAILABLE")); return; }
      this.image.src = svgToBase64(svg.outerHTML);
      await this.image.decode();
      if (current()) {
        hideElement(this.status);
        showElement(this.image);
      }
    } catch {
      if (current()) this.status.setText(t("COPY_REFERENCE_UNAVAILABLE"));
    }
  }

  private cancelPreviewTimer(): void {
    if (this.previewTimer !== null) this.owner.clearTimeout(this.previewTimer);
    this.previewTimer = null;
  }

  private async copy(button: HTMLButtonElement): Promise<void> {
    button.disabled = true;
    try {
      await this.owner.navigator.clipboard.writeText(this.markdown);
      if (this.isCurrent()) {
        new Notice(t("INSERT_LINK_TO_ELEMENT_READY"));
        this.close();
      }
    } catch {
      if (this.isCurrent()) new Notice(t("ERROR_TRY_AGAIN"));
    } finally { button.disabled = false; }
  }

  /** Cancel pending previews and persist any changes to the existing preferences. */
  onClose(): void {
    this.generation++;
    this.cancelPreviewTimer();
    this.events?.unload();
    this.events = null;
    this.contentEl.empty();
    const plugin = this.view.plugin;
    if (!plugin._loaded || (this.anchor === this.initialAnchor && this.frameByName === this.initialFrameByName)) return;
    if (this.anchor !== this.initialAnchor) plugin.settings.copyLinkToElemenetAnchorTo100 = this.anchor;
    if (this.frameByName !== this.initialFrameByName) plugin.settings.copyFrameLinkByName = this.frameByName;
    void plugin.saveSettings().catch((error: unknown) => errorlog({ where: "CopyImageReferenceModal.onClose", error }));
  }
}
