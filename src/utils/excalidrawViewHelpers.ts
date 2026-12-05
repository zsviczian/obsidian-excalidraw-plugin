import type {
  ExcalidrawImageElement,
} from "@zsviczian/excalidraw/types/element/src/types";
import { getEA } from "src/core";
import { t } from "src/lang/helpers";
import type ExcalidrawView from "src/view/ExcalidrawView";
import { errorlog } from "./utils";

export {
  cloneElement,
  getBoundTextElementId,
  repositionElementsToCursor,
} from "./excalidrawElementUtils";

export const insertLaTeXToView = (
  view: ExcalidrawView,
  center: boolean = false,
) => {
  const app = view.plugin.app;
  const ea = getEA(view);
  const api = view.excalidrawAPI;
  const file = view.file;
  const current = () => view.excalidrawAPI === api && view.file === file && !view.isClosingOrMigrating();

  void import("src/shared/Dialogs/Prompt").then(({ LaTexPrompt }) => {
    LaTexPrompt.Prompt(
      view.plugin,
      app,
      t("ENTER_LATEX"),
      view.plugin.settings.latexBoilerplate,
    ).then(
      async (formula: string) => {
        try {
          if (!formula || !current()) return;
          ea.setStyle({ strokeColor: api.getAppState().currentItemStrokeColor });
          const lastLatexEl = ea
            .getViewElements()
            .filter(
              (el) =>
                el.type === "image" && view.excalidrawData.hasEquation(el.fileId),
            )
            .reduce(
              (maxel, curr) =>
                !maxel || curr.updated > maxel.updated ? curr : maxel,
              undefined,
            ) as ExcalidrawImageElement;

          let scaleX = 1;
          let scaleY = 1;

          if (lastLatexEl) {
            const equation = view.excalidrawData.getEquation(lastLatexEl.fileId);
            const dataurl = await ea.tex2dataURL(equation.latex);
            if (dataurl && dataurl.size.width > 0 && dataurl.size.height > 0) {
              scaleX = lastLatexEl.width / dataurl.size.width;
              scaleY = lastLatexEl.height / dataurl.size.height;
            }
          }

          const id = await ea.addLaTex(0, 0, formula, scaleX, scaleY);
          if (!id || !current()) return;
          if (center) {
            const el = ea.getElement(id);
            if (el) {
              const { width, height } = el;
              const { x, y } = ea.getViewCenterPosition();
              el.x = x - width / 2;
              el.y = y - height / 2;
            }
          }
          await ea.addElementsToView(!center, false, true);
          if (current()) ea.selectElementsInView([id]);
        } finally {
          ea.destroy();
        }
      },
      (e: unknown) => {
        ea.destroy();
        // Promise rejection handler (e.g. user cancelled prompt or Extras plugin is missing)
        if (e && e instanceof Error) {
          errorlog({ message: "LaTeX Insertion aborted", error: e });
        }
      },
    );
  });
};

export const search = async (view: ExcalidrawView) => {
  const ea = view.plugin.ea;
  ea.reset();
  ea.setView(view);
  const elements = ea
    .getViewElements()
    .filter(
      (el) =>
        el.type === "text" ||
        el.type === "frame" ||
        el.link ||
        el.type === "image",
    );
  if (elements.length === 0) {
    return;
  }
  const { ScriptEngine } = await import("src/shared/Scripts");
  let text = await ScriptEngine.inputPrompt(
    view,
    view.plugin,
    view.plugin.app,
    "Search for",
    "use quotation marks for exact match",
    "",
  );
  if (!text) {
    return;
  }
  const res = text.matchAll(/"(.*?)"/g);
  let query: string[] = [];
  let parts;
  while (!(parts = res.next()).done) {
    query.push(parts.value[1]);
  }
  text = text.replaceAll(/"(.*?)"/g, "");
  query = query.concat(text.split(" ").filter((s: string) => s.length !== 0));

  ea.targetView.selectElementsMatchingQuery(elements, query);
};
