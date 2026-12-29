import { Component, Modal, Notice, Setting, type ToggleComponent } from "obsidian";
import { t } from "src/lang/helpers";
import type ExcalidrawView from "src/view/ExcalidrawView";
import type { CopyReferenceDefaults, CopyReferenceFormat, CopyReferenceKind, CopyReferenceOptions,
  CopyReferenceSelection, CopyReferenceTab } from "src/types/copyImageReferenceTypes";
import { CLIPPED_AREA_PREFIX } from "src/utils/embeddedFilenameParts";
import { getSelectedClippedAreaShape } from "src/utils/clippedAreaGeometry";
import { formatCopyReference, getCopyReferenceSelection, getCopyReferenceTab } from "src/utils/copyImageReference";
import { svgToBase64 } from "src/utils/embeddedAssetUtils";
import { errorlog } from "src/utils/coreUtils";
import { hideElement, showElement, setComponentVisibility } from "src/utils/styleUtils";

const tabNames = {
  element: "COPY_REFERENCE_ELEMENT",
  area: "COPY_REFERENCE_AREA",
  group: "COPY_REFERENCE_GROUP",
  frame: "COPY_REFERENCE_FRAME",
} as const;
const prefixes = {
  element: "", area: "area=", clippedArea: CLIPPED_AREA_PREFIX,
  group: "group=", frame: "frame=", clippedFrame: "clippedframe=",
} as const;
const tabForKind: Record<CopyReferenceKind, CopyReferenceTab> = {
  element: "element", area: "area", clippedArea: "area", group: "group", frame: "frame", clippedFrame: "frame",
};

/** Render the current drawing in the requesting modal's document. */
export type CopyImageReferenceRenderer = (target: string, owner: Document, current: () => boolean) => Promise<SVGSVGElement>;

/** Compose a link or image embed and remember the options for this selection. */
export class CopyImageReferenceModal extends Modal {
  private readonly file: ExcalidrawView["file"];
  private readonly api: ExcalidrawView["excalidrawAPI"];
  private readonly elementId: string;
  private readonly shape: ReturnType<typeof getSelectedClippedAreaShape>;
  private readonly frameId: string | undefined;
  private readonly frameName: string | undefined;
  private readonly canClipFrame: boolean;
  private readonly selectionContext: CopyReferenceSelection;
  private readonly tabs: CopyReferenceTab[];
  private tab: CopyReferenceTab;
  private clippedArea: boolean;
  private clippedFrame: boolean;
  private alias = "";
  private events: Component | null = null;
  private generation = 0;
  private previewTimer: number | null = null;
  private owner: Window;
  private code: HTMLElement;
  private preview: HTMLElement;
  private image: HTMLImageElement;
  private status: HTMLElement;
  private copying = false;

  constructor(private readonly view: ExcalidrawView, requested: string, private readonly render: CopyImageReferenceRenderer) {
    super(view.app);
    this.file = view.file;
    this.api = view.excalidrawAPI;
    const elements = view.getViewSelectedElements();
    const direct = view.getViewSelectedElements(false);
    const { selectedElementIds, selectedGroupIds, editingGroupId } = this.api.getAppState();
    const selected = direct.filter(element => selectedElementIds[element.id]);
    this.shape = getSelectedClippedAreaShape(direct);
    const grouped = selected.some(element => element.groupIds.some(id => selectedGroupIds?.[id])) ||
      (selected.length > 1 && selected[0].groupIds.some(id => id !== editingGroupId &&
        selected.every(element => element.groupIds.includes(id))));
    this.selectionContext = getCopyReferenceSelection(selected, grouped, this.shape);

    const label = elements.length === 2 ? elements.find(element => element.type === "text" &&
      elements.some(container => container.id === element.containerId)) : undefined;
    this.elementId = label?.id ?? view.plugin.ea.getLargestElement(elements)?.id;
    this.tabs = ["element", "area"];
    if (direct.some(element => element.groupIds.length)) this.tabs.push("group");
    const frames = direct.filter(element => element.type === "frame");
    this.canClipFrame = frames.length === 1 && frames[0].frameRole !== "marker";
    if (frames.length === 1) {
      this.frameId = frames[0].id;
      const name = frames[0].name?.trim();
      if (name && /[\p{L}\p{N}_ -]+/u.test(name)) this.frameName = name;
      this.tabs.push("frame");
    }

    const saved = this.preferences;
    this.clippedArea = saved?.clippedArea ?? this.selectionContext === "polygon";
    this.clippedFrame = saved?.clippedFrame ?? false;
    this.tab = getCopyReferenceTab(this.selectionContext, this.tabs, saved?.tab);
    const explicit = requested && (Object.keys(prefixes) as CopyReferenceKind[]).find(kind => prefixes[kind] === requested);
    if (explicit && this.tabs.includes(tabForKind[explicit])) {
      this.tab = tabForKind[explicit];
      if (this.tab === "area") this.clippedArea = explicit === "clippedArea";
      if (this.tab === "frame") this.clippedFrame = explicit === "clippedFrame";
    }
  }

