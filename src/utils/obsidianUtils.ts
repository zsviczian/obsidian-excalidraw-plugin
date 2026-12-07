import {
  App,
  Editor,
  FrontMatterCache,
  MarkdownView,
  OpenViewState,
  parseFrontMatterEntry,
  parseYaml,
  stringifyYaml,
  TextFileView,
  TFile,
  View,
  ViewState,
  Workspace,
  WorkspaceLeaf,
  WorkspaceSplit,
} from "obsidian";
import ExcalidrawPlugin from "../core/main";
import { linkClickModifierType, ModifierKeys } from "./modifierkeyHelper";
import {
  DEVICE,
  EXCALIDRAW_PLUGIN,
  FRONTMATTER_KEYS,
  VIEW_TYPE_EXCALIDRAW,
} from "src/constants/constants";
import type ExcalidrawView from "src/view/ExcalidrawView";
import { setStyle } from "./styleUtils";
import { isInstanceOfHTMLBodyElement } from "./typechecks";

declare const mainDocument: Document;

export const getParentOfClass = (
  element: Element,
  cssClass: string,
): HTMLElement | null => {
  let parent = element.parentElement;
  while (
    parent &&
    !parent.classList.contains(cssClass) &&
    !isInstanceOfHTMLBodyElement(parent)
  ) {
    parent = parent.parentElement;
  }
  return parent?.classList?.contains(cssClass) ? parent : null;
};

export function getExcalidrawViews(
  app: App,
  initializedOnly: boolean = false,
): ExcalidrawView[] {
  const leaves = app.workspace
    .getLeavesOfType(VIEW_TYPE_EXCALIDRAW)
    .filter((l) => l.view.getViewType?.() === VIEW_TYPE_EXCALIDRAW);
  return leaves
    .map((l) => l.view as ExcalidrawView)
    .filter(
      (view) =>
        !initializedOnly || Boolean(view?._loaded && view.excalidrawAPI),
    );
}

export function getExcalidraAndMarkdowViewsForFile(
  app: App,
  file: TFile,
): TextFileView[] {
  const leaves = [
    ...app.workspace
      .getLeavesOfType(VIEW_TYPE_EXCALIDRAW)
      .filter((l) => l.view.getViewType?.() === VIEW_TYPE_EXCALIDRAW),
    ...app.workspace
      .getLeavesOfType("markdown")
      .filter((l) => l.view instanceof MarkdownView),
  ];
  return leaves
    .map((l) => l.view as TextFileView)
    .filter((v) => v.file === file);
}

export const getLeaf = (
  plugin: ExcalidrawPlugin,
  origo: WorkspaceLeaf,
  ev: ModifierKeys,
) => {
  const newTab = (): WorkspaceLeaf => {
    if (!plugin.settings.openInMainWorkspace) {
      return plugin.app.workspace.getLeaf("tab");
    }
    const leafLoc = getLeafLoc(origo)[0];
    if (leafLoc === "main") {
      return plugin.app.workspace.getLeaf("tab");
    }
    return getNewOrAdjacentLeaf(plugin, origo);
  };
  const newTabGroup = (): WorkspaceLeaf => getNewOrAdjacentLeaf(plugin, origo);
  const newWindow = (): WorkspaceLeaf => plugin.app.workspace.openPopoutLeaf();

  switch (linkClickModifierType(ev)) {
    case "active-pane":
      return origo;
    case "new-tab":
      return newTab();
    case "new-pane":
      return newTabGroup();
    case "popout-window":
      return newWindow();
    default:
      return newTab();
  }
};

