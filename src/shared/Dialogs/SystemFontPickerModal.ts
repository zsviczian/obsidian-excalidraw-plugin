import { Modal, type App, type ButtonComponent } from "obsidian";
import type { SystemFonts } from "src/core/managers/SystemFonts";
import { t } from "src/lang/helpers";
import { FontPreviews } from "src/shared/components/FontPreviews";
import { addFontManagementCheckbox, createFontManagementList } from "src/shared/components/fontManagementList";

/** Choose the installed faces offered in the picker on this device. */
export class SystemFontPickerModal extends Modal {
  private previews?: FontPreviews;

  constructor(app: App, private readonly system: SystemFonts) {
    super(app);
    this.setTitle(t("FONT_SYSTEM_MANAGE"));
    this.modalEl.addClass("excalidraw-font-chooser");
  }

  onOpen(): void {
    this.contentEl.createEl("p", {text: t("FONT_SYSTEM_MANAGE_DESC")});
    const owner = this.contentEl.ownerDocument.defaultView;
    if (owner && this.system.supported(owner)) {
      const progress = this.contentEl.createEl("p", {text: t("FONT_SYSTEM_LOADING"), attr: {role: "status"}});
      void this.system.pickerChoices(owner).then(choices => {
        if (!progress.isConnected) return;
        progress.remove();
        if (choices.length) this.renderChoices(choices);
        else this.contentEl.createEl("p", {text: t("FONT_SYSTEM_MANAGE_EMPTY")});
      }).catch(() => { if (progress.isConnected) progress.setText(t("FONT_RETRY_OPERATION")); });
    } else this.contentEl.createEl("p", {text: t("FONT_SYSTEM_UNSUPPORTED")});
  }

  private renderChoices(choices: Awaited<ReturnType<SystemFonts["pickerChoices"]>>): void {
    const {toolbar, viewport, results, actions, status} = createFontManagementList(this.contentEl, t("FONT_SYSTEM_MANAGE"));
    const owner = viewport.ownerDocument.defaultView;
    this.previews = new FontPreviews(viewport, name => this.system.preview(name, owner));
    const changes = new Map<string, boolean>();
    let query = "";
    const matches = () => choices.filter(({label, id}) => label.toLowerCase().includes(query) || id.toLowerCase().includes(query));
    const stage = ({id, shown}: typeof choices[number], visible: boolean) => {
      if (visible === shown) changes.delete(id);
      else changes.set(id, visible);
    };
    let apply: ButtonComponent;
    actions.addButton(button => {
      apply = button.setButtonText(t("FONT_APPLY_CHANGES")).setCta().setDisabled(true).onClick(() => {
        if (!changes.size) return;
        try {
          this.system.setPickerChoices(changes);
          this.close();
        } catch { status.setText(t("FONT_RETRY_OPERATION")); }
      });
    });
    const updateActions = () => {
      apply.setDisabled(!changes.size);
      status.setText(changes.size ? t("FONT_VAULT_PENDING").replace("{count}", String(changes.size)) : "");
    };
    const renderRows = () => {
      results.empty();
      const filtered = matches();
      if (!filtered.length) results.createEl("p", {text: t("FONT_NO_GOOGLE_RESULTS")});
      for (const face of filtered) {
        const row = results.createDiv({cls: "excalidraw-font-management-row"});
        const label = row.createSpan({text: face.label, cls: "excalidraw-font-management-name"});
        this.previews?.observe(face.id, label);
        const {input} = addFontManagementCheckbox(row, face.label, t("FONT_OFFER"));
        input.checked = changes.get(face.id) ?? face.shown;
        input.addEventListener("change", () => {
          stage(face, input.checked);
          updateActions();
        });
      }
      updateActions();
    };
    toolbar.addSearch(search => search.setPlaceholder(t("FONT_SYSTEM_SEARCH")).onChange(value => {
      query = value.trim().toLowerCase();
      renderRows();
    }));
    for (const [label, shown] of [["FONT_SELECT_ALL", true], ["FONT_CLEAR_SELECTION", false]] as const) {
      toolbar.addButton(button => button.setButtonText(t(label)).onClick(() => {
        for (const face of matches()) stage(face, shown);
        renderRows();
      }));
    }
    renderRows();
  }

  onClose(): void {
    this.previews?.close();
    this.previews = undefined;
    this.contentEl.empty();
  }
}