  private get preferences(): CopyReferenceDefaults {
    return this.view.plugin.settings.copyImageReference?.[this.selectionContext];
  }

  private get kind(): CopyReferenceKind {
    if (this.tab === "area" && this.shape && this.clippedArea) return "clippedArea";
    if (this.tab === "frame" && this.canClipFrame && this.clippedFrame) return "clippedFrame";
    return this.tab;
  }

  private get options(): CopyReferenceOptions {
    const saved = this.preferences?.references?.[this.kind];
    return {
      format: saved?.format === "link" || saved?.format === "embed" ? saved.format : this.tab === "element" ? "link" : "embed",
      anchor: saved?.anchor ?? Boolean(this.view.plugin.settings.copyLinkToElemenetAnchorTo100),
      showShape: saved?.showShape ?? this.selectionContext !== "polygon",
      frameByName: saved?.frameByName ?? Boolean(this.view.plugin.settings.copyFrameLinkByName),
    };
  }

  private get fragment(): string {
    const id = this.tab === "frame" ? (this.options.frameByName && this.frameName ? this.frameName : this.frameId)
      : this.kind === "clippedArea" ? this.shape.id : this.elementId;
    const visibility = this.kind === "clippedArea" && !this.options.showShape ? ",hideShape=true" : "";
    return `#^${prefixes[this.kind]}${id}${visibility}`;
  }

