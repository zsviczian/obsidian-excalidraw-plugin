# Obsidian 1.16 native mobile chrome in Excalidraw fullscreen

**Implementation handoff — Zsolt's Codex Agent, 2026-12-24.** This is a temporary plan-only file, not a runtime fix. Implement on this branch, remove the file before final merge, and record actual results in the draft PR.

## Problem and expected behavior

Obsidian 1.16 introduced native mobile navigation and header controls. On a physical phone with Native interface enabled, the maintainer's first screenshot shows separate native navigation and floating + button islands and native header controls; the second screenshot shows the previous HTML navigation bar reproduced by desktop mobile emulation. Native controls remain visible over Excalidraw when entering fullscreen, because existing CSS only hides WebView DOM elements.

With the native interface enabled, entering Excalidraw fullscreen must hide overlapping native navigation and header controls, including the floating + button. Leaving fullscreen restores normal host-controlled visibility. With the native interface disabled, on older supported Obsidian Mobile versions, and in desktop mobile emulation, the existing HTML toolbar hiding/restoration must continue to work. Desktop/popout fullscreen remains unchanged. The drawing stays interactive and its own exit/recovery controls remain accessible.

**Public scripting contract:** this must be implemented behind `ExcalidrawView.gotoFullscreen()` and `ExcalidrawView.exitFullscreen()`, preserving their synchronous signatures and `isFullscreen()`. Scripts including Slideshow, Palm Guard, and other callers must benefit automatically; do not fix only the menu/command or modify individual scripts. No change to Excalidraw fork, Extras, EA script repositories, drawing data, browser/OS fullscreen, settings, or minimum supported app version is expected.

## Baseline and code anchors

