import { Setting } from "obsidian";

/** Use the same scrollable list and action area for managed vault and Google fonts. */
export function createFontManagementList(content: HTMLElement, label: string) {
  content.addClass("excalidraw-font-management");
  const toolbar = new Setting(content);
  const viewport = content.createDiv({cls: "excalidraw-font-choices"});
  const fields = viewport.createEl("fieldset", {cls: "excalidraw-font-management-fields"});
  fields.createEl("legend", {text: label});
  const results = fields.createDiv();
  const footer = content.createDiv({cls: "excalidraw-font-management-footer"});
  const status = footer.createDiv({cls: "setting-item-description", attr: {role: "status"}});
  const actions = new Setting(footer);
  return {toolbar, viewport, fields, results, status, actions};
}

/** Associate a management checkbox with both its action and displayed family. */
export function addFontManagementCheckbox(row: HTMLElement, family: string, text: string) {
  const label = row.createEl("label", {cls: "excalidraw-font-choice"});
  const input = label.createEl("input", {type: "checkbox", attr: {"aria-label": family + " · " + text}});
  label.createSpan({text});
  return {label, input};
}
