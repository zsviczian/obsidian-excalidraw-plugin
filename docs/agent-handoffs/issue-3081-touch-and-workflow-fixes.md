# Temporary implementation handoff: touch, zoom and editor workflow regressions

Prepared by **Zsolt's Codex Agent** at the maintainer's request. Updated on **2026-12-03** with the maintainer's scope and testing clarifications. **Plan only: no runtime fix, automated reproduction, or test execution has been performed for this handoff.** Remove this temporary file before finalizing the PR.

## Scope and priorities

The existing plugin draft PR is the coordinating implementation plan. Keep its branch: `2026-12-03-issue-3081-touch-and-workflow-fixes`.

| Work item | Disposition | Owning code |
| --- | --- | --- |
| A. Tools-panel scrolling accidentally pins/runs scripts | Implement after failing-before regression | Plugin |
| B. Scrolling over a drawing embedded in Markdown opens it | Implement after failing-before regression | Plugin |
| D. [#3069](https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/3069): duplicate save feedback | Implement after distinguishing duplicate notices from duplicate writes | Plugin; preserve #2941/#3030 |
| E. [#3087](https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/3087): stale wheel-zoom anchor | Included; targeted fork fix and plugin integration regression | Fork |
| F. [#3086](https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/3086): zoom menu closes after each pen tap | Included; targeted fork fix and plugin integration regression | Fork |
| C. [#3081](https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/3081): intermittent Markdown-editor hotkeys/focus | **High-risk, tests-first investigation; fix only with causal evidence and reliable broad regression coverage** | Plugin focus/command routing |
| G. [#3025](https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/3025): cross-drawing pinch-zoom jumps | **Attempt automated emulation; implement only if reproduced and attributable** | Likely fork gesture ownership; verify |

A/B/D/E/F should remain independently reviewable. Do not let unresolved C/G invite speculative fixes or obscure the status of completed work. Preserve a clear per-item implemented/tested/unresolved result.

## Baselines, instructions and repository boundaries

- Plugin source baseline: [master 585a0c9aa6bfe06b55f62c880bc30d7805badef1](https://github.com/zsviczian/obsidian-excalidraw-plugin/commit/585a0c9aa6bfe06b55f62c880bc30d7805badef1). The branch initially added only this handoff in `b33196dd7fd4634e9bb51cf1d61828c4ee14fd8e`.
- Fork inspected for this expansion: [master 7ade52c4e834f397579546c4958360ebe33e3f95](https://github.com/zsviczian/excalidraw/commit/7ade52c4e834f397579546c4958360ebe33e3f95). This includes a recent upstream merge. It is an inspected source revision, **not a claim that the plugin's currently installed package was built from that commit**. Verify the consumed package/version, sibling checkout, instructions and actual runtime provenance before diagnosing or building.
- Read current `AGENTS.md`, `CONTRIBUTING.md`, `CODING_STANDARDS.md` and `docs/OBSIDIAN_RUNTIME_TESTING.md` in the plugin. In the fork read `AGENTS.md`, `CONTRIBUTING.md`, `CLAUDE.md` and the relevant `dev-docs/Obsidian/` inventory/contracts.
- Re-read issues, comments, relevant prior attempts and open/merged PRs before implementation. Preserve accepted decisions; do not duplicate another fix or equate an old report with a current reproduction.
- Targeted fork changes for E/F, and G if justified, are in scope. Keep them on a separate fork implementation branch with a linked companion draft PR; the plugin PR owns the coordinated plan and integration tests. Do not write to either `master`, merge, publish, or perform an upstream synchronization as part of this assignment.
- Keep patches surgical and upstream-merge-friendly, retain required `zsviczian` fingerprints, and update the affected persisted fork inventory. No Extras changes, unrelated refactoring, third-party compatibility work, or new public APIs unless a specific requirement demonstrates necessity.

## Mandatory automated validation strategy

The maintainer cannot undertake detailed manual phone testing. **Acceptance for this assignment must be automated on desktop Obsidian and Obsidian's actual emulated-mobile runtime using `app.emulateMobile()`; physical phones/tablets are not a required acceptance step.** This supersedes the earlier handoff's requirement for a physical-device check. Record the residual lack of real iOS/Android/WebView, OS keyboard and hardware-stylus coverage accurately, without handing essential acceptance back to the maintainer.

Use the isolated marker-owned `.test-work/vaults/excalidraw-auto-test/`. Extend the existing native/portable harness rather than creating a parallel ad hoc runner. The existing [device runner](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/585a0c9aa6bfe06b55f62c880bc30d7805badef1/scripts/testing/host/devices.mjs#L1-L200) switches actual mobile mode through `dev:mobile`, handles reloads, enables trusted CDP touch input and restores baseline state. Confirm that CLI route uses the intended `app.emulateMobile()` behavior on the installed host; otherwise integrate the actual API through the guarded coordinator after verifying its signature. **Changing CSS width, user agent, classes or mobile flags alone is not equivalent.** Assert runtime mode, input type and viewport in reports; preserve Node-owned state across reloads and restore desktop mode/settings/layout/debugger ownership even on failure.

Use trusted CDP key/mouse/touch/pen input through actual rendered controls. The [CDP Input contract](https://chromedevtools.github.io/devtools-protocol/tot/Input/) supports `Input.dispatchMouseEvent` with `pointerType: "pen"` and multi-point `Input.dispatchTouchEvent`. Verify supported capabilities and the actual received `isTrusted`, `pointerType`, coordinates, pointer IDs and targets on the installed Electron build; a silently substituted mouse event does not establish pen coverage. Prefer explicit two-contact touch sequences when testing gesture lifecycle rather than a generic zoom command. Protocol support is not proof of OS/hardware equivalence.

Record failing-before evidence, exact deployed producer/artifact hashes, event/state traces, passing-after results and cleanup. Assertions must test real effects, not only helper return values, state assignments, screenshots or the absence of exceptions. Keep strict error/idle/restoration gates. Never retry a failed behavior until it passes and count only the successful attempt.

## A. Tools panel: scrolling must not run or pin scripts

**Maintainer report:** In a scrollable Obsidian Tools panel, start a finger swipe on an installed script button, including a slow swipe. Currently a pin toggle can occur instead of scrolling.

**Source evidence:** [ActionButton.tsx](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/585a0c9aa6bfe06b55f62c880bc30d7805badef1/src/view/components/menu/ActionButton.tsx#L20-L72) starts 400 ms tooltip and 1500 ms pin timers on pointerdown, but only clears them on click. It lacks movement, pointer-cancel, release and unmount cleanup. [ToolsPanel.tsx](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/585a0c9aa6bfe06b55f62c880bc30d7805badef1/src/view/components/menu/ToolsPanel.tsx) wires script execution/pinning through that component.

Implement explicit per-gesture state: primary pointer identity, starting client coordinates, movement tolerance, canceled/held/activated status, and timer ownership/cleanup. Crossing the movement threshold or native scroll/pointercancel permanently cancels hold actions for that gesture and suppresses any follow-up click. Release/lost capture/unmount must clear pending timers. **Clearing timers on pointerup must not accidentally disable a valid short-tap click:** separate gesture eligibility from timer existence. After scrolling or holding, release must not run the script. Starting a new gesture must work normally.

Preserve stationary 400 ms tooltip, stationary 1500 ms pin/unpin exactly once, ordinary tap/click exactly once, desktop mouse/keyboard activation, drag-handle behavior and existing settings persistence. Do not use blanket preventDefault or touch-action:none to block native vertical scrolling. Check open [PR #3001](https://github.com/zsviczian/obsidian-excalidraw-plugin/pull/3001) for overlap; do not import its unrelated custom-pen work.

## B. Markdown drawing embeds: scroll must not open the drawing

**Maintainer report:** In a long Markdown note, start a finger swipe over an embedded Excalidraw drawing. The page should scroll without opening the drawing, including after waiting longer than the configured hold threshold. A stationary long press must still open it.

**Source evidence:** [MarkdownPostProcessor.ts:createImgElement](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/585a0c9aa6bfe06b55f62c880bc30d7805badef1/src/core/managers/MarkdownPostProcessor.ts#L676-L742) cancels on movement exceeding 10 screen px or on pointerup, but has no pointercancel handler. Verify the native-scroll event sequence rather than assuming that a further move/up will arrive.

Track the initiating pointer and movement in appropriate client coordinates. Cancel on scroll takeover/pointercancel, release, loss of capture, multi-touch and removed/replaced embed. Check lifecycle before deferred navigation. Preserve configured longPressMobile/longPressDesktop thresholds, modified click, double-click, frame/anchor resolution, Canvas exception, toolbar actions and resizing. Do not globally disable scrolling.

**A/B automated tests:** desktop plus actual emulated-mobile phone/tablet, portrait/landscape; fast/slow swipe, swipe then stationary wait, pointercancel without pointerup, early release, stationary hold and extra-long hold where supported, next valid tap, and teardown/rerender with a timer pending. Assert changed scroll offset, unchanged pin state, zero unintended script executions/navigation and positive controls for intended actions. Cover Reading view and Live Preview, SVG/PNG, frame references and nested scrolling where applicable. A small shared gesture helper is acceptable only if it preserves both distinct semantics; avoid unrelated refactoring.

## C. #3081 — intermittent Markdown-editor focus and hotkeys: tests first

**Maintainer history (2026-12-03):** This has existed since the Markdown image tool was introduced. The maintainer and an earlier agent tried many approaches without eliminating it. It is intermittent and tied to how the embedded Markdown editor acquires focus. **Do not describe this as a straightforward recent regression or assume a missing focusin handler.**

[The report](https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/3081) describes typing working while built-in editor hotkeys fail immediately after focus, recovering after cursor movement/selection. The clean-vault checkbox is checked but a later template line is unfilled; establish controlled reproduction independently. [MarkdownImageEditor.ts](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/585a0c9aa6bfe06b55f62c880bc30d7805badef1/src/view/sidepanel/MarkdownImageEditor.ts#L1768-L1937) already assigns workspace.activeEditor, pushes an editor keymap scope and uses bounded stabilization for programmatic focus. Inspect relevant Git history and tests before replacing those safeguards.

### Phase 1: build a reliable focus/command regression matrix before attempting a fix

Cover at least these dimensions with explicit scenario IDs and a documented combination matrix, not an unexplained claim of all-device coverage:

| Dimension | Required scenarios |
| --- | --- |
| Runtime/layout | Desktop main window and popout; actual app.emulateMobile() phone and tablet, portrait and landscape. Do not invent mobile popout coverage if the host does not support it. |
| Entry path | First reveal/new selection; click/tap into an already visible editor; programmatic reveal/focus; keyboard navigation where supported; return from canvas or ordinary Markdown note. |
| Ownership transitions | Switch image within a drawing; switch drawings while sidepanel remains open; another normal editor already active; different sidepanel tab; collapse/reopen panel; popout close/move/reopen where supported; plugin reload. |
| Content/editor state | Local Markdown fragment and file-backed Markdown image; empty and multiline text; caret without selection and pre-existing selection; both newly mounted and previously used editor. |
| Timing | Earliest delivered key after actual focus, one-frame and short-delay schedules, plus seeded repeated rapid focus transitions. Measure real focus-to-key timing. Do not wait for workspace.activeEditor to become correct or insert the existing stabilization delay before testing the first shortcut. |
| Commands and safety | At least Toggle bold and another independently routed built-in editor command; immediate typing, undo/redo, persistence/reopen; normal-note and canvas shortcuts after leaving the sidepanel. |

Instrument passively: ordered focusin/focusout/pointer/key events, owner document/window, document.activeElement, workspace.activeLeaf/activeEditor, editor identity and relevant keymap-scope changes. Preserve traces for failures without adding focus calls or selection movement that repairs the bug under test. Invoke real shortcuts, not just commands directly: direct command execution can hide keymap-routing failure.

Assert that the first shortcut changes only the intended editor, executes once, preserves caret/selection and usable undo, and does not alter a previously active note/drawing. Assert eventual persisted content plus balanced scope cleanup and correct routing after blur, selection switch, unmount and popout teardown. Use deterministic component/source tests for proven scheduling edges alongside trusted native integration cases; neither replaces the other.

As an initial repeatability floor, run each high-risk focus-transition scenario/profile for **at least 30 cycles**, then run the completed matrix in **two independently initialized sessions**. Log attempt/failure counts and timing/seed distributions; increase sampling when the measured baseline failure rate warrants it. Zero failures in a few repetitions is not proof of resolution. Every unexpected failure remains visible; no retry-to-green, arbitrary sleeps, or weaker assertions.

### Phase 2: fix only the demonstrated lifecycle/routing cause

Require a captured failing-before sequence or reliable baseline failure distribution, an identified causal transition, and an automated regression that fails against the old implementation and passes the corrected one under the same schedules. Preserve previous-editor restoration, balanced scopes, detached-leaf ownership, mobile-mode behavior and popout lifecycle. Do not add a global keyboard interceptor, steal focus from another editor, broadly rewrite the editor integration, or simply lengthen/repeat stabilization timers without evidence.

If reliable reproduction or safe broad coverage cannot be established, retain useful diagnostics/tests, report this item **unresolved**, and do not claim a fix or close #3081. This should not prevent independently validated fixes in the bundle from being reviewed. No detailed manual phone-testing dependency is acceptable.

## D. #3069 — duplicate save notifications while editing text

[Issue #3069](https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/3069) reports two notices on Ctrl+S during text edit in a clean Windows vault; actual double disk writes are not established. The reporter suspects merged [#3030](https://github.com/zsviczian/obsidian-excalidraw-plugin/pull/3030), which fixed #2941 by submitting WYSIWYG through blur and forcing save through the coordinator.

Trace shortcut handling, submission, command routing, save coordinator and notice emission. Instrument write requests, completed physical writes and notices independently. Fix duplicate invocation if demonstrated, or duplicate feedback if only notices duplicate; do not hide genuine failures or weaken explicit force-save behavior. One shortcut must submit and persist pending text with one appropriate success notice and no standalone export. Distinguish legitimate concurrent autosave from a duplicate forced-save path.

Extend [textSaveShortcut.mjs](https://github.com/zsviczian/obsidian-excalidraw-plugin/blob/585a0c9aa6bfe06b55f62c880bc30d7805badef1/scripts/testing/host/textSaveShortcut.mjs): trusted Ctrl/Cmd+S, autosave on/off, raw/parsed, plain/bound, main/popout, canvas vs WYSIWYG, exact relevant write/notice counts after settling, no lost text, undo/redo and reopen. Preserve Shift+S behavior and add applicable emulated-mobile keyboard routing coverage without claiming physical external-keyboard validation.

## E. #3087 — wheel zoom must use the current wheel-event position

**Source evidence:** [App.wheel.ts](https://github.com/zsviczian/excalidraw/blob/7ade52c4e834f397579546c4958360ebe33e3f95/packages/excalidraw/components/App.wheel.ts) calls zoomBy(deltaY) from the wheel handler, while zoomBy snapshots viewport.lastPosition rather than the incoming wheel coordinates. This supports the report's stale-pointer mechanism. The reporter's headless Chromium experiment is supporting evidence, not a local test result or confirmation of macOS/popout behavior.

Forward the actual wheel event's client coordinates into the pointer-anchored zoom path with the smallest safe change. Trace all zoomBy callers; preserve explicit center-anchor/minimap behavior and call forms that intentionally lack a WheelEvent. Capture coordinates before deferred React updates, preserve queued-delta accumulation, and keep viewport/instance ownership correct. Do not replay synthetic document-wide pointermove events from the plugin or alter pointer state as a workaround.

**Automated acceptance:** Establish the last pointer at A, then deliver trusted wheel input at distinct B without an intervening pointermove and assert this precondition in the event log. Without clipping constraints, the scene point under B must remain stationary within a documented screen-space numerical tolerance. Repeat in main/popout, offset or split panes, two live editors and queued rapid wheel events. Verify only the target instance changes; preserve center-anchor callers, zoom limits/constraints, focused-window behavior, Ctrl/Cmd modifiers, configured wheel-zoom inversion, ordinary wheel pan and middle-button drag/zoom interactions. Exercise an actually blurred owned window where the host permits, but distinguish that from an emulated stale-anchor test. Do not claim native macOS background-window verification from Linux/Windows input alone.

## F. #3086 — repeated zoom steps must not require reopening the menu

**Source evidence:** [Actions.tsx:ZoomActions/ZoomMenu](https://github.com/zsviczian/excalidraw/blob/7ade52c4e834f397579546c4958360ebe33e3f95/packages/excalidraw/components/Actions.tsx#L900-L1030) gives DropdownMenu.Content an unconditional onSelect that closes the menu. The reported pen workflow is therefore worth testing without assuming the closure is pen-specific. Trace the existing [dropdown wrapper](https://github.com/zsviczian/excalidraw/blob/7ade52c4e834f397579546c4958360ebe33e3f95/packages/excalidraw/components/dropdownMenu/DropdownMenu.tsx), item/content callbacks and action focus effects before selecting the narrowest fix.

Keep the zoom menu open for repeated Zoom In/Zoom Out activation, including stylus, touch, mouse and keyboard. Preserve existing dismissal for Escape, outside click, trigger toggle and one-shot fit/selection/reset actions. Do not add a pinned-controls feature, new setting or rewrite all dropdown menus. Prefer a ZoomMenu-local change; any necessary shared capability must be opt-in with unchanged defaults elsewhere. Preserve min/max disabled states and owner-document portal/focus behavior.

**Automated acceptance:** Open once, send at least three trusted pen zoom-in activations and two zoom-out activations without reopening; assert exact step count, displayed percentage and continued menu visibility after every step. Assert received pointerType is pen, not a mouse substitute. Repeat mouse, touch and keyboard controls, min/max boundaries, outside-click/Escape dismissal, fit/reset behavior and canvas editing after dismissal. Cover desktop main/popout and actual emulated-mobile phone/tablet layouts; run existing unrelated-dropdown regressions to detect accidental global changes.

## G. #3025 — attempt automated cross-drawing pinch reproduction

The reporter describes two open drawings at different zooms, switching between them, then a short two-finger interaction jumping to the other drawing's zoom. The report also includes pen mode with pinch disabled. **This item is included conditionally: try emulation first; do not promise a fix merely because a plausible mechanism exists.**

**Concrete lead, not a proven diagnosis:** [App.tsx](https://github.com/zsviczian/excalidraw/blob/7ade52c4e834f397579546c4958360ebe33e3f95/packages/excalidraw/components/App.tsx#L500-L550) declares a module-level gesture object containing pointers, lastCenter, initialDistance and initialScale outside the App class. Trace all reads/writes, initialization, cancellation and unmount handling to determine whether this state can cross mounted editor instances. Do not move unrelated module globals or assume that shared scope alone proves the report.

1. In actual app.emulateMobile() tablet mode, open two distinct drawings as simultaneously mounted views. Set widely separated valid zooms (for example 20% and 200% when within configured limits); log both instance identities and zooms. Include the reporter's sequential tab-switch route, not only simultaneous split panes.
2. Use trusted two-contact CDP input with stable distinct pointer IDs: two-finger tap with negligible movement, short/normal pinch, release, cancel and repeat. Switch A to B and B to A, vary prior zoom and gesture order, and include completed and interrupted/canceled gestures plus close/reopen. Verify the delivered events and that the browser is not merely synthesizing a wheel zoom.
3. Run pen mode off/on and allow-pinch on/off, with tablet portrait/landscape. With pinch disabled in pen mode, the gesture must not change zoom. Include phone and desktop/split-instance controls where useful to distinguish layout from shared-state defects.
4. Capture both views' zoom/scroll and gesture lifecycle. For no-motion two-finger taps, assert no zoom jump. For enabled pinches, assert zoom evolves from the target drawing's own starting scale and input geometry, not the last-used editor's scale; the other editor stays unchanged. Test a valid subsequent gesture after cancellation/teardown.
5. If reproduced, reduce to a stable failing test, add a multi-instance fork regression, and implement the smallest proven ownership/reset correction. Test app lifecycle and pen/palm-guard settings without introducing broader gesture rewrites or persisted scene changes.
6. If it cannot be reproduced, retain the fixture, exact attempt matrix, event evidence and remaining hypotheses. Mark #3025 unresolved; do not manufacture a failure by manually corrupting private gesture state, close the issue, substitute physical-phone testing, or hold the entire bundle behind an unproven fix.

## Cross-repository build and durable delivery

The inspected fork now uses **pnpm**, while some plugin testing documentation still mentions Yarn. Follow the actual selected fork's AGENTS.md/CONTRIBUTING.md/package manager rather than copying stale commands. At the inspected revision use Node 22+, the pinned pnpm lockfile, focused tests/typecheck and `pnpm build:obsidian` from the documented location. Update relevant fork inventory and test accounting as required; no unrelated dependency upgrades.

For integration, build the selected fork and temporarily copy its four `dist/obsidian` artifacts into the plugin's ignored installed package, or use the existing coordinator's verified equivalent. Build the plugin and ensure the native harness actually runs those exact fork artifacts; a preparation step must not silently reinstall or substitute the old published package. Record both source revisions, producer hashes and runtime evidence. Do not commit generated artifacts or switch package.json to a local file dependency.

A local artifact copy proves integration only. The final consumer is durable only when an authorized fork package release exists and the plugin's exact dependency/lockfile selects it. **Do not publish or bump releases under this planning assignment.** Until that separately authorized integration checkpoint is complete, clearly record the fork/package dependency and do not mark the plugin release-ready. Link both branches/PRs and package-integration status so the fork-only fixes cannot be lost behind an unchanged plugin dependency.

## Exclusions and final acceptance

- #3023 remains out of scope: DropManager explicitly invokes the universal insertion chooser for single Markdown drops; bypass behavior requires its own product decision.
- #2956/#2945 already have PRs #3012/#2951; avoid duplicate work. Recheck #3001 for tools-panel overlap.
- Do not broaden #3081 into a wholesale editor replacement or #3025 into general palm rejection redesign.

Run focused failing-before/passing-after regressions, applicable complete portable/native suites, builds, bundle checks, lint and CSS lint when applicable. Use the current test inventory rather than historical fixed case counts. Report exact commands, counts, baseline vs added diagnostics, artifact size/provenance and the automated coverage/limitations. Preserve save persistence, undo/redo, window ownership, lifecycle cleanup, offline behavior and existing settings semantics.

If a selected defect is already resolved at the actual current baseline, document evidence and add missing regression coverage rather than duplicate the fix. For C/G, unresolved investigation is an acceptable honest outcome; no speculative runtime patches or closing keywords. Remove this temporary file when implementation is finalized, replace the PR description with real results and remaining dependencies, and add issue-closing references only for verified resolutions. Leave the PR draft for maintainer review. No merge or release.