Base: [fd7767e](https://github.com/zsviczian/obsidian-excalidraw-plugin/commit/fd7767e150d66d7a8916cde86e0abdcd73d82ed9). Re-read AGENTS.md, CONTRIBUTING.md, CODING_STANDARDS.md and testing guides on the implementation branch.

- [ExcalidrawView.ts:1693–1706](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/fd7767e150d66d7a8916cde86e0abdcd73d82ed9/src/view/ExcalidrawView.ts#L1693-L1706) delegates public gotoFullscreen/isFullscreen/exitFullscreen to the view-scoped manager. Retain the delegation. [ownerDocument getter](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/fd7767e150d66d7a8916cde86e0abdcd73d82ed9/src/view/ExcalidrawView.ts#L781-L785) returns mainDocument on mobile and the container document on desktop.
- [ViewFullscreenManager.ts](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/fd7767e150d66d7a8916cde86e0abdcd73d82ed9/src/view/managers/ViewFullscreenManager.ts) is the implementation owner. It maintains one active manager per document (WeakMap), captures the entry document, preserves the ancestor path, hides sibling panes and elements matching .workspace-ribbon, .mobile-navbar, .status-bar, .titlebar using owned classes, and restores only classes it added. It updates ToolsPanel fullscreen state and clears the existing leaf-change timeout. Preserve these semantics.
- [ExcalidrawView.onClose()](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/fd7767e150d66d7a8916cde86e0abdcd73d82ed9/src/view/ExcalidrawView.ts#L2499-L2525) invokes exitFullscreen before force save but after already-closed/no-file guards. Audit cleanup including guards, file switching/unload, plugin disable and window migration. Any needed change must be narrow, idempotent and preserve save/unmount ordering.
- [ObsidianMenu.tsx](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/fd7767e150d66d7a8916cde86e0abdcd73d82ed9/src/view/components/menu/ObsidianMenu.tsx), [Palm Guard](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/fd7767e150d66d7a8916cde86e0abdcd73d82ed9/ea-scripts/Palm%20Guard.md), [screenshot.ts](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/fd7767e150d66d7a8916cde86e0abdcd73d82ed9/src/utils/screenshot.ts) and Escape handling consume the existing lifecycle; no caller-specific native hiding.
- Companion [K-Plex draft PR #362](https://github.com/zsviczian/kplex/pull/362) addresses the same host behavior independently; K-Plex already has a body-child fullscreen overlay, whereas Excalidraw preserves the nested workspace path and needs a dedicated marker. Related broader Obsidian 1.16 integration plan [#3100](https://github.com/zsviczian/obsidian-excalidraw-plugin/pull/3100) is independent, not a prerequisite. No cross-plugin runtime dependency or compatibility shim.

## Host findings and evidence

[Official native interface documentation](https://docs.obsidian.md/themes/native-interface) and [Obsidian 1.16 mobile public release notes (2026-12-22)](https://obsidian.md/changelog/2026-12-22-mobile-v1.16.2/) confirm that supported iPhone and Android 12+ phone layouts render native chrome outside the WebView, enabled by default and switchable under Settings → Interface → Native interface. Android tablet/foldable layout may disable native chrome. The main body class `has-native-chrome` is the documented capability signal. Separate native sidebar WebViews (`is-sidebar-web-view`), native sheets (`is-native-sheet`) and iOS vertical native bar layouts (`has-native-bar`) exist; distinguish the actual chrome-owning body from unrelated documents.

The maintainer supplied static analysis of Obsidian 1.16.2 app.js. The following internal contract is a promising candidate, not a documented public API or evidence of physical-device success:

1. Core Slides presentation and image lightbox create a direct child of the main body with `data-covers-native-chrome="true"`. Native overlay discovery scans direct body children, skips closing/native-alert elements and treats any nonempty dataset.coversNativeChrome string as truthy. A nested drawing/view or a value of "false" does not accomplish the required removal.
2. Android uses overlay presence to hide native toolbar groups: `hidden: hasOverlays || navbarButtonGroup.hidden || !navbarElement.isConnected`. Both navigation islands, including the floating + button, should hide. Overlapping header groups may also hide; native text selection may end.
3. iOS determines intersections with native button groups using overlay layout geometry (offsetLeft/Top/Width/Height and offsetParent). A fixed full-viewport marker with meaningful dimensions is essential, not a zero-size/display:none element.
4. The host observes body class changes and direct child-list mutations. **Set the attribute and geometry before inserting the direct body child.** Remove the entire marker on exit; do not rely on an attribute-only change to trigger host recalculation. Existing body children belonging to Slides, other plugins and modals must not be removed.
5. The supplied alternative `app.mobileNavbar.hide()/show()` modifies the internal navbar/button-group state (hide detaches DOM and sets hidden; show restores conditionally depending on keyboard, editor toolbar and native search). This may work for bottom navigation but is undocumented shared state, can race the host, and may not hide the header. Only consider if the overlay fails device validation; do not force global show on exit. Verify any alternative on both real platforms and preserve existing visibility owners.
6. Do not change the user's native-interface preference (`mobileNativeInterface`), override native safe-area/layout variables, or toggle the host's automatic `is-hidden-nav` state. The supplied analysis notes legacy navbar hiding uses translate rather than transform in 1.16 and removes --hidden-nav-navbar-transform; check any applicable CSS assumptions without redesigning fullscreen.

## Implementation plan

Use the smallest host integration in ViewFullscreenManager. The drawing content is nested and must stay there; adding the attribute to contentEl will not be detected. Do not reparent the React root, change the existing class traversal, introduce a full-screen visual modal, or use browser requestFullscreen.

- Add a private session-owned cover element reference. When successful fullscreen entry reaches the existing manager, resolve the same captured owning document (on mobile the current getter intentionally selects mainDocument). Confirm that this is the actual native-chrome document on physical devices; do not blindly substitute global document, another WebView or a private bridge. Use the documented has-native-chrome body class for capability detection rather than a hard-coded version; keep the existing HTML classes in all environments.
- In the confirmed native-capable document, create a dedicated direct-body child with a plugin-specific class, data-covers-native-chrome="true", aria-hidden="true", no focusable content, position:fixed, inset:0, pointer-events:none and transparent background. Use repository-approved Obsidian DOM helpers (e.g. body.createDiv with creation-time attr, and class-defined geometry already present before append); do not introduce document.createElement in shipped code. Ensure no stacking/hit-testing changes, no display:none, and no zero geometry.
- Illustrative creation using existing helpers and a CSS class (verify actual creation ordering and existing styling conventions):

  ```ts
  // Only for the active fullscreen session in the confirmed native-chrome body.
  this.nativeChromeCover = doc.body.createDiv({
    cls: "excalidraw-native-chrome-cover",
    attr: {
      "data-covers-native-chrome": "true",
      "aria-hidden": "true",
    },
  });
  ```

  ```css
  .excalidraw-native-chrome-cover {
    position: fixed;
    inset: 0;
    pointer-events: none;
    background: transparent;
  }
  ```

  The styles are already defined before creation. Do not hide the cover using existing fullscreen hidden classes. Keep it a distinct, inert marker independent of drawing content.

- Removal belongs to exitFullscreen, using the exact retained element (and captured entry document, not a newly resolved owner). Null the reference; ensure no marker survives failed/partial initialization, repeated exits, ownership transfer, detach/close, unload/disable, interrupted fullscreen, or window migration. Existing onClose guard paths should be audited so early-return cleanup cannot strand the cover; do not disrupt synchronous React unmount or save lifecycle. Consider whether release needs a try/finally around exceptional paths and make it safe to call more than once. Preserve the existing one-owner-per-document behavior and don't clear another session's state.
- If host native interface changes mid-session or a phone/foldable moves between phone/tablet layout, ensure native chrome state is reconciled. A minimal, scoped body-class observer tied to the session is one option if runtime testing shows it is needed; disconnect on exit. Alternatively consider a marker inserted for actual mobile fullscreen even before native chrome is active, only if older host/emulation safety and restoration are verified. No broad observers, polling, settings mutation, or permanent global state. Desktop-only marker behavior is unnecessary. Document what the actual host allows when changing preferences.
- Preserve host automatic restoration and overlay coexistence. Do not force native navbar show, remove foreign covers, or mutate shared native settings on exit. Existing HTML hide/restore classes remain in place on both native and legacy paths. Ensure marker removal and class cleanup have sensible ordering so native chrome is not prematurely restored over an active fullscreen view.
- Do not use any new private API unless the documented capability and observed core overlay convention prove insufficient; isolate and explain any fallback and verify physically before adoption.

## Physical-device diagnostic (optional first probe)

Run in a disposable vault, in the actual native chrome-owning main WebView on a physical Android or iPhone, not desktop emulation (console-only code, not shipped source):

```js
(() => {
  const cover = document.createElement("div");
  cover.dataset.coversNativeChrome = "true";
  cover.setAttribute("aria-hidden", "true");
  Object.assign(cover.style, {
    position: "fixed", inset: "0", pointerEvents: "none",
    background: "transparent"
  });
  document.body.appendChild(cover);
  setTimeout(() => cover.remove(), 5000);
})();
```

Observe whether the native top/bottom controls disappear and return after removal, and whether underlying touch stays interactive. A successful probe validates the host seam only, not the plugin lifecycle. See [Obsidian mobile development](https://docs.obsidian.md/plugins/mobile) and [Android remote debugging](https://developer.chrome.com/docs/devtools/remote-debugging).

## Validation and acceptance

Extend [scripts/testing/fullscreen.test.mjs](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/fd7767e150d66d7a8916cde86e0abdcd73d82ed9/scripts/testing/fullscreen.test.mjs) (npm run test:workflow-fixes) using the actual manager. Add coverage for capability detection, direct body-child marker with attribute present at insertion, owning document, idempotent entry/exit, absent/no-op native capability, exact owned cleanup, existing foreign overlay/class preservation, takeover by another drawing, failed entry and migration. If a body class observer is used, test reconciliation and cleanup. Keep existing nested-layout and inline-style assertions. DOM fixtures prove lifecycle and geometry intent, not physical native-button visibility.

Extend [scripts/testing/host/workflowFixes.mjs](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/fd7767e150d66d7a8916cde86e0abdcd73d82ed9/scripts/testing/host/workflowFixes.mjs) and relevant existing device profiles; preserve split, repeated enter/exit, ownership transfer, close and popout cases. Test actual public view methods, not just DOM injection. Verify legacy mobile emulation (`app.emulateMobile(true)`) hides/restores .mobile-navbar and does not change drawing/scene, and that desktop/popout behavior remains correct. Use native test vault .test-work/vaults/excalidraw-auto-test only per repository instructions. Native desktop CLI means actual desktop Obsidian, not native mobile UI.

Physical acceptance (record exact plugin build/commit, Obsidian version, device/OS/layout, native-interface setting and actual observations):
- [ ] Android 12+ phone, native interface enabled: bottom navigation and + and overlapping header controls disappear; actual touch/pan/pinch, tools, exit and repeated entry work; exit restores host navigation.
- [ ] iPhone, native interface enabled: same, including orientation/viewport geometry, applicable vertical bar or split/foldable layouts where available.
- [ ] Run actual Slideshow script start/exit (or installed maintained script using the unchanged public methods plus an explicit Slideshow workflow check); native controls must be hidden/restored without a script-specific patch. Exercise the normal menu/command and the existing Escape path where supported. Screenshot capture and other public method consumers remain correct.
- [ ] Android/iOS with Native interface disabled, older supported mobile and desktop mobile emulation: old HTML toolbar still hides/restores. Desktop including split/popout remains unchanged.
- [ ] Repeated cycles, switching leaf/drawing, closing/detaching, unload/disable, keyboard/text editing, native menus/modals, portrait/landscape, background/foreground, phone/tablet transitions where supported and coexisting host/plugin overlays. No orphan cover or premature restoration. Exit remains available; layout, scene and tool state are preserved.

Run focused workflow tests, npm run build, npm run code, npm run lint:css if stylesheet changes, npm run test:bundle, npm run test:regression:portable and affected native lanes including npm run test:native as feasible; follow docs/TESTING.md and docs/OBSIDIAN_RUNTIME_TESTING.md for exact-build validation and cleanup. Record actual passed/failed/blocked checks, not just commands. Update upcoming release notes only after behavior delivered. **Desktop mobile emulation cannot establish native mobile acceptance.** Keep draft if physical Android or iOS native-enabled validation is unavailable; explicitly report remaining gaps. No merge.

## Status

Plan-only. Repository source, tests and public Obsidian docs inspected. Internal host details are from the maintainer's supplied static analysis, not independently re-analyzed app.js. No runtime edits, build, tests or physical device probes executed by the drafting agent. The direct-body marker is the first candidate; the private host contract, device geometry and lifecycle restoration remain to be verified.
