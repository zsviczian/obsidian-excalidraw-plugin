import { ExtraButtonComponent, FuzzySuggestModal, Modal, Notice, Setting, type App, type ButtonComponent, type TFile } from "obsidian";
import type { FontManager } from "src/core/managers/FontManager";
import { t } from "src/lang/helpers";
import { VaultFontPreview } from "src/shared/components/VaultFontPreview";
import { addFontManagementCheckbox, createFontManagementList } from "src/shared/components/fontManagementList";
import type { RegisteredVaultFont, VaultFontChange, VaultFontChangeFailure } from "src/types/fontRegistry";
import { setStyle } from "src/utils/styleUtils";
import { isSvgEmbeddingRestricted, type VaultFontMetadata } from "src/utils/fontMetadata";

class VaultFontRelink extends FuzzySuggestModal<TFile> {
  constructor(app: App, private readonly files: TFile[], private readonly relink: (file: TFile) => void) {
    super(app);
    this.setPlaceholder(t("FONT_RELINK"));
  }

  getItems() { return this.files; }
  getItemText(file: TFile) { return file.path; }
  onChooseItem(file: TFile) { this.relink(file); }
}

type VaultFontRow = { key: string; label: string; path: string; entry?: RegisteredVaultFont; file?: TFile };

/** Manage discovered vault fonts and their picker, file, and export options. */
export class VaultFontManagementModal extends Modal {
  private readonly changes: Map<string, VaultFontChange>;
  private readonly previews: VaultFontPreview;
  private observer?: IntersectionObserver;
  private unsubscribe?: () => void;
  private child?: Modal;
  private busy = false;
  private visible = false;

  constructor(app: App, private readonly manager: FontManager, private readonly files: () => TFile[],
    private readonly applyChanges: (changes: ReadonlyMap<string, VaultFontChange>,
      progress: (path: string) => void) => Promise<VaultFontChangeFailure[]>,
    private readonly initialPlan?: ReadonlyMap<string, VaultFontChange>) {
    super(app);
    this.changes = new Map(initialPlan);
    this.previews = new VaultFontPreview(app.vault);
    this.setTitle(t("FONT_MANAGE_VAULT"));
    this.modalEl.addClass("excalidraw-font-chooser", "excalidraw-vault-font-manager");
  }