  /** Render the reference tabs, options, and previews in the modal's window. */
  onOpen(): void {
    this.setTitle(t("COPY_IMAGE_REFERENCE"));
    const doc = this.modalEl.ownerDocument;
    this.owner = doc.defaultView;
    this.events = new Component();
    this.events.load();
    const form = this.contentEl.createEl("form", { cls: "excalidraw-copy-image-reference" });

    const aliasRow = form.createEl("label", { cls: "excalidraw-reference-alias" });
    aliasRow.createSpan({ text: t("COPY_REFERENCE_ALIAS") });
    const alias = aliasRow.createEl("input", { attr: { type: "text" } });
    this.events.registerDomEvent(alias, "input", () => { this.alias = alias.value; this.updateCode(); });

    const tabList = form.createDiv({ cls: "excalidraw-reference-tabs", attr: { role: "tablist", "aria-label": t("COPY_REFERENCE_KIND") } });
    const panel = form.createDiv({ cls: "excalidraw-reference-options", attr: { role: "tabpanel" } });
    panel.id = "excalidraw-reference-options-" + this.view.id;
    const tabButtons = this.tabs.map(tab => {
      const button = tabList.createEl("button", { text: t(tabNames[tab]), attr: {
        type: "button", role: "tab", id: `${panel.id}-${tab}`, "aria-controls": panel.id,
      } });
      this.events.registerDomEvent(button, "click", () => selectTab(tab));
      return button;
    });
    this.events.registerDomEvent(tabList, "keydown", event => {
      const index = tabButtons.indexOf(doc.activeElement as HTMLButtonElement);
      if (index < 0) return;
      const count = this.tabs.length;
      const next = event.key === "ArrowRight" ? (index + 1) % count :
        event.key === "ArrowLeft" ? (index + count - 1) % count :
          event.key === "Home" ? 0 : event.key === "End" ? count - 1 : -1;
      if (next < 0) return;
      event.preventDefault();
      selectTab(this.tabs[next]);
      tabButtons[next].focus();
    });

    let syncingToggle = false;
    const option = (name: string, update: (value: boolean) => void) => {
      const setting = new Setting(panel).setName(name);
      let toggle: ToggleComponent;
      setting.addToggle(control => {
        toggle = control.onChange(value => { if (!syncingToggle) update(value); });
        toggle.toggleEl.setAttribute("aria-label", name);
      });
      return { setting, toggle };
    };
    const clipArea = this.shape ? option(t("CLIPPED_AREA"), value => {
      this.clippedArea = value;
      this.remember({ clippedArea: value });
      updateOptions();
    }) : null;
    const clipFrame = this.canClipFrame ? option(t("COPY_REFERENCE_CLIPPED_FRAME"), value => {
      this.clippedFrame = value;
      this.remember({ clippedFrame: value });
      updateOptions();
    }) : null;
    const anchor = option(t("UIFM_ANCHOR"), value => { this.rememberOption({ anchor: value }); this.updateCode(); });
    const shape = this.shape ? option(t("CLIPPED_AREA_SHOW_SHAPE"), value => {
      this.rememberOption({ showShape: value }); this.updatePreview();
    }) : null;
    const frame = this.frameName ? option(t("FRAME_WITH_NAME"), value => {
      this.rememberOption({ frameByName: value }); this.updatePreview();
    }) : null;

    const code = form.createEl("pre", {
      cls: "excalidraw-reference-markdown",
      attr: { "aria-label": t("COPY_REFERENCE_CODE") },
    });
    this.code = code.createEl("code");
    this.preview = form.createDiv({ cls: "excalidraw-copy-reference-preview" });
    this.status = this.preview.createDiv({ attr: { role: "status" } });
    this.image = this.preview.createEl("img", { attr: { alt: t("COPY_REFERENCE_IMAGE") } });
    const buttons = form.createDiv({ cls: "modal-button-container" });
    const cancel = buttons.createEl("button", { text: t("PROMPT_BUTTON_CANCEL"), attr: { type: "button" } });
    const link = buttons.createEl("button", { text: t("COPY_REFERENCE_LINK_ACTION"), attr: { type: "button" } });
    const embed = buttons.createEl("button", { text: t("COPY_REFERENCE_EMBED_ACTION"), attr: { type: "button" } });
    this.events.registerDomEvent(cancel, "click", () => this.close());
    for (const [format, button] of [["link", link], ["embed", embed]] as const) {
      this.events.registerDomEvent(button, "click", event => {
        event.preventDefault();
        void this.copy(format, [link, embed]);
      });
      this.events.registerDomEvent(button, "pointerenter", () => this.updateCode(format));
      this.events.registerDomEvent(button, "pointerleave", () => this.updateCode());
      this.events.registerDomEvent(button, "focus", () => this.updateCode(format));
      this.events.registerDomEvent(button, "blur", () => this.updateCode());
    }
    this.events.registerDomEvent(form, "submit", event => {
      event.preventDefault();
      void this.copy(this.options.format, [link, embed]);
    });
    this.events.registerDomEvent(this.owner, "pagehide", () => this.close());

    const selectTab = (tab: CopyReferenceTab) => {
      if (this.tab === tab) return;
      this.tab = tab;
      this.remember({ tab });
      updateOptions();
    };
    const updateOptions = () => {
      this.tabs.forEach((tab, index) => {
        const current = tab === this.tab, button = tabButtons[index];
        button.setAttribute("aria-selected", String(current));
        button.tabIndex = current ? 0 : -1;
        if (current) panel.setAttribute("aria-labelledby", button.id);
      });
      const { format, anchor: anchored, showShape, frameByName } = this.options;
      const sync = (control: ReturnType<typeof option> | null, visible: boolean, value: boolean) => {
        if (control === null) return;
        setComponentVisibility(control.setting, visible);
        // Obsidian invokes onChange from setValue as well as from user input.
        syncingToggle = true;
        try {
          control.toggle.setValue(value);
        } finally {
          syncingToggle = false;
        }
      };
      sync(clipArea, this.tab === "area", this.clippedArea);
      sync(clipFrame, this.tab === "frame", this.clippedFrame);
      sync(anchor, this.tab !== "element", anchored);
      sync(shape, this.kind === "clippedArea", showShape);
      sync(frame, this.tab === "frame", frameByName);
      if (this.tab === "element") hideElement(panel); else showElement(panel);
      link.toggleClass("mod-cta", format === "link");
      embed.toggleClass("mod-cta", format === "embed");
      link.type = format === "link" ? "submit" : "button";
      embed.type = format === "embed" ? "submit" : "button";
      this.updatePreview();
    };
    updateOptions();
    alias.focus();
  }

