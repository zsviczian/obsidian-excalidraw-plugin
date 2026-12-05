import { Extension } from "@codemirror/state";
import ExcalidrawPlugin from "src/core/main";
import { HideTextBetweenCommentsExtension } from "./Fadeout";
import { createDrawingEmbedExtension } from "./drawingEmbedExtension";
import { renderLivePreviewDrawingEmbed } from "../managers/MarkdownPostProcessor";
import { visualResourceDropExtension } from "./visualResourceDropExtension";
export const EDITOR_FADEOUT = "fadeOutExcalidrawMarkup";

type TaggedExtension = Extension & { exID?: string };

const editorExtensions: { [key: string]: Extension } = {
  [EDITOR_FADEOUT]: HideTextBetweenCommentsExtension,
};

export class EditorHandler {
  private activeEditorExtensions: TaggedExtension[] = [];
  private disposeDrawingEmbeds: (() => void) | null = null;

  constructor(private plugin: ExcalidrawPlugin) {}

  destroy(): void {
    this.disposeDrawingEmbeds?.();
    this.disposeDrawingEmbeds = null;
    this.plugin = null;
  }

  setup(): void {
    const drawingEmbeds = createDrawingEmbedExtension(this.plugin, renderLivePreviewDrawingEmbed);
    this.activeEditorExtensions.push(drawingEmbeds.extension, visualResourceDropExtension(this.plugin));
    this.disposeDrawingEmbeds = drawingEmbeds.dispose;
    this.plugin.registerEditorExtension(this.activeEditorExtensions);
    this.updateCMExtensionState(
      EDITOR_FADEOUT,
      this.plugin.settings.fadeOutExcalidrawMarkup,
    );
  }

  updateCMExtensionState(extensionIdentifier: string, extensionState: boolean) {
    const extension = editorExtensions[extensionIdentifier];
    if (!extension) {
      return;
    }
    if (extensionState == true) {
      this.activeEditorExtensions.push(extension);
      this.activeEditorExtensions[this.activeEditorExtensions.length - 1].exID =
        extensionIdentifier;
    } else {
      for (let i = 0; i < this.activeEditorExtensions.length; i++) {
        const ext = this.activeEditorExtensions[i];
        if (ext.exID === extensionIdentifier) {
          this.activeEditorExtensions.splice(i, 1);
          break;
        }
      }
    }
    this.plugin.app.workspace.updateOptions();
  }
  update(): void {
    this.plugin.app.workspace.updateOptions();
  }
}