  onOpen() {
    this.visible = true;
    const {registry} = this.manager;
    const {toolbar, viewport, fields, results, status, actions} = createFontManagementList(this.contentEl, t("FONT_MANAGE_VAULT"));
    let query = "";
    let visibility = "";
    let rows: VaultFontRow[] = [];
    let matches: VaultFontRow[] = [];
    const variableFonts = new Map<TFile, number>();
    const owner = results.ownerDocument.defaultView;
    const samples = new Map<Element, () => void>();
    const drawSample = (label: HTMLElement, font: VaultFontRow, input: HTMLInputElement, hint: HTMLElement) => {
      const {file} = font;
      if (!file) return;
      const family = this.previews.ensure(file, label.ownerDocument);
      if (family) setStyle(label, {fontFamily: `"${family}"`});
      const mtime = file.stat.mtime;
      if (!font.entry) void registry.inspect(file).then(({axes}) => {
        if (!axes.length || !results.contains(label) || file.path !== font.path || file.stat.mtime !== mtime) return;
        variableFonts.set(file, mtime);
        input.checked = false;
        input.disabled = true;
        hint.setText(t("FONT_VAULT_VARIABLE"));
        if (this.changes.get(font.key)?.shown === true) stage(font, {shown: false});
      }).catch((): undefined => undefined);
    };
    const isVariable = (file: TFile) => variableFonts.get(file) === file.stat.mtime;
    if (owner?.IntersectionObserver) this.observer = new owner.IntersectionObserver((entries, observer) => {
      for (const {target, isIntersecting} of entries) {
        const sample = samples.get(target);
        if (!isIntersecting || !sample || !results.contains(target)) continue;
        observer.unobserve(target);
        sample();
      }
    }, {root: viewport});

    const collect = () => {
      const byPath = new Map(this.files().map((file) => [file.path, file]));
      const localPaths = new Set(registry.settings.registry.filter(({source}) => source === "local")
        .map(({assets}) => assets[0]?.path));
      const registered = registry.settings.registry.flatMap((entry): VaultFontRow[] => {
        const path = entry.assets[0]?.path ?? "";
        const selectable = byPath.get(path);
        if (entry.source === "google" && (!selectable || localPaths.has(path))) return [];
        const file = selectable ?? registry.getFile(path);
        if (file) byPath.delete(path);
        const draft = file && this.changes.get(path);
        if (draft && !this.changes.has(entry.id)) {
          this.changes.delete(path);
          this.changes.set(entry.id, {...draft, id: entry.id});
        }
        return [{key: entry.id, entry, path, file, label: entry.label}];
      });
      rows = [...registered, ...[...byPath.values()].map((file) => ({key: file.path, file, path: file.path, label: file.basename}))]
        .sort((a, b) => a.label.localeCompare(b.label));
    };
    const isShown = (row: VaultFontRow) => row.entry && registry.settings.offered.includes(row.entry.id);
    const updateApply = () => {
      apply.setDisabled(this.busy || (!this.changes.size && !this.initialPlan));
      count.setText(this.changes.size ? t("FONT_VAULT_PENDING").replace("{count}", String(this.changes.size)) : "");
    };
    const stage = (row: VaultFontRow, choice: Pick<VaultFontChange, "shown" | "move" | "externalEmbedding">) => {
      const draft = {...this.changes.get(row.key), path: row.path, id: row.entry?.id, ...choice};
      if (draft.shown === Boolean(isShown(row))) draft.shown = undefined;
      if (draft.shown === undefined && !draft.move && draft.externalEmbedding === undefined) this.changes.delete(row.key);
      else this.changes.set(row.key, draft);
      updateApply();
    };
    const refresh = () => {
      this.observer?.disconnect();
      samples.clear();
      results.empty();
      const search = query.trim().toLowerCase();
      matches = rows.filter((row) => (!visibility || Boolean(isShown(row)) === (visibility === "shown")) &&
        (row.label.toLowerCase().includes(search) || row.path.toLowerCase().includes(search)));
      for (const font of matches) {
        const {key, entry, file, label: family} = font;
        const draft = this.changes.get(key);
        const row = results.createDiv({cls: "excalidraw-font-management-row", attr: {"data-vault-font": key}});
        const name = row.createDiv({cls: "excalidraw-font-management-name"});
        const label = name.createSpan({text: family});
        if (font.path) name.createDiv({text: font.path, cls: "setting-item-description"});
        const {input, label: pickerChoice} = addFontManagementCheckbox(row, family, t("FONT_OFFER"));
        pickerChoice.addClass("excalidraw-vault-font-picker-choice");
        input.checked = draft?.shown ?? Boolean(isShown(font));
        input.addEventListener("change", () => stage(font, {shown: input.checked}));
        if (file) {
          const hint = name.createDiv({cls: "setting-item-description"});
          input.disabled = !entry && isVariable(file);
          if (input.disabled) hint.setText(t("FONT_VAULT_VARIABLE"));
          const sample = () => drawSample(label, font, input, hint);
          samples.set(label, sample);
          if (this.observer) this.observer.observe(label);
          else sample();
        } else name.createDiv({text: t("FONT_FILE_MISSING"), cls: "setting-item-description"});
        if (file && entry?.source !== "google" && !file.path.startsWith(registry.folder + "/")) {
          const {input: move, label: moveChoice} = addFontManagementCheckbox(row, family, t("FONT_MOVE_TO_FOLDER"));
          moveChoice.addClass("excalidraw-vault-font-move-choice");
          move.checked = Boolean(draft?.move);
          move.addEventListener("change", () => stage(font, {move: move.checked}));
        }
        new ExtraButtonComponent(row).setIcon("ellipsis").setTooltip(t("FONT_FILE_OPTIONS"))
          .onClick(() => {
            if (!this.busy) this.openFileOptions(font, (externalEmbedding) => stage(font, {externalEmbedding}),
              () => { collect(); refresh(); });
          })
          .extraSettingsEl.setAttribute("aria-label", family + " · " + t("FONT_FILE_OPTIONS"));
      }
      this.previews.prune(matches.flatMap(({file}) => file ? [file] : []));
      if (!results.childElementCount) results.createEl("p", {text: t("FONT_NO_VAULT_MATCHES")});
    };
    toolbar.addSearch((search) => search.setPlaceholder(t("FONT_FILTER_VAULT")).onChange((value) => {
      query = value;
      refresh();
    }));
    toolbar.addDropdown((dropdown) => {
      dropdown.selectEl.setAttribute("aria-label", t("FONT_VAULT_VISIBILITY"));
      dropdown.addOption("", t("FONT_ALL_VAULT_FONTS")).addOption("shown", t("FONT_SHOWN_IN_PICKER"))
        .addOption("hidden", t("FONT_HIDDEN_FROM_PICKER")).onChange((value) => { visibility = value; refresh(); });
    });
    toolbar.addButton((button) => button.setButtonText(t("FONT_SELECT_ALL")).onClick(() => {
      if (this.busy) return;
      for (const row of matches) if (row.file && (row.entry || !isVariable(row.file))) stage(row, {shown: true});
      refresh();
    })).addButton((button) => button.setButtonText(t("FONT_CLEAR_SELECTION")).onClick(() => {
      if (this.busy) return;
      for (const row of matches) stage(row, {shown: false});
      refresh();
    }));
    let apply: ButtonComponent;
    const count = actions.controlEl.createSpan({cls: "setting-item-description", attr: {"aria-live": "polite"}});
    actions.addButton((button) => {
      apply = button.setButtonText(t("FONT_APPLY_CHANGES")).setCta().setDisabled(true).onClick(async () => {
        if (this.busy || (!this.changes.size && !this.initialPlan)) return;
        this.busy = true;
        fields.disabled = true;
        updateApply();
        try {
          const failures = await this.applyChanges(new Map(this.changes), (path) => {
            if (this.visible) status.setText(t("FONT_VAULT_APPLYING").replace("{path}", () => path));
          });
          const failed = new Set(failures.map(({key}) => key));
          for (const key of this.changes.keys()) if (!failed.has(key)) this.changes.delete(key);
          if (this.visible && !failed.size) this.close();
          if (this.visible && failed.size) {
            collect();
            refresh();
            status.empty();
            for (const {path, reason} of failures) status.createDiv({text: path + " · " + t(reason)});
          }
        } catch {
          if (this.visible) status.setText(t("FONT_RETRY_OPERATION"));
        } finally {
          this.busy = false;
          if (this.visible) {
            fields.disabled = false;
            updateApply();
          }
        }
      });
    });
    this.busy = true;
    fields.disabled = true;
    status.setText(t("FONT_SCANNING_VAULT"));
    void registry.reconcileMovedLocalFiles().then((updated) => {
      if (updated) this.manager.notifyFontAvailability();
      if (this.visible) status.setText("");
    }).catch(() => {
      if (this.visible) status.setText(t("FONT_RETRY_OPERATION"));
    }).finally(() => {
      this.busy = false;
      if (!this.visible) return;
      collect();
      refresh();
      fields.disabled = false;
      updateApply();
      this.unsubscribe = this.manager.subscribeToFontAvailability(() => {
        if (this.busy || !this.visible) return;
        const previous = rows;
        collect();
        if (previous.length !== rows.length || rows.some(({key, path, file}, index) =>
          key !== previous[index].key || path !== previous[index].path || file !== previous[index].file)) refresh();
      });
    });
  }

