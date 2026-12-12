import { Modal, Setting, type App } from "obsidian";
import { t } from "src/lang/helpers";
import type { SystemFonts } from "src/core/managers/SystemFonts";
import { SystemFontPickerModal } from "src/shared/Dialogs/SystemFontPickerModal";

const statusLabels = {
  idle: "FONT_SYSTEM_IDLE", loading: "FONT_SYSTEM_LOADING", ready: "FONT_SYSTEM_READY",
  empty: "FONT_SYSTEM_EMPTY", denied: "FONT_SYSTEM_DENIED", failed: "FONT_SYSTEM_FAILED",
} as const;

/** Use the same device consent and embedding controls in setup and ongoing settings. */
export function renderSystemFontSettings(host: HTMLElement, app: App, system: SystemFonts, openDialog: (dialog: Modal) => void): void {
  const section = host.createDiv();
  const owner = section.ownerDocument.defaultView;
  const render = () => {
    section.empty();
    section.createEl("h3", {text: t("FONT_SYSTEM_TITLE")});
    if (!owner || !system.supported(owner)) {
      section.createEl("p", {text: t("FONT_SYSTEM_UNSUPPORTED")});
      return;
    }
    const access = new Setting(section).setDesc(t(statusLabels[system.status]));
    access.descEl.setAttribute("role", "status");
    const showDisclosure = (acknowledge?: (dialog: Modal) => void) => {
      const dialog = new Modal(app);
      dialog.setTitle(t("FONT_SYSTEM_TITLE"));
      dialog.modalEl.addClass("excalidraw-system-font-disclosure");
      for (const key of ["FONT_SYSTEM_ACCESS_DESC", "FONT_SYSTEM_SHARING_DESC", "FONT_SYSTEM_SVG_DESC"] as const) {
        dialog.contentEl.createEl("p", {text: t(key)});
      }
      if (acknowledge) {
        const label = dialog.contentEl.createEl("label", {cls: "excalidraw-font-choice"});
        const checkbox = label.createEl("input", {type: "checkbox"});
        label.createSpan({text: t("FONT_SYSTEM_ACKNOWLEDGE")});
        new Setting(dialog.contentEl).addButton(button => {
          button.setButtonText(t("FONT_SYSTEM_ALLOW")).setCta().setDisabled(true).onClick(() => {
            if (checkbox.checked) acknowledge(dialog);
          });
          checkbox.addEventListener("change", () => { button.setDisabled(!checkbox.checked); });
        });
      }
      openDialog(dialog);
    };
    const granted = system.hasConsent;
    access.addButton(button => button.setButtonText(t(granted ? "FONT_SYSTEM_REFRESH" : "FONT_SYSTEM_ALLOW"))
      .setDisabled(system.status === "loading").onClick(() => {
        const requestAccess = (requestOwner: Window) => {
          const request = system.requestAccess(requestOwner);
          button.setDisabled(true);
          access.setDesc(t("FONT_SYSTEM_LOADING"));
          void request.finally(() => { if (section.isConnected) render(); });
        };
        if (granted) requestAccess(owner);
        else showDisclosure(dialog => {
          // Ask from the acknowledgment click so the owning webview retains user activation.
          const dialogWindow = dialog.modalEl.ownerDocument.defaultView;
          if (dialogWindow) requestAccess(dialogWindow);
          dialog.close();
        });
      }));
    if (!granted) return;
    access.addButton(button => {
      button.setIcon("info").setTooltip(t("FONT_SYSTEM_INFO")).onClick(() => showDisclosure());
      button.buttonEl.setAttribute("aria-label", t("FONT_SYSTEM_INFO"));
    });
    new Setting(section).setName(t("FONT_SYSTEM_SHOW")).setDesc(t("FONT_SYSTEM_SHOW_DESC"))
      .addToggle(toggle => toggle.setValue(system.shown).onChange(shown => system.setShown(shown)))
      .addButton(button => button.setButtonText(t("FONT_SYSTEM_MANAGE")).onClick(() => openDialog(new SystemFontPickerModal(app, system))));
    new Setting(section).setName(t("FONT_SYSTEM_EMBED")).setDesc(t("FONT_SYSTEM_EMBED_DESC"))
      .addToggle(toggle => toggle.setValue(system.embedding).onChange(embed => system.setEmbedding(embed)));
    new Setting(section).setDesc(t("FONT_SYSTEM_DISCONNECT_DESC"))
      .addButton(button => button.setButtonText(t("FONT_SYSTEM_DISCONNECT")).onClick(() => {
        system.disconnect();
        render();
      }));
  };
  render();
}