const getLeafLoc = (
  leaf: WorkspaceLeaf,
): ["main" | "popout" | "left" | "right" | "hover", string[]] => {
  const leafId = leaf.id;
  const layout = EXCALIDRAW_PLUGIN.app.workspace.getLayout();

  type WorkspaceLayoutNode = {
    type: string;
    id?: string;
    children?: WorkspaceLayoutNode[];
  };

  const getLeaves = (node: WorkspaceLayoutNode): string[] =>
    (node.children ?? []).flatMap((child) =>
      child.type === "leaf" ? (child.id ? [child.id] : []) : getLeaves(child),
    );

  const mainLeavesIds = getLeaves(layout.main as WorkspaceLayoutNode);

  return [
    layout.main && mainLeavesIds.contains(leafId)
      ? "main"
      : layout.floating &&
          getLeaves(layout.floating as WorkspaceLayoutNode).contains(leafId)
        ? "popout"
        : layout.left &&
            getLeaves(layout.left as WorkspaceLayoutNode).contains(leafId)
          ? "left"
          : layout.right &&
              getLeaves(layout.right as WorkspaceLayoutNode).contains(leafId)
            ? "right"
            : "hover",
    mainLeavesIds,
  ];
};

/*
| Setting                 |                                       Originating Leaf                                                       |
|                         | Main Workspace                   | Hover Editor                           | Popout Window                    |
| ----------------------- | -------------------------------- | -------------------------------------- | -------------------------------- |
| InMain  && InAdjacent   | 1.1 Reuse Leaf in Main Workspace | 1.1 Reuse Leaf in Main Workspace       | 1.1 Reuse Leaf in Main Workspace |
| InMain  && !InAdjacent  | 1.2 New Leaf in Main Workspace   | 1.2 New Leaf in Main Workspace         | 1.2 New Leaf in Main Workspace   |
| !InMain && InAdjacent   | 1.1 Reuse Leaf in Main Workspace | 3   Reuse Leaf in Current Hover Editor | 4   Reuse Leaf in Current Popout |
| !InMain && !InAdjacent  | 1.2 New Leaf in Main Workspace   | 2   New Leaf in Current Hover Editor   | 2   New Leaf in Current Popout   |
*/
export const getNewOrAdjacentLeaf = (
  plugin: ExcalidrawPlugin,
  leaf: WorkspaceLeaf,
): WorkspaceLeaf | null => {
  const [leafLoc, mainLeavesIds] = getLeafLoc(leaf);

  const getMostRecentOrAvailableLeafInMainWorkspace = (
    inDifferentTabGroup?: boolean,
  ): WorkspaceLeaf => {
    let mainLeaf = plugin.app.workspace.getMostRecentLeaf();
    if (
      mainLeaf &&
      mainLeaf !== leaf &&
      mainLeaf.view?.containerEl.ownerDocument === mainDocument
    ) {
      //Found a leaf in the main workspace that is not the originating leaf
      return mainLeaf;
    }
    //Iterate all leaves in the main workspace and find the first one that is not the originating leaf
    mainLeaf = null;
    mainLeavesIds.forEach((id: string) => {
      const l = plugin.app.workspace.getLeafById(id);
      if (
        mainLeaf ||
        !l.view?.navigation ||
        leaf === l ||
        (inDifferentTabGroup && l?.parent === leaf?.parent)
      ) {
        return;
      }
      mainLeaf = l;
    });
    return mainLeaf;
  };

  //1 - In Main Workspace
  if (
    plugin.settings.openInMainWorkspace ||
    ["main", "left", "right"].contains(leafLoc)
  ) {
    //1.1 - Create new leaf in main workspace
    if (!plugin.settings.openInAdjacentPane) {
      if (leafLoc === "main") {
        return plugin.app.workspace.createLeafBySplit(leaf);
      }
      const ml = getMostRecentOrAvailableLeafInMainWorkspace();
      return ml
        ? ml.view.getViewType() === "empty"
          ? ml
          : plugin.app.workspace.createLeafBySplit(ml)
        : plugin.app.workspace.getLeaf(true);
    }

    //1.2 - Reuse leaf if it is adjacent
    const ml = getMostRecentOrAvailableLeafInMainWorkspace(true);
    return ml ?? plugin.app.workspace.createLeafBySplit(leaf); //app.workspace.getLeaf(true);
  }

  //2
  if (!plugin.settings.openInAdjacentPane) {
    return plugin.app.workspace.createLeafBySplit(leaf);
  }

  //3
  if (leafLoc === "hover") {
    const leaves = new Set<WorkspaceLeaf>();
    plugin.app.workspace.iterateAllLeaves((l) => {
      if (
        l !== leaf &&
        leaf.containerEl.parentElement === l.containerEl.parentElement
      ) {
        leaves.add(l);
      }
    });
    if (leaves.size === 0) {
      return plugin.app.workspace.createLeafBySplit(leaf);
    }
    return Array.from(leaves)[0];
  }

  //4
  if (leafLoc === "popout") {
    const popoutLeaves = new Set<WorkspaceLeaf>();
    plugin.app.workspace.iterateAllLeaves((l) => {
      if (
        l !== leaf &&
        l.view.navigation &&
        l.view.containerEl.ownerDocument === leaf.view.containerEl.ownerDocument
      ) {
        popoutLeaves.add(l);
      }
    });
    if (popoutLeaves.size === 0) {
      return plugin.app.workspace.createLeafBySplit(leaf);
    }
    return Array.from(popoutLeaves)[0];
  }

  return plugin.app.workspace.createLeafBySplit(leaf);
};