  private openFileOptions(row: VaultFontRow, stageEmbedding: (value: boolean | undefined) => void, refresh: () => void) {
    const {registry, google} = this.manager;
    const entry = row.entry && registry.find(row.entry.id);
    const run = async (work: () => Promise<void>) => {
      if (this.busy) return;
      this.busy = true;
      try { await work(); }
      catch { if (this.visible) new Notice(t("FONT_RETRY_OPERATION")); }
      finally {
        this.busy = false;
        if (this.visible) refresh();
      }
    };
    const openChild = (modal: Modal) => {
      if (this.child?.modalEl.isConnected) this.child.close();
      this.child = modal;
      modal.open();
    };
    const options = new Modal(this.app);
    options.setTitle(entry?.label ?? row.label);
    options.modalEl.addClass("excalidraw-vault-font-file-options");
    options.contentEl.addClass("excalidraw-font-settings");
    const file = new Setting(options.contentEl).setDesc(entry?.assets.map(({path}) => path).join(", ") ?? row.path);
    const manageRegistered = !this.initialPlan && entry?.source === "local";
    if (manageRegistered && !entry.assets.some(({path}) => registry.getFile(path))) file.addButton((button) => button.setButtonText(t("FONT_RELINK")).onClick(() => {
      const relink = (picked: TFile): void => void run(async () => {
        await registry.relink(entry, picked.path);
        this.manager.notifyFontAvailability();
      });
      openChild(new VaultFontRelink(this.app, this.files(), relink));
    }));
    const embedding = new Setting(options.contentEl).setName(t("FONT_ALLOW_SVG")).setDesc(t("FONT_SVG_EMBED_DESC"));
    const showEmbedding = (metadata?: VaultFontMetadata, existing?: RegisteredVaultFont) => {
      const restriction = isSvgEmbeddingRestricted(metadata?.embeddingFlags) ? "FONT_SVG_EMBED_RESTRICTED"
        : !metadata ? "FONT_FILE_MISSING" : !existing && metadata.axes.length ? "FONT_SVG_EMBED_FIXED_STYLE" : undefined;
      if (restriction) embedding.setDesc(t(restriction));
      const baseline = !restriction && existing?.externalEmbedding !== false;
      const draft = this.changes.get(row.key)?.externalEmbedding;
      let selected = !restriction && (draft ?? baseline);
      embedding.addToggle((toggle) => toggle.setDisabled(Boolean(restriction)).setValue(selected).onChange((value) => {
        if (this.initialPlan) {
          stageEmbedding(value === baseline ? undefined : value);
          selected = value;
          return;
        }
        if (this.busy) {
          toggle.setValue(selected);
          return;
        }
        toggle.setDisabled(true);
        void run(async () => {
          const change = {id: existing?.id, path: row.path, externalEmbedding: value};
          const [failure] = await this.manager.applyVaultFontChanges(new Map([[row.key, change]]));
          if (failure) {
            if (this.visible) new Notice(t(failure.reason));
            return;
          }
          selected = value;
        }).finally(() => {
          if (options.modalEl.isConnected) toggle.setValue(selected).setDisabled(false);
        });
      }));
    };
    const candidate = manageRegistered ? google.matchingRegularFamily(entry) : undefined;
    if (candidate && entry) new Setting(options.contentEl).addButton((button) => button.setButtonText(t("FONT_CONFIRM_GOOGLE")).onClick(() => {
      const confirm = new Modal(this.app);
      confirm.setTitle(candidate);
      confirm.contentEl.createEl("p", {text: t("FONT_CONFIRM_GOOGLE_DESC")});
      new Setting(confirm.contentEl).addButton((button) => button.setButtonText(t("FONT_CONFIRM_GOOGLE"))
        .onClick(() => run(async () => { await google.confirmLocalFamily(entry); confirm.close(); })));
      openChild(confirm);
    }));
    openChild(options);
    const candidateFile = row.file;
    if (entry) showEmbedding(entry.metadata, entry);
    else if (!candidateFile) showEmbedding();
    else {
      const mtime = candidateFile.stat.mtime;
      void registry.inspect(candidateFile).then((metadata) => {
        if (!options.modalEl.isConnected) return;
        if (registry.getFile(row.path) !== candidateFile || candidateFile.stat.mtime !== mtime) showEmbedding();
        else showEmbedding(metadata, registry.findByMetadata(metadata));
      }, () => {
        if (options.modalEl.isConnected) {
          showEmbedding();
          embedding.setDesc(t("FONT_SVG_EMBED_UNREADABLE"));
        }
      });
    }
  }

  onClose() {
    this.visible = false;
    this.unsubscribe?.();
    if (this.child?.modalEl.isConnected) this.child.close();
    this.observer?.disconnect();
    this.previews.clear();
    this.contentEl.empty();
  }
}
