import assert from "node:assert/strict";
import { after, test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { sourceHarness } from "./sourceHarness.mjs";

const conversions = [];
const icons = {
  ICONS: { cog: React.createElement("svg", { id: "fallback" }) },
  saveIcon() {},
  penIcon() {},
  stringToSVG(source) {
    conversions.push(source);
    return React.createElement("svg", { id: source });
  },
};
const constants = { DEVICE: { isDesktop: true }, SCRIPT_INSTALL_FOLDER: "Downloaded", CaptureUpdateAction: {} };
const harness = sourceHarness({
  obsidian: { Notice: class {}, TFile: class {} },
  "../../../constants/actionIcons": icons,
  "../../../constants/constants": constants,
  "../../../utils/excalidrawViewHelpers": { insertLaTeXToView() {}, search() {} },
  "../../../shared/TextMode": { TextMode: {} },
  "../../../lang/helpers": { t: key => key },
  "../../../shared/Dialogs/ReleaseNotes": { ReleaseNotes: class {} },
  "src/shared/Dialogs/ScriptInstallPrompt": { ScriptInstallPrompt: class {} },
  "src/utils/modifierkeyHelper": { isWinALTorMacOPT() {}, isWinCTRLorMacCMD() {}, isSHIFT() {} },
  "src/shared/Dialogs/InsertPDFModal": { InsertPDFModal: class {} },
  "src/shared/Dialogs/ExportDialog": { ExportDialog: class {} },
  "src/utils/excalidrawViewUtils": { openExternalLink() {} },
  "src/shared/Dialogs/UniversalInsertFileModal": { UniversalInsertFileModal: class {} },
  "src/utils/obsidianUtils": { getExcalidrawViews() {} },
  "src/shared/Dialogs/UIModeSettings": { UIModeSettings: class {} },
  "src/constants/safeUrls": { getYouTubeUrl() {} },
  "src/constants/constants": constants,
  "src/shared/Dialogs/PenSettingsModal": { PenSettingsModal: class {} },
  "src/utils/pens": { PENS: {} },
  "src/lang/helpers": { t: key => key },
  "src/utils/excalidrawAutomateUtils": { getAppStateStrokeWidthEntry() {}, getFreedrawStrokeWidthByKey() {} },
});
after(() => harness.close());
const { ToolsPanel } = await harness.importModule("src/view/components/menu/ToolsPanel.tsx");
const { ObsidianMenu } = await harness.importModule("src/view/components/menu/ObsidianMenu.tsx");

function setup(scriptIconMap) {
  const plugin = { _loaded: true, settings: { scriptFolderPath: "Scripts" }, scriptEngine: { scriptIconMap } };
  const view = { plugin, packages: { react: React } };
  const panel = new ToolsPanel({ view: new WeakRef(view), visible: true });
  const menu = new ObsidianMenu(plugin, { current: panel }, view);
  return {
    tools() {
      panel.state.scriptIconMap = plugin.scriptEngine.scriptIconMap;
      return renderToStaticMarkup(panel.render());
    },
    pinned: (...pinnedScripts) => renderToStaticMarkup(menu.renderPinnedScriptButtons(false, { pinnedScripts })),
  };
}

test("Tools panel preserves script group and path order and separates user and downloaded buttons", () => {
  const scripts = {
    "Scripts/Root.md": { group: "", name: "Root" },
    "Scripts/Group/Z.md": { group: "Group", name: "Z" },
    "Scripts/Downloaded/Group/B.md": { group: "Group", name: "B" },
    "Scripts/Group/A.md": { group: "Group", name: "A" },
    "Scripts/Downloaded/Root.md": { group: "Downloaded", name: "Get" },
  };
  let scans = 0;
  const { tools } = setup(new Proxy(scripts, {
    ownKeys(target) {
      scans++;
      return Reflect.ownKeys(target);
    },
  }));
  const fieldsets = [...tools().matchAll(/<legend>([^<]+)<\/legend>(.*?)<\/fieldset>/gs)];
  const groups = fieldsets.slice(3).map(([, heading, body]) =>
    [heading, ...Array.from(body.matchAll(/title="([^"]+)"/g), match => match[1])]);
  assert.deepEqual({ scans, groups }, {
    scans: 1,
    groups: [["User/Group", "A", "Z"], ["User", "Root"], ["Group", "B"], ["Downloaded", "Get"]],
  });
});

test("Tools panel and pinned buttons convert each SVG once and refresh replaced or removed icons", () => {
  const key = "Scripts/Tool.md";
  const scripts = { [key]: { group: "", name: "Tool", svgString: "first" } };
  const { tools, pinned } = setup(scripts);
  assert.match(tools(), /id="first"/);
  assert.match(pinned(key), /id="first"/);
  assert.match(tools(), /id="first"/);
  scripts[key] = { ...scripts[key], svgString: "replaced" };
  assert.match(pinned(key), /id="replaced"/);
  assert.match(tools(), /id="replaced"/);
  scripts[key] = { ...scripts[key], svgString: null };
  assert.match(tools(), /id="fallback"/);
  assert.match(pinned(key), /id="fallback"/);
  delete scripts[key];
  assert.doesNotMatch(tools(), /title="Tool"/);
  assert.match(pinned(key), /id="fallback"/);
  assert.deepEqual(conversions, ["first", "replaced"]);
});