  private remember(changes: CopyReferenceDefaults): void {
    const plugin = this.view.plugin;
    if (!plugin._loaded) return;
    plugin.settings.copyImageReference = {
      ...plugin.settings.copyImageReference,
      [this.selectionContext]: { ...this.preferences, ...changes },
    };
    void plugin.saveSettings().catch((error: unknown) => errorlog({ where: "CopyImageReferenceModal.remember", error }));
  }

  private rememberOption(option: CopyReferenceOptions, kind = this.kind, changes?: CopyReferenceDefaults): void {
    const references = this.preferences?.references;
    this.remember({ ...changes, references: { ...references, [kind]: { ...references?.[kind], ...option } } });
  }

  private isCurrent(): boolean {
    return Boolean(this.events && this.view.file === this.file && this.view.excalidrawAPI === this.api &&
      this.view.plugin._loaded && !this.view.isClosingOrMigrating());
  }

  private updateCode(format = this.options.format): void {
    this.code.setText(formatCopyReference(this.file.path, this.fragment, this.alias, format, this.options.anchor, true));
  }

  private updatePreview(): void {
    this.updateCode();
    const generation = ++this.generation;
    this.cancelPreviewTimer();
    hideElement(this.image);
    this.image.removeAttribute("src");
    if (this.tab === "element") { hideElement(this.preview); return; }
    showElement(this.preview);
    showElement(this.status);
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
      const svg = await this.render(this.file.path + this.fragment, this.modalEl.ownerDocument, current);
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

  private async copy(format: CopyReferenceFormat, buttons: HTMLButtonElement[]): Promise<void> {
    if (this.copying || !this.isCurrent()) return;
    this.copying = true;
    buttons.forEach(button => { button.disabled = true; });
    const { kind, tab, clippedArea, clippedFrame } = this;
    const markdown = formatCopyReference(this.file.path, this.fragment, this.alias, format, this.options.anchor);
    try {
      await this.owner.navigator.clipboard.writeText(markdown);
      this.rememberOption({ format }, kind, { tab,
        ...(tab === "area" && this.shape ? { clippedArea } : {}),
        ...(tab === "frame" && this.canClipFrame ? { clippedFrame } : {}),
      });
      if (this.isCurrent()) {
        new Notice(t("INSERT_LINK_TO_ELEMENT_READY"));
        this.close();
      }
    } catch {
      if (this.isCurrent()) new Notice(t("ERROR_TRY_AGAIN"));
    } finally {
      this.copying = false;
      buttons.forEach(button => { button.disabled = false; });
    }
  }

  /** Cancel any pending previews and release the owning window's listeners. */
  onClose(): void {
    this.generation++;
    this.cancelPreviewTimer();
    this.events?.unload();
    this.events = null;
    this.contentEl.empty();
  }
}
