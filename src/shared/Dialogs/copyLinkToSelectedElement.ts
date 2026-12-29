import { Notice } from "obsidian";
import { t } from "src/lang/helpers";
import type ExcalidrawView from "src/view/ExcalidrawView";
import { CopyImageReferenceModal, type CopyImageReferenceRenderer } from "./CopyImageReferenceModal";

/** Open the reference composer with the requested kind selected when applicable. */
export function copyLinkToSelectedElementToClipboard(view: ExcalidrawView, prefix: string, render: CopyImageReferenceRenderer): void {
  if (!view.getViewSelectedElements().length) {
    new Notice(t("INSERT_LINK_TO_ELEMENT_ERROR"));
    return;
  }
  new CopyImageReferenceModal(view, prefix, render).open();
}
