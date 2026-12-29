import { WorkspaceWindow } from "obsidian";
import type ExcalidrawPlugin from "src/core/main";
import { getAllWindowDocuments } from "../../utils/obsidianUtils";
import { setStyleText } from "src/utils/htmlUtils";
import { setStyle } from "src/utils/styleUtils";

declare const mainDocument: Document;
declare const deliberateCreateElement: (doc: Document, tagName: string) => HTMLStyleElement;

const STYLE_VARIABLES = [
  "--background-modifier-cover",
  "--background-primary-alt",
  "--background-secondary",
  "--background-secondary-alt",
  "--background-modifier-border",
  "--text-normal",
  "--text-muted",
  "--text-accent",
  "--text-accent-hover",
  "--text-faint",
  "--text-highlight-bg",
  "--text-highlight-bg-active",
  "--text-selection",
  "--interactive-normal",
  "--interactive-hover",
  "--interactive-accent",
  "--interactive-accent-hover",
  "--scrollbar-bg",
  "--scrollbar-thumb-bg",
  "--scrollbar-active-thumb-bg",
  "--tab-container-background",
  "--titlebar-background-focused",
];
const EXCALIDRAW_CONTAINER_CLASS = "excalidraw__embeddable__outer";
const HARVEST_TIMEOUT_MS = 10_000;

function waitForStyleResource(
  element: HTMLIFrameElement | HTMLLinkElement,
  signal: AbortSignal,
): Promise<void> {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }
    const finish = () => {
      element.removeEventListener("load", finish);
      element.removeEventListener("error", finish);
      signal.removeEventListener("abort", finish);
      resolve();
    };
    element.addEventListener("load", finish);
    element.addEventListener("error", finish);
    signal.addEventListener("abort", finish);
  });
}

export class StylesManager {
  private stylesMap = new Map<
    Document,
    { light: HTMLStyleElement; dark: HTMLStyleElement }
  >();
  private styles: { light: string; dark: string } | null = null;
  private harvestController: AbortController | null = null;
  private plugin: ExcalidrawPlugin;

  constructor(plugin: ExcalidrawPlugin) {
    this.plugin = plugin;
    plugin.app.workspace.onLayoutReady(async () => {
      await plugin.awaitInit();
      if (this.plugin !== plugin) return;

      plugin.registerEvent(
        plugin.app.workspace.on("css-change", () => this.harvestStyles()),
      );

      plugin.registerEvent(
        plugin.app.workspace.on("window-open", (win) => this.copyPropertiesToTheme(win.doc)),
      );

      plugin.registerEvent(
        plugin.app.workspace.on("window-close", (win: WorkspaceWindow) =>
          this.stylesMap.delete(win.doc),
        ),
      );
      await this.harvestStyles();
    });
  }

  private async harvestStyles() {
    if (!this.plugin) return;
    this.harvestController?.abort();
    const controller = new AbortController();
    this.harvestController = controller;
    const { signal } = controller;
    const body = mainDocument.body;
    const iframe = createFragment().createEl("iframe", {
      cls: "excalidraw-display-none",
      attr: { srcdoc: "<!DOCTYPE html>", "aria-hidden": "true" },
    });
    const timeout = window.setTimeout(() => controller.abort(), HARVEST_TIMEOUT_MS);
    try {
      const loaded = waitForStyleResource(iframe, signal);
      body.appendChild(iframe);
      await loaded;
      if (signal.aborted || !iframe.contentDocument || !iframe.contentWindow) return;

      const iframeDoc = iframe.contentDocument;
      const iframeWin = iframe.contentWindow;
      const pending: Promise<void>[] = [];
      for (const child of mainDocument.head.querySelectorAll<HTMLStyleElement | HTMLLinkElement>("style, link[rel~=stylesheet]")) {
        const clone = child.cloneNode(true) as HTMLStyleElement | HTMLLinkElement;
        if (clone instanceof HTMLLinkElement) {
          if (clone.disabled) continue;
          // Listen before insertion, including when Chromium serves the sheet from cache.
          pending.push(waitForStyleResource(clone, signal));
        }
        iframeDoc.head.appendChild(clone);
      }
      await Promise.all(pending);
      if (signal.aborted) return;

      const iframeBody = iframeDoc.body;
      setStyle(iframeBody, { cssText: body.style.cssText });
      iframeBody.className = body.className;
      const readTheme = (theme: "theme-light" | "theme-dark"): string | null => {
        iframeBody.classList.remove("theme-light", "theme-dark");
        iframeBody.classList.add(theme);
        const computed = iframeWin.getComputedStyle(iframeBody);
        if (!computed.getPropertyValue("--text-normal").trim()) return null;
        const variables: Record<string, string> = {};
        for (const variable of STYLE_VARIABLES) {
          const value = computed.getPropertyValue(variable).trim();
          if (value) variables[variable] = value;
        }
        const color = this.plugin.ea.getCM(computed.getPropertyValue("--background-primary"));
        if (color) {
          color.alphaTo(0.9);
          variables["--background-primary"] = color.stringHEX();
        }
        return Object.entries(variables)
          .map(([key, value]) => `${key}: ${value} !important;`)
          .join(" ");
      };
      const light = readTheme("theme-light");
      const dark = readTheme("theme-dark");
      if (light && dark) {
        this.styles = { light, dark };
        getAllWindowDocuments(this.plugin.app).forEach((doc) => this.copyPropertiesToTheme(doc));
      }
    } finally {
      window.clearTimeout(timeout);
      controller.abort();
      iframe.remove();
      if (this.harvestController === controller) {
        this.harvestController = null;
      }
    }
  }

  private copyPropertiesToTheme(doc: Document) {
    if (!this.styles) return;
    const ensureStyle = (id: string) => {
      const existing = doc.head.querySelector<HTMLStyleElement>(`style[id="${id}"]`);
      if (existing) return existing;
      const style = deliberateCreateElement(doc, "style");
      style.id = id;
      doc.head.appendChild(style);
      return style;
    };
    const tags = this.stylesMap.get(doc) ?? {
      light: ensureStyle("excalidraw-embedded-light"),
      dark: ensureStyle("excalidraw-embedded-dark"),
    };
    this.stylesMap.set(doc, tags);
    for (const theme of ["light", "dark"] as const) {
      setStyleText(tags[theme], `.${EXCALIDRAW_CONTAINER_CLASS} .theme-${theme} {\n${this.styles[theme]}\n}`);
    }
  }

  public destroy() {
    this.harvestController?.abort();
    for (const { light, dark } of this.stylesMap.values()) {
      light.remove();
      dark.remove();
    }
    this.stylesMap.clear();
    this.styles = null;
    this.plugin = null;
  }
}
