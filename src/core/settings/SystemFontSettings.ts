import { Setting } from "obsidian";
import { t } from "src/lang/helpers";
import type { SystemFonts } from "src/core/managers/SystemFonts";

const statusLabels = {
  idle: "FONT_SYSTEM_IDLE", loading: "FONT_SYSTEM_LOADING", ready: "FONT_SYSTEM_READY",
  empty: "FONT_SYSTEM_EMPTY", denied: "FONT_SYSTEM_DENIED", failed: "FONT_SYSTEM_FAILED",
} as const;

/** Use the same device consent and embedding controls in setup and ongoing settings. */
export function renderSystemFontSettings(host: HTMLElement, system: SystemFonts): void {
  const section = host.createDiv();
  const owner = section.ownerDocument.defaultView;
  const render = () => {
    section.empty();
    section.createEl("h3", {text: t("FONT_SYSTEM_TITLE")});
    section.createEl("p", {text: t("FONT_SYSTEM_ACCESS_DESC")});
    section.createEl("p", {text: t("FONT_SYSTEM_SHARING_DESC")});
    section.createEl("p", {text: t("FONT_SYSTEM_SVG_DESC")});
    if (!system.supported(owner)) {
      section.createEl("p", {text: t("FONT_SYSTEM_UNSUPPORTED")});
      return;
    }
    const access = new Setting(section).setDesc(t(statusLabels[system.status]));
    access.descEl.setAttribute("role", "status");
    access.addButton(button => button.setButtonText(t(system.hasConsent ? "FONT_SYSTEM_REFRESH" : "FONT_SYSTEM_ALLOW"))
      .setDisabled(system.status === "loading").onClick(() => {
        const request = system.requestAccess(owner);
        button.setDisabled(true);
        access.setDesc(t("FONT_SYSTEM_LOADING"));
        void request.finally(() => { if (section.isConnected) render(); });
      }));
    if (!system.hasConsent) return;
    new Setting(section).setName(t("FONT_SYSTEM_SHOW")).setDesc(t("FONT_SYSTEM_SHOW_DESC"))
      .addToggle(toggle => toggle.setValue(system.shown).onChange(shown => system.setShown(shown)));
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