export const isObsidianThemeDark = () =>
  mainDocument.body.classList.contains("theme-dark");

export type ConstructableWorkspaceSplit = new (
  ws: Workspace,
  dir: "horizontal" | "vertical",
) => WorkspaceSplit;

export const getContainerForDocument = (doc: Document) => {
  if (doc !== mainDocument && EXCALIDRAW_PLUGIN.app.workspace.floatingSplit) {
    for (const container of EXCALIDRAW_PLUGIN.app.workspace.floatingSplit
      .children) {
      if (container.doc === doc) {
        return container;
      }
    }
  }
  return EXCALIDRAW_PLUGIN.app.workspace.rootSplit;
};

//needed for backward compatibility
export const legacyCleanBlockRef = (blockRef: string) => {
  if (!blockRef) {
    return blockRef;
  }
  return blockRef
    .replace(/[!"#$%&()*+,.:;<=>?@^`{|}~/[\]\\]/g, "")
    .replace(/\s+/g, " ")
    .trim();
};

export const getAllWindowDocuments = (app: App): Document[] => {
  const documents = new Set<Document>();
  documents.add(mainDocument);
  app.workspace.iterateAllLeaves((l) => {
    if (l.view.containerEl.ownerDocument !== mainDocument) {
      documents.add(l.view.containerEl.ownerDocument);
    }
  });
  return Array.from(documents);
};

export const obsidianPDFQuoteWithRef = (
  text: string,
): { quote: string; link: string } => {
  const reg = /^> (.*)\n\n\[\[([^|\]]*)\|[^\]]*]]$/gm;
  const match = reg.exec(text);
  if (match) {
    return { quote: match[1], link: match[2] };
  }
  return null;
};

