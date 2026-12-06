import { Modal, Setting, type App, type ButtonComponent, type ToggleComponent } from "obsidian";
import { t } from "src/lang/helpers";
import type { FrameworkCatalog, FrameworkLibraryEntry } from "../visualResources/FrameworkCatalog";

const STATUS_LABELS = {
  download: "VR_FRAMEWORK_DOWNLOAD_AVAILABLE",
  update: "VR_FRAMEWORK_UPDATE_AVAILABLE",
  installed: "SCRIPT_STORE_INSTALLED_BADGE",
  local: "VR_FRAMEWORK_LOCAL_COPY",
} as const;

/** Browse and install selected libraries using Obsidian's native settings controls. */
export class FrameworkLibraryModal extends Modal {
  private opened = false;

  constructor(app: App, private readonly catalog: FrameworkCatalog, private readonly onDone: () => void) {
    super(app);
  }

  /** Show the current catalog in the configured Thinking Frameworks folder. */
  public onOpen(): void {
    this.opened = true;
    this.setTitle(t("VR_FRAMEWORK_LIBRARY"));
    this.contentEl.addClass("excalidraw-framework-library");
    void this.load();
  }

  private async load(failures: readonly string[] = []): Promise<void> {
    const folder = this.catalog.folder;
    this.contentEl.empty();
    this.contentEl.createEl("p", { text: t("VR_FRAMEWORK_LIBRARY_PATH").replace("{FOLDER}", folder) });
    const status = this.contentEl.createDiv({ text: t("VR_FRAMEWORK_LIBRARY_LOADING"), attr: { role: "status" } });
    try {
      const entries = await this.catalog.available();
      if (!this.opened) return;
      if (this.catalog.folder !== folder) {
        void this.load(failures);
        return;
      }
      this.render(entries, folder, status, failures);
    } catch {
      if (!this.opened) return;
      status.setText(t("VR_FRAMEWORK_LIBRARY_LOAD_FAILED"));
      new Setting(this.contentEl).addButton(button => button.setButtonText(t("VR_FRAMEWORK_RETRY"))
        .onClick(() => this.load(failures)));
    }
  }

  private render(entries: FrameworkLibraryEntry[], folder: string, status: HTMLElement, failures: readonly string[]): void {
    if (!entries.length) {
      status.setText(t("VR_FRAMEWORK_LIBRARY_EMPTY"));
      return;
    }
    status.setText(failures.length ? t("VR_FRAMEWORK_INSTALL_FAILED").replace("{FILES}", failures.join(", ")) : "");
    const selected = new Set(entries.filter(entry => entry.status !== "installed" && failures.includes(entry.fname)).map(entry => entry.fname));
    const toggles: ToggleComponent[] = [];
    const rows = this.contentEl.createDiv();
    let apply: ButtonComponent;
    new Setting(this.contentEl).addButton(button => {
      apply = button.setCta().setButtonText(t("VR_FRAMEWORK_APPLY_SELECTED")).setDisabled(!selected.size).onClick(async () => {
        if (this.catalog.folder !== folder) {
          await this.load();
          return;
        }
        button.setDisabled(true);
        for (const toggle of toggles) toggle.setDisabled(true);
        status.setText(t("VR_FRAMEWORK_INSTALLING"));
        const selection = entries.filter(entry => selected.has(entry.fname));
        const remaining = await this.catalog.install(selection, () => this.opened)
          .catch(() => selection.map(entry => entry.fname));
        if (this.opened) await this.load(remaining);
      });
    });
    for (const entry of entries) {
      const name = entry.fname.replace(/\.excalidrawlib$/i, "");
      const row = new Setting(rows).setName(name).setDesc(t(STATUS_LABELS[entry.status]));
      if (entry.status === "installed") continue;
      row.addToggle(toggle => {
        toggle.toggleEl.setAttribute("aria-label", name);
        toggles.push(toggle.setValue(selected.has(entry.fname)).onChange(value => {
          if (value) selected.add(entry.fname);
          else selected.delete(entry.fname);
          apply.setDisabled(!selected.size);
        }));
      });
    }
  }

  /** Prevent a closed dialog from starting any further library writes. */
  public onClose(): void {
    this.opened = false;
    this.contentEl.empty();
    this.onDone();
  }
}