export const extractSVGPNGFileName = (text: string) => {
  const regex =
    /\[\[([^\]|#^]+\.(?:svg|png))(?:[^\]]+)?\]\]|\[[^\]]+\]\(([^)]+\.(?:svg|png))\)/;
  const match = text.match(regex);
  return match ? match[1] || match[2] : null;
};

export const getFileCSSClasses = (file: TFile): string[] => {
  if (file) {
    const plugin = window?.ExcalidrawAutomate?.plugin;
    if (!plugin) {
      return [];
    }
    const fileCache = plugin.app.metadataCache.getFileCache(file);
    if (!fileCache?.frontmatter) {
      return [];
    }
    const x = parseFrontMatterEntry(fileCache.frontmatter, "cssclasses") as
      | string
      | string[];
    if (Array.isArray(x)) {
      return x;
    }
    if (typeof x === "string") {
      return Array.from(new Set(x.split(/[, ]+/).filter(Boolean)));
    }
    return [];
  }
  return [];
};

export const getActivePDFPageNumberFromPDFView = (view: View): number =>
  view?.viewer?.child?.pdfViewer?.page;

export const openLeaf = ({
  plugin,
  fnGetLeaf,
  file,
  openState,
}: {
  plugin: ExcalidrawPlugin;
  fnGetLeaf: () => WorkspaceLeaf;
  file: TFile;
  openState?: OpenViewState;
}): {
  leaf: WorkspaceLeaf;
  promise: Promise<void>;
} => {
  let leaf: WorkspaceLeaf = null;
  if (plugin.settings.focusOnFileTab) {
    plugin.app.workspace.iterateAllLeaves((l) => {
      if (leaf) {
        return;
      }
      if (l?.view?.file === file) {
        plugin.app.workspace.setActiveLeaf(l, { focus: true });
        leaf = l;
      }
    });
    if (leaf) {
      if (openState) {
        const promise = leaf.openFile(file, openState);
        return { leaf, promise };
      }
      return { leaf, promise: Promise.resolve() };
    }
  }
  leaf = fnGetLeaf();
  const promise = leaf.openFile(file, openState);
  return { leaf, promise };
};

/**
 * Merges an Excalidraw Markdown template into a target Markdown document.
 *
 * Existing target frontmatter values take precedence. Arrays present in both
 * documents are merged in target-first order, while template-only keys are
 * appended using Obsidian's YAML parser and serializer.
 *
 * @param template - Template Markdown containing frontmatter and optional body.
 * @param target - Target Markdown whose existing frontmatter is preserved.
 * @returns The merged Markdown document.
 */
export function mergeMarkdownFiles(template: string, target: string): string {
  // Template frontmatter
  const templateFrontmatterEnd = template.indexOf("---", 4);
  const templateFrontmatterRaw = template
    .substring(4, templateFrontmatterEnd)
    .trim();
  const templateContent = template.substring(templateFrontmatterEnd + 3);
  const templateFrontmatterObj = (parseYaml(templateFrontmatterRaw) ||
    {}) as FrontMatterCache;

  const hasTargetFM =
    target.startsWith("---\n") && target.indexOf("---\n", 4) > 0;
  if (hasTargetFM) {
    const targetFrontmatterEnd = target.indexOf("---\n", 4);
    let targetFrontmatterRaw = target
      .substring(4, targetFrontmatterEnd)
      .replace(/\s+$/, ""); // keep as-is
    const targetContent = target.substring(targetFrontmatterEnd + 3);

    const targetFrontmatterObj: FrontMatterCache = (parseYaml(
      targetFrontmatterRaw,
    ) || {}) as FrontMatterCache;

    // 1. Merge array keys present in both (target has precedence for ordering)
    const mergeArrayKeys = Object.keys(templateFrontmatterObj).filter(
      (k) =>
        Array.isArray(templateFrontmatterObj[k]) &&
        Array.isArray(targetFrontmatterObj[k]),
    );

    if (mergeArrayKeys.length) {
      for (const k of mergeArrayKeys) {
        const tArr = targetFrontmatterObj[k] as unknown[];
        const tplArr = templateFrontmatterObj[k] as unknown[];
        const merged = [...tArr, ...tplArr.filter((v) => !tArr.includes(v))];
        // Produce YAML for just this key
        const mergedYaml = stringifyYaml({ [k]: merged }).trimEnd();
        targetFrontmatterRaw =
          replaceYamlKeyBlock(targetFrontmatterRaw, k, mergedYaml) ??
          targetFrontmatterRaw;
      }
    }

    // 2. Append only missing keys (not present in target)
    const newKeys: Record<string, unknown> = {};
    for (const k of Object.keys(templateFrontmatterObj)) {
      if (!(k in targetFrontmatterObj)) {
        newKeys[k] = templateFrontmatterObj[k];
      }
    }

    const appended = Object.keys(newKeys).length
      ? `${targetFrontmatterRaw}\n${stringifyYaml(newKeys).trimEnd()}`
      : targetFrontmatterRaw;

    return `---\n${appended}\n---\n${targetContent}\n\n${templateContent.trim()}\n`;
  }
  // No frontmatter in target: use template FM + target content + template content
  const targetContent = target.trim();
  const templateFMYaml = stringifyYaml(templateFrontmatterObj).trimEnd();
  return `---\n${templateFMYaml}\n---\n${targetContent}\n\n${templateContent.trim()}\n`;
}

// Helper: replace a top-level YAML key block (line-based, avoids partial matches causing duplicates)
function replaceYamlKeyBlock(
  src: string,
  key: string,
  newBlock: string,
): string | null {
  const lines = src.split(/\r?\n/);
  let start = -1;
  for (let i = 0; i < lines.length; i++) {
    if (new RegExp(`^${escapeRegex(key)}\\s*:`).test(lines[i])) {
      start = i;
      break;
    }
  }
  if (start === -1) {
    return null;
  }

  let end = start + 1;
  while (end < lines.length) {
    const line = lines[end];
    if (line.trim() === "") {
      // blank line ends block (retain blank after replacement)
      break;
    }
    if (/^[^\s].*?:/.test(line)) {
      // next top-level key
      break;
    }
    if (!/^\s/.test(line)) {
      // safety: non-indented (shouldn't happen)
      break;
    }
    end++;
  }

  const before = lines.slice(0, start);
  const after = lines.slice(end);
  const replaced = [...before, newBlock, ...after].join("\n");

  return replaced;
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const editorInsertText = (editor: Editor, text: string) => {
  const cursor = editor.getCursor();
  const line = editor.getLine(cursor.line);
  const updatedLine = line.slice(0, cursor.ch) + text + line.slice(cursor.ch);
  editor.setLine(cursor.line, updatedLine);
};

export const foldExcalidrawSection = (view: MarkdownView) => {
  if (!view || !(view instanceof MarkdownView)) {
    return;
  }

  const foldStart = {
    ed: -1, // # Excalidraw Data
    te: -1, // ## Text Elements
    el: -1, // ## Element Links
    ef: -1, // ## Embedded Files
    d: -1, // ## Drawing
  };

  const existingFolds = view.currentMode.getFoldInfo()?.folds ?? [];
  const lineCount = view.editor.lineCount();

  for (let i = 0; i < lineCount; i++) {
    const line = view.editor.getLine(i);
    switch (line) {
      case "# Excalidraw Data":
        foldStart.ed = i;
        break;
      case "## Text Elements":
        foldStart.te = i;
        break;
      case "## Element Links":
        foldStart.el = i;
        break;
      case "## Embedded Files":
        foldStart.ef = i;
        break;
      case "## Drawing":
        foldStart.d = i;
        break;
    }
    if (line === "## Drawing") {
      break;
    }
  }

  if (foldStart.ed > -1 && foldStart.d > -1) {
    const foldPositions = [
      ...existingFolds,
      ...(foldStart.te > -1
        ? [
            {
              from: foldStart.te,
              to:
                (foldStart.el > -1
                  ? foldStart.el
                  : foldStart.ef > -1
                    ? foldStart.ef
                    : foldStart.d) - 1,
            },
          ]
        : []),
      ...(foldStart.el > -1
        ? [
            {
              from: foldStart.el,
              to: (foldStart.ef > -1 ? foldStart.ef : foldStart.d) - 1,
            },
          ]
        : []),
      ...(foldStart.ef > -1
        ? [{ from: foldStart.ef, to: foldStart.d - 1 }]
        : []),
      { from: foldStart.d, to: lineCount - 1 },
      { from: foldStart.ed, to: lineCount - 1 },
    ];

    // CodeMirror applies the fold ranges in the order supplied by Obsidian.
    foldPositions.sort((a, b) => a.from - b.from);
    view.currentMode.applyFoldInfo({ folds: foldPositions, lines: lineCount });
  }
};

export interface ViewTransitionOptions {
  active?: boolean;
  focus?: boolean;
}

/** Replace a leaf with an Excalidraw view while honoring explicit activation and focus policy. */
export async function setExcalidrawView(
  leaf: WorkspaceLeaf,
  options?: ViewTransitionOptions,
) {
  await leaf.setViewState(
    {
      type: VIEW_TYPE_EXCALIDRAW,
      state: leaf.view.getState(),
      popstate: true,
      ...(options?.active === undefined ? {} : { active: options.active }),
    } as ViewState,
    options?.focus === undefined
      ? undefined
      : { focus: options.focus },
  );
}

export async function closeLeafView(leaf: WorkspaceLeaf) {
  await leaf.setViewState({
    type: "empty",
    state: {},
  });
}

//In Obsidian 1.8.x the active excalidraw leaf is obscured by an empty leaf without a parent
//In some ways similar to patchMobileView() - though does something completely different, but both mobile leaf related
export function isUnwantedLeaf(leaf: WorkspaceLeaf): boolean {
  return (
    !DEVICE.isDesktop &&
    leaf.view?.getViewType() === "empty" &&
    leaf.parent &&
    !leaf.parent.parent &&
    leaf.parent.type === "split" &&
    leaf.parent.children.length === 1
  );
}

/**
 * Gets the height of an audio element in Obsidian's CSS environment
 * @returns The height of the audio element in pixels
 */
export function getAudioElementHeight(): number {
  // Create a wrapper to avoid affecting page layout
  // Add to document to allow CSS to be applied
  const wrapper = mainDocument.body.createDiv();
  setStyle(wrapper, {
    position: "absolute",
    left: "-9999px",
    visibility: "hidden",
    pointerEvents: "none",
  });

  // Create a temporary audio element with controls
  const audioElement = wrapper.createEl("audio");
  audioElement.controls = true;
  audioElement.src =
    "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA"; // Minimal valid audio

  // Get height
  let height = 0;
  try {
    // Force layout calculation
    height = mainDocument.body.offsetHeight;

    // Get height from bounding rect
    const rect = audioElement.getBoundingClientRect();
    height = rect.height;

    // Fallback to computed style if bounding rect returns 0
    if (height === 0) {
      const computedStyle = window.getComputedStyle(audioElement);
      height = parseFloat(computedStyle.height) || 0;

      // If still 0, try measuring the wrapper
      if (height === 0) {
        height = wrapper.getBoundingClientRect().height;
      }
    }
  } finally {
    // Clean up
    mainDocument.body.removeChild(wrapper);
  }

  return Math.round(height);
}

export function stripYamlFrontmatter(text: string): string {
  if (!text) {
    return text;
  }
  return text.replace(/^---\s*\r?\n[\s\S]*?\r?\n---\s*\r?\n?/, "");
}

export function strictArrayBuffer(
  buffer: ArrayBuffer | SharedArrayBuffer,
): ArrayBuffer {
  // Check if SharedArrayBuffer is defined in the current environment
  if (
    typeof SharedArrayBuffer !== "undefined" &&
    buffer instanceof SharedArrayBuffer
  ) {
    const strictBuffer = new ArrayBuffer(buffer.byteLength);
    new Uint8Array(strictBuffer).set(new Uint8Array(buffer));
    return strictBuffer;
  }
  return buffer as ArrayBuffer;
}

// 1. Map your custom 'type' strings to actual TypeScript types
type FrontmatterTypeMap = {
  text: string;
  multitext: string[];
  checkbox: boolean;
  number: number;
};

// 2. Automatically infer the shape of your valid frontmatter keys from the object
type FrontmatterValueType<T extends keyof typeof FRONTMATTER_KEYS> =
  FrontmatterTypeMap[(typeof FRONTMATTER_KEYS)[T]["type"]];

// 3. Construct a fully typed Record where keys are the true names (e.g., "excalidraw-open-md")
export type ValidFrontmatter = {
  [K in keyof typeof FRONTMATTER_KEYS as (typeof FRONTMATTER_KEYS)[K]["name"]]?: FrontmatterValueType<K>;
};

// 4. Create a reusable type guard function
export function getSafeFrontmatter(frontmatter: unknown): ValidFrontmatter {
  if (typeof frontmatter !== "object" || frontmatter === null) {
    return {};
  }

  // Cast safely inside the boundary helper function
  return frontmatter;
}
