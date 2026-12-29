# Incremental refactor assessment and plan

Testing follow-up, 2026-10-30: two complete matching-build native repeats pass
357/357 each at the recorded acceptance checkpoint (F32). The subsequently
reported parsed-link undo truncation predates the testing PR. Its approved
plugin-only fix passes eight new full drawing-history sequences and all 16
existing text-edit variants (F33). This focused follow-up is separate from the
earlier full-pair evidence. Host versions remain metadata, never exact-version
gates; the native runner also verifies a future alpha label.

Status: the `ExcalidrawView`/`main.ts` plan is parked as of 2026-08-13 (see
"Parked: next steps if resumed" near the end). The active refactor is the
dual-support migration of `src/core/settings.ts` to Obsidian's declarative
settings API; its checkpoint plan is recorded under "Active effort:
declarative settings migration."

This document is the working plan for reducing the size and coupling of
`src/core/main.ts` and `src/view/ExcalidrawView.ts` without destabilizing the
Obsidian integration. It is intentionally incremental. Each implementation
step should be small enough to review, build, and manually validate in
isolation.

## Progress tracking

File-persistence status, 2026-09-14: checkpoints 1–12b are complete. Checkpoint 12b's own-write reload-guard extraction passed its full runtime gate and is committed as `b9481c32`. The persistence implementation sequence is complete; the remaining lifecycle, initial-load, and interaction semaphores are intentionally outside persistence ownership and should move only in separately evidenced refactors. Earlier combined-5b action-log entries preceding the recorded baseline restoration are rejected history, not descriptions of the final implementation.

The detailed execution specification and per-step ledger are in [File Persistence Refactor Implementation Handoff](<docs/File Persistence Refactor Implementation Handoff.md>). It records the preserved baseline, rejected experiments, causal evidence, accepted implementation, and risk gates for checkpoints 5b–12b. Retain it as the implementation record; do not resume an intermediate candidate from its chronological notes without checking the ledger and final checkpoint status first.

Release target: **2.27.0**.

Update this document in every refactor change. A change is not complete until
its phase status and the action log reflect what was implemented, what was
validated, and what remains uncertain.

| Phase | Status | Current outcome |
| --- | --- | --- |
| [Plugin optimizations](docs/PluginOptimizationPlan.md) | A1–A6 and B1–B3 implemented and validated | 1,417 portable and 549 native checks passed on `cb75e647`. Compared with `11de891b`, JavaScript grew by 173 bytes and CSS was unchanged. C and D remain outside implementation scope. |
| Production payloads and shared dependencies | Implemented | Reuse the synchronous inflater with deterministic gzip, pack text and geometry as data, and share dependency code. Keep the existing 5 MiB release check. |
| Assessment and baseline design | Complete | Initial architecture, risks, sequencing, and validation matrix documented |
| Visual Resources review (#3074) | Implemented | Shared discovery and bounded frame lookup, consolidated collection identity, and retirement guards for framework and collection operations. See the review checkpoint in the action log. |
| Automated test coverage (#3022) | Acceptance complete at the frozen checkpoint; PRs ready for review | Plugin fd32ac68 / fork 053a3b9 / Extras 1cdcb7c pass two complete 357/357 native repeats and 666 portable cases, with matching artifacts, cleanup, baseline restoration and strict negative controls. Historical failures remain public; the original observer-storm cause remains unidentified. See F32 and the immutable acceptance report. The later approved link-history fix has separate focused evidence in F33. |
| Parsed-link drawing history | Implemented; focused source/native regression passes | Preserve earlier shape actions when submitting parsed links. Four new source cases cover plain/wiki/aliased/Markdown links; eight trusted-input sequences undo all seven drawing actions to empty and redo identity, geometry, source, links and bindings. Verify the optional selection-only editor step explicitly; retain all 16 previous text-edit variants. No fork or Extras production change. |
| Timer ownership and coding standards | Implemented; focused/source checks pass; full-suite prerequisites remain | Main-window coordination timers settle conversion/restore/migration waits; teardown cancels conversion and restoration, and Markdown preview debounce survives migration. Cross-cutting rules now live in CODING_STANDARDS.md, linked from both entry guides. |
| Settings teardown safety | Implemented; 11 source regressions and native lifecycle pass | Retire manager reads/writes before clearing settings; reject invalid snapshots and stop deferred recovery/load continuations. Verify non-default/unknown settings and late old-instance saves across actual plugin replacement. Already-started disk writes retain real completion. |
| Template selection and cancellation (#2649, PR #3020) | Implemented; source and native selection/cancellation checks pass | A dedicated chooser returns template/blank/cancel, displays paths relative to the configured root, and initially selects explicit blank. Interactive callers resolve before folder/file/editor/leaf side effects. Public getBlankDrawing/createDrawing and EA/CLI contracts retain string/file returns and deterministic initData behavior |
| Nested-split fullscreen (#2743, PR #3020) | Implemented; seven source tests and native lower-right split pass | Keep the complete ancestor path visible; hide surrounding siblings and restore only owned classes. Native 958x641 drawing expands to 2560x1438 and returns to identical bounds. Existing inline styles remain untouched; controls are optional and cleanup retains the entry document across migration |
| Canvas preview scaling investigation (#2729, PR #3020) | Original SVG-only behavior not reproduced on Windows Obsidian 1.14.5; unresolved | Two nodes sharing a drawing scale independently in SVG, SVG-as-image and PNG with immersive mode on/off. Doubling one node width scales its preview by 2.0063; the other remains unchanged. Tall previews clip in all modes. No speculative rendering/cache change; retain measurements and keep the issue open |
| Native Lucide insertion (#3019) | Implemented; reviewed/simplified 2026-10-28; maintainer approved intermediate source merge | Shared atomic installed-icon conversion, grouped workbench API, reusable scoped sidepanel and native CLI discovery/create/apply; CLI skill remains on cli-image-efficiency. Grid click delegation replaces per-page components/listeners. Protocol-3 fork publication and exact dependency installation are deferred by the maintainer and remain required before plugin release. See docs/LUCIDE_ICON_VALIDATION.md |
| SVG import follow-ups (#3018) | Implemented; 55 source tests and full Windows native SVG lane pass | CSS specificity compares ID/class/type counts without carrying; direct/nested translucent use instances now report the existing compositing approximation. Windows Obsidian 1.14.5, installed component 0.18.145 artifacts: 1,992 nonempty icon conversions, five unchanged supplied SVGs, 95 appearance comparisons, main/popout editor checks, reload, clean JavaScript-error gate and cleanup. CLI skill updated on its existing cli-image-efficiency branch |
| Coordinate PR #475 Mermaid 3/Pele | Implemented; local paired builds and Windows native main/popout/offline checks pass | Extras supplies converter/component 3.0.0; the plugin enforces that exact version. Preserve protocol-2 loaded/api and editable image source, and check generated local declarations before artifact copying. Published-package release, physical mobile and other platform/cold-start gates remain |
| SVG import fidelity (#3018) | Implemented; 51 source tests and macOS native feature checks pass; strict error gate fails on unattributed ResizeObserver notifications | Native paint/inheritance/alpha, compound fill topology with real holes, adaptive transformed curves, viewports and local reuse replace the partial traversal. Actual Obsidian catalog: 1,935 Lucide-prefixed IDs and 47 other registered IDs; five supplied SVGs remain unchanged. Main/popout command and EA insertion, edits, history, clipboard, exports, save/reopen and plugin reload pass. Group compositing, stroke approximations, unsupported content and measured geometry costs are explicit in the support matrix and validation report |
| Cropped shared Markdown images in #3015 | Implemented; 32 geometry/parser/save tests and native crop/save/export/reopen checks pass; known ResizeObserver error gate remains | Width changes remap each sibling crop to the new SVG; content refreshes retain its pixel viewport and canvas scale. Edge crops stay finite, crop-only changes invalidate caches, and PDF-link synchronization skips local Markdown/equation images |
| Shared Markdown editor width in #3015 | Implemented; 21 geometry tests and native duplicate/edit/reopen checks pass | Explicit editor Width changes apply new intrinsic bounds to every element with the same file ID. Content-only renders retain per-element canvas resizes; the sibling-only preservation override is removed |
| Native provider frame insertion in #2992 | Implemented; 147 source tests and 30 native provider checks pass; known ResizeObserver error gate remains | DropManager forwards an owning-window URL-only DataTransfer to the component. Excalidraw owns provider sizing, insertion and native history; original browser data may expire without losing the selected URL |
| Internal file-drop eligibility in #2992 | Implemented; 92 source tests and 10 native cases pass; known ResizeObserver error gate remains | A shared action eligibility check keeps tooltip and insertion aligned. Fonts without a registered renderer offer only links; image/Markdown/PDF/media/custom-view actions remain available |
| Share dropped-file import for #2992 browser fallback | Implemented; 56 source tests and 20 native cases pass; known ResizeObserver error gate remains | Move the existing byte import, duplicate Use/Overwrite/Import choices and animated-file modal dispatch into one private DropManager method. Both OS imports and unsupported browser image URL fallbacks use it; navigation actions retain the page target |
| Repair PR #472 published Mermaid declarations | Implemented and validated against published 0.18.144 | Replace the consumer's drifting package-host/loader declarations with canonical fork types. A compile-time contract check runs before production builds. Fork runtime, Extras, protocol 2, public loaded/api shape and saved data stay unchanged; real-Extras offline main/popout checks pass on Windows |
| Attach native clipboard branches through the existing Mindmap Paste action (#2996) | Implemented; macOS main-window/floating/cross-drawing/popout paste and history validated | Script-only graph validation, native clipboard insertion, reference remapping and attachment preserve copied elements. Source-to-pasted markers have EA-owned cleanup across native Undo and reopened script sessions; input Undo stops at the pasted roots rather than assuming a history count. Windows and physical mobile remain manual gates |
| Release keyboard scopes for retired Mindmap inputs | Complete; native Markdown Enter validated | Inline suggesters now release detached scopes and invalidate pending reopen work. Mindmap Builder closes suggesters before replacing inputs, owns hotkey recording and root registrations per instance, and checks live focus before shadowing shortcuts. All 29 script and five suggester tests pass; native docking/close and Markdown Enter checks pass |
| Move Mindmap Builder into the EA Scripts authoring workspace | Complete; macOS main-window and direct-popout workflows validated | Extracted the script into 38 JavaScript subsystems including two modal factories, typed orchestration, and script-local catalogs. Per-invocation getters/setters preserve live closure state. The standard EA Scripts build supplies the existing publication paths without executable compression. All 23 focused tests pass; the action log records platform gaps and the detached-sidepanel callback fix |
| Retire legacy AI settings and fallbacks | Complete | Removed the retired migration, schema/default fields, GPT reset, and AI runtime fallbacks without filtering unknown persisted keys; manual testing found no issues |
| Extract settings implementation service | Implemented; awaiting manual validation | `PluginSettingsManager` now owns persistence, default assembly, remaining migrations, and API-key obfuscation; plugin methods and startup readiness remain intact, while temporary autosave enablement is now explicit plugin-instance state rather than persisted settings state |
| Migrate the settings tab to declarative settings with legacy fallback | Complete | Checkpoints 4A-4E migrated the full settings surface and passed focused manual validation. Checkpoints 5/6 finalized and activated the complete tree behind the persisted, restart-applied `useDeclarativeSettings` preference. The final checkpoint removed checkpoint-era names, dead adapter/type branches, unused declarations, and tab-lifetime references to controls owned by one rendered tree. Markdown export now rebuilds declarations without replacing the active control bindings. The supported legacy preference and empty-array fallback remain intentional. The final beta.5 production build is 4,798,339 bytes, 73,417 bytes above `master` and 2,450 bytes below the completed checkpoint-6 build; the Obsidian dependency/minimum remains `1.8.7` |
| Keep rich declarative descriptions on repeat navigation (#2935) | Complete | Rich `DocumentFragment` descriptions now remain as templates: definitions provide a fresh clone whenever Obsidian reads `desc`, and shared custom rows clone their name and description before each render. The maintainer confirmed the repeat-search reproduction is resolved; the fix was committed as `f5503b95` and issue #2935 was closed. |
| Align vault-path warnings with accepted setting values (#2934) | Implemented; awaiting manual validation | An empty drawing folder represents the vault root without a warning. The template row accepts existing folders, files, and extensionless link paths, matching template lookup; its suggestions include both folders and supported files. The shared settings hierarchy and warning behavior remain common to declarative and legacy layouts. |
| Extract footer safe-area styling | Implemented; awaiting manual validation | `FooterSafeAreaManager` now owns device-specific stylesheet injection, open-document traversal, and unload cleanup; the plugin method remains as a settings-UI compatibility delegate |
| Extract font management | Implemented; awaiting manual validation | `FontManager` now owns CJK discovery/loading, document-scoped custom-font registration, readiness, and cleanup; plugin methods and the externally read `fourthFontLoaded` field remain intact |
| Remove avoidable native element creation | Complete | Five detached image/canvas operations now obtain their typed elements from an Obsidian `DocumentFragment`; the two settings-to-Markdown paths pass fragments directly to `htmlToMarkdown()` and perform required heading conversion on cloned DOM; `FontManager` registers only its known CJK/local faces as document-scoped `FontFace` objects with explicit replacement and cleanup. The historical `addFonts(string[])` delegate and its first-pass CSSOM parser were removed after confirming they were neither part of the package entrypoint nor used or documented externally. CJK subsets now retain their source `unicodeRange` descriptors. The seven non-iframe dynamic stylesheet sites and five iframe-owned stylesheet sites remain deliberately unchanged; focused manual testing passed |
| Extract startup instrumentation | Implemented; awaiting manual validation | `StartupTimer` now owns startup event history, delta tracking, and breakdown formatting; lifecycle calls, public methods, and the public `loadTimestamp` field remain intact |
| Remove confirmed dead `main.ts` code | Implemented; awaiting manual validation | Removed the uncalled cache-registration method and the never-assigned duplicate file-explorer observer field/cleanup; the active observer in `ObserverManager` remains unchanged |
| Extract view export pipeline | Implemented; awaiting manual validation | `ViewExportManager` now owns raw scene, SVG, PNG, clipboard, PDF, option-resolution, and alternate-theme embedded-file export behavior; all view methods and `exportDialog` compatibility remain intact |
| Remove inert `ExcalidrawView` fragments | Complete | Removed obsolete commented declarations, experiments, debug calls, and alternative implementations; no active code or workaround documentation changed |
| Extract view fullscreen handling | Implemented; awaiting manual validation | `ViewFullscreenManager` now owns the existing document-scoped fullscreen class and style mutations while `ExcalidrawView` retains its public compatibility methods |
| Extract view link navigation | Implemented; awaiting manual validation | `ViewLinkNavigationManager` now owns element-link resolution, hook dispatch, link prompting, modifier-aware navigation, and special image-link handling while all view methods remain compatibility delegates |
| Retire obsolete Draw.io integration | Implemented; awaiting manual validation | Removed special Diagram-plugin routing and retired the Create DrawIO file script from the maintained library and generated reference catalogs; user-installed vault scripts remain untouched |
| Extract Excalidraw extension rendering | Implemented; awaiting manual validation | `ViewExcalidrawExtensionRenderer` now owns text-to-diagram, diagram-to-code, welcome screen, custom main menu, and embeddable rendering while the view retains its existing render delegates and package-managed React runtime |
| Alt/Option+Arrow core shortcut conflict | Complete; genuine negative control and focused native acceptance pass | Core move-line bindings consumed vertical navigation. A focused owning-canvas wildcard passes navigation to Excalidraw while preserving Markdown line movement and scope cleanup. Component runtime unchanged. |
| Popout color palette keyboard (#3061) | Complete; focused native and full portable acceptance passed | Preserve nested picker focus in the owning document. Exact S/S native main/pass versus popout/fail reproduced before fork change; browser negative control matches. Native reproduction is scoped to main/popout desktop contexts, preserving prior cases elsewhere. |
| Align floating tools-panel header and body | Complete; focused desktop main/popout acceptance passed | Remove the inherited property-panel width cap and let the scrollable body fill its existing container. Native regression reproduces 208 px header versus 200 px body before the fix; both edges match after the fix and after trusted collapse/expand in main and popout. |
| Audit production bundle size | Complete | Ranked packaging, dependency, dead-data, and static-payload reductions; translation extraction remains a last resort |
| Compact runtime: share CJK subset metadata | Implemented; full Windows acceptance passed | Removed the 209-entry runtime copy in favor of the component's existing published `Fonts` registry. Ten whole-module cases preserve the former range/file/byte behavior, disabled/missing-font outcomes and structural URL ownership. Production checkpoint: 5,108,897 bytes versus 5,218,572 baseline. No new fork API, font ID, settings, startup order or vault-loading policy. |
| Compact runtime: narrow private Chroma entry | Implemented; full Windows acceptance passed | Keep all installed input parsers plus validation, alpha and hex operations. The actual build entry matches the full library across 1,670 named/CSS/generated color inputs. SVG and Lucide callers retain their existing API; no dependency replacement. |
| Compact runtime: exact WASM and shared locale keys | Implemented; full Windows acceptance passed | Production component packaging restores exact WASM bytes through existing Pako and preserves all 56 locale default/named namespaces using a shared path dictionary. Five packaging tests and 34 actual-artifact browser cases pass. Combined main.js: 4,841,250 bytes, saving 377,322 bytes. Development JS and both CSS files unchanged. |
| Shorten production module bindings | Implemented; Windows authoring/export/script checks passed | Enabled Terser's module-level identifier mangling while retaining `React` for bootstrap insertion. The production bundle falls from 5,061,540 to 4,948,931 bytes, saving 112,609 bytes (2.22%) and leaving 293,949 bytes below the 5 MiB target. Compressed runtime/bootstrap bytes, external URL/data-URL values, and external dependencies are unchanged; property mangling and top-level dead-code elimination remain disabled. Packaging tests verify private React/JSX, exact published font bytes, locale inflation, and the size target. Popout, cold application startup, physical mobile/offline smoke, and hosted CodeScanner review remain pending |
| Identify drawing-load failures (#2995) | Implemented; Windows concurrent-leaf and fresh-popout checks passed | Cache-wait and backup confirmations, plus the non-blocking no-backup notice, now name their captured file and offer read-only More information. Details show the full path and reported error as text and explain stray frontmatter, missing/malformed drawing data, possible sync damage, and device-local backups. Initial copy is concise; parsing, backup writes, existing OK/Cancel results, load-generation guards, and Markdown fallback remain unchanged. All five maintained locales are updated. Restored popouts after restart, live backup restoration, and physical mobile touch remain pending |
| Wrap reported drawing-load errors (#2995) | Complete; Windows main-window and popout layout checked | A scoped stylesheet rule applies `white-space: pre-wrap` and `overflow-wrap: break-word` to the reported error's pre/code block. Existing line breaks and complete error text are preserved, including long unbroken tokens. Normal and 320 px dialog widths passed without horizontal overflow in the main window and a fresh popout; physical mobile touch remains untested |
| Use inflate-only Pako runtime | Complete | Replaced the full Pako distribution with its API-compatible inflate-only build; all existing Excalidraw and locale payloads retain their format and decompression path |
| Replace bundled YAML runtime | Implemented; awaiting manual validation | `mergeMarkdownFiles()` now uses Obsidian's public YAML APIs, and `yaml` is no longer a direct production dependency |
| Compress the shared React runtime payload | Implemented; awaiting focused runtime validation | Restored the official-entrypoint React/ReactDOM/JSX nested build after Obsidian CodeScanner exposed three dormant ReactDOM `createElement("script")` branches in the normally bundled production output. Production deflates the runtime at build time, then the bundle bootstrap inflates and indirectly evaluates it once before module-level React consumers run, releases the source string, and supplies the resulting private runtime to the one shared Excalidraw package. Popouts still lease that package rather than evaluating React per window |
| Replace bundled OpenType metric reader | Complete | A bounds-checked SFNT reader now extracts only the TTF/OTF metrics consumed by Excalidraw; WOFF/WOFF2 fallback behavior is unchanged, `opentype.js` is no longer bundled, and manual testing found no font regression |
| Migrate the Excalidraw runtime bundle | Implemented; production and development startup, color picker, runtime Mermaid loading, private npm-entrypoint React, and debugger payload validated | Added an isolated upstream-fork `build:obsidian` that bundles the ESM source graph into one function-evaluable artifact, preserves runtime Mermaid loading, removes the fork's retired UMD/webpack packaging path, and embeds the upstream Assistant UI fonts for offline use. React remains external to that artifact and is supplied by the plugin's lexical shared runtime rather than assigned to `window` |
| Upgrade the private React runtime to React 19 | Implemented; awaiting manual validation | Updated the paired React and ReactDOM runtime to stable 19.2.8 with matching React 19 types and official JSX runtime entrypoints. The later shared-runtime checkpoint replaced private per-window package creation with one normally bundled plugin runtime |
| Repair text-to-diagram history menu | Implemented; awaiting manual validation | Persistence is working and saved chats are loaded; the body-portaled history dropdown now retains its TTD styling and stacks above the text-to-diagram modal |
| Keep body-portaled floating UI with its owning Obsidian tab | Implemented; awaiting manual validation | The fork's `ObsidianRadixPortal` keeps its body target for correct fixed positioning in popouts, but its view-owned bridge now mirrors the source Excalidraw container's layout visibility. A hidden tab hides the still-mounted floating content without clearing its canonical open state, and returning to the tab reveals the same popover |
| Resolve embeddables with platform-valid filename punctuation | Implemented; awaiting manual validation | Existing-file lookup for Obsidian embeddables now delegates path resolution to Obsidian instead of rejecting a fixed cross-platform character set, so filenames containing characters such as `?` work on operating systems that permit them |
| Audit and consolidate duplicate logic | In progress | Consolidated `updateFrontmatterInString()`, `arrayToMap()`, `wrapTextAtCharLength()`, `getLinkParts()`/`LinkParts`, `getBinaryFileFromDataURL()`, `svgToBase64()`, `getFontDataURL()`, `cropCanvas()`, `getImageSize()`, `promiseTry()`, `isVersionNewerThanOther()`, `repositionElementsToCursor()`, the internal `cloneElement()`, and `getBoundTextElementId()`; continue one independently testable helper family at a time |
| Extract the React root (Phase 7) | Implemented; awaiting manual validation | `src/view/components/ExcalidrawRoot.ts` now owns the mechanical body of the former `excalidrawRootElement()`: menu/observer mount and teardown, and the full Excalidraw prop wiring. `ExcalidrawView` keeps `excalidrawRoot`/`createRoot()` ownership and the bound-function render call; ~30 previously private members the render tree touches were widened to `public` (type-only, no logic change) following the precedent already set by `packages`/`plugin`/`excalidrawAPI` |
| Extract `MarkdownImageController` (Phase 6 item 6) | Complete | `src/view/managers/MarkdownImageController.ts` now owns the deletion queue (`queueMarkdownImageDeletion`/`processMarkdownImageDeletionQueue` + its 3 state fields) and the edit/convert trio (`openMarkdownImageEditor`, `convertEmbeddableToMarkdownImage`, `convertMarkdownImageToEmbeddable`). `ExcalidrawView` keeps all three as public delegates (called from `CommandManager`, `ExcalidrawRoot`, and `EmbeddableActionsMenu`), calls `queueMarkdownImageDeletion` from `onExcalidrawIncrement`, and reads `markdownImageController.markdownImageDeletionPrompt` from `save()` exactly where it read the field directly before. Cross-module functions from the existing `ExcalidrawData`/`MarkdownImage`/`MarkdownImageEditor`/`Dialogs/Prompt`/`excalidrawViewUtils` cycle are constructor-injected rather than imported directly, matching the `ViewLinkNavigationManager`/`ViewExcalidrawExtensionRenderer` precedent. Manual testing found no issues |
| Preserve local Markdown images across drawing copy/paste and deletion | Implemented; base copy/paste fix manually validated; follow-up pending | A local Markdown image's element metadata now takes precedence over stale ordinary-image registry entries during scene synchronization. Paste copies available back-of-note bodies into the destination before its delayed save, and loading a damaged drawing no longer erases the plugin-wide source needed by other open drawings. Deletion detection and Markdown-image classification no longer perform restoring lookups as incidental side effects. Incompatible registry cleanup occurs inside an already-authorized save and does not request `loadDrawing()` for unchanged scene files. Clean sidepanel selection changes detach the prior editor without force-saving or reloading every scene image; pending content and appearance changes retain their existing render/persistence path. The confirmation can persist **Keep** or **Delete** for future deletions, with an **Ask every time** reset in both settings UIs |
| Make local Markdown-image/embeddable conversion transactional | Complete; manually validated | Conversion is serialized, reads the current Canvas-node fragment, waits for its automatic Vault persistence only when an active edit differs from disk, and verifies a unique section before changing either the scene or note. Image-to-embeddable conversion unwraps the owned marker block before inserting the section and keeps exactly one empty level-one heading when it is the final visible boundary before commented Excalidraw data. Reverse conversion removes that complete section boundary, rejects reserved markers or over-captured headings, and commits the staged note change only after the element conversion succeeds. The sidepanel tracks the selected Markdown-image identity rather than only the stable element ID, so it clears and refreshes across retyping |
| Validate Markdown-image dependencies and preserve conversion appearance | Implemented; awaiting manual validation | Focus validation now includes directly referenced external Markdown sources even when their runtime `EmbeddedFile.mtime` was never initialized. Nested drawing cache validation uses the existing dependency traversal with non-Excalidraw vault files included, so a Markdown source change invalidates every containing drawing cache. A command forces fresh generation for one selected image or all scene images, bypassing and replacing applicable persistent entries. Markdown-image custom data remains on an intermediate embeddable and supplies the restored appearance during reverse conversion |
| Extract `ViewSceneFileManager` (Phase 6 item 5) | Complete | `src/view/managers/ViewSceneFileManager.ts` now owns the active/next loader pair, the deferred background revalidation pass and its timer, the request-coalescing queue, and the stale-image retry loop (7 state fields, 5 methods). `loadSceneFiles()` and `scheduleSceneFileDeferredValidation()` stay as public delegates on `ExcalidrawView` (external callers: `ExcalidrawAutomate.ts`'s scripting surface and `EventManager.ts`'s leaf-switch handler, neither of which needed edits). The three byte-for-byte-duplicated loader-teardown blocks in `onClose()`, `onunload()`, and `clear()` collapsed to one call each to a new `terminateActiveLoaders()` method. A previously-missed direct external read of `activeLoader` in `EventManager.ts:387` is preserved via a pass-through getter on `ExcalidrawView`. `EmbeddedFilesLoader` and the shared `addFiles()` helper (still `ExcalidrawView`-owned, since it's also used by the unrelated LaTeX-equation-editing flow) are constructor-injected, matching the `ViewExportManager`/`MarkdownImageController` precedent |
| Establish a typed Excalidraw/Obsidian host boundary | Complete | `commonObsidianUtils.ts` and `obsidianUtils.ts` no longer discover, cache, expose, or call the plugin directly. The common and Excalidraw-package adapters now own every live setting and plugin-service capability, are installed transactionally per evaluated main/popout runtime, and are independently disposed on package teardown. Missing adapters use safe defaults for optional UI/settings reads and explicit errors for Mermaid/link-suggester services. Dead active-view/AI helpers were deleted; the sole live active-view layout lookup now uses the owning component's container ref. The registered adapters are the only remaining strong plugin references inside each evaluated runtime, with package-manager-owned lifetimes. Manual validation found no issues |
| Optimize image-cache purge lookups | Implemented; awaiting manual validation | Both IndexedDB purge passes now resolve each known vault path with `Vault.getFileByPath()` instead of scanning `Vault.getFiles()` once or twice per cache entry. Cache validity, mtime, retention, deletion, and object-URL revocation behavior remain unchanged; purge lookup work is now linear in cache entries rather than cache entries multiplied by vault files |
| Preserve current PDF cache entries and make deferred cache validation lightweight | Desktop warm reopen validated; stale-dependency and PDF scale-up checks remain | Removed separator-count legacy detection because current non-transparent/no-padding PDF keys have 12 separators and were being purged as legacy while transparent SVG keys survived through an optional thirteenth suffix. Unreachable old keys now expire through the existing retention policy. Stale-first SVG hits carry their cache mtime into the deferred pass, which applies the same root/dependency-tree mtime test without reopening IndexedDB or rebuilding image payloads; only invalidated SVGs, PDF scale upgrades, and explicit external refreshes retain the full reload path |
| Remove cache-hit write amplification and redundant scene-image work | Desktop warm reopen validated; retention and clear-cache checks remain | Cache access times now live in a separate small IndexedDB store and are written once per key per plugin session, so a hit no longer rewrites its full SVG/blob payload. Initial reads share one readiness probe and no longer abandon live IndexedDB requests after 200 ms. Scene loading reuses its existing `FileId`, and Excalidraw SVG dimensions are read directly from the generated/cached SVG with the prior image-measurement path retained as fallback |
| Migrate image cache to Blob-backed v2 records | Desktop cold/warm path validated; backup preservation and mobile upgrade remain | `imageCacheV2` stores both raster and SVG payloads as Blobs with an explicit schema/payload kind plus scene inspection metadata; `imageCacheAccessV2` retains lightweight access timestamps. One atomic IndexedDB version upgrade creates both v2 stores and deletes `imageCache`/`imageCacheAccess` while preserving `drawingBAK`, avoiding an expensive legacy conversion and stale storage. Scene SVG hits use browser `FileReader` to produce the required data URL and return before SVG parsing, DOM inspection, serialization, and dimension discovery |
| Prioritize cached and direct scene assets before generated SVG misses | Desktop warm reopen validated; cancellation, popout, and mobile remain | Scene loading now treats Excalidraw cache lookup and SVG generation as separate priority tiers. Cache hits and direct vault assets finish in the first pool; Excalidraw cache misses and known bypasses such as color-mapped drawings are recorded without generating, the completed fast batch is sent to Excalidraw, and the loader yields a browser task before starting a second generation pool. Ordinary PNG/JPEG/SVG reads keep their existing order, while uncached generated drawings no longer begin early enough to prevent cached results from painting |
| Skip duplicate Excalidraw SVG normalization during scene loading | Desktop warm performance validated; ordinary SVG, popout, and mobile remain | The paired component `addFiles` API accepts an optional one-argument object carrying a non-serialized `ReadonlySet<FileId>` of caller-certified SVGs. The plugin derives that set only from embedded files whose source is an Excalidraw drawing. Those generated SVGs skip the component's base64 decode, DOM parse, serialization, and base64 re-encode cycle; legacy array callers and direct/arbitrary SVG files retain normalization |
| Investigate post-publication image decode/render latency | Pending; profile before changing behavior | The trusted-SVG bypass reduced synchronous `addFiles()` work from 12.76 seconds to 1.43 seconds, but the measured final batch still had roughly 3.2 seconds between publication and the next animation-frame callback. A future checkpoint should separate browser data-URL decoding, Excalidraw image-cache initialization, React/canvas work, and frame scheduling before selecting a fix; an animation-frame callback alone does not prove a completed paint |
| Performance baseline diagnostics (Phase 0) | Complete; instrumentation archived and removed | The runtime captures established the Phase 1A/1B priorities and supplied the acceptance evidence recorded below. The exact final instrumented checkpoint is preserved on the local `performance-refactor-1b-instrumented` branch for the future persistent-main-runtime feasibility spike. All `performanceDiagnostics` imports, counters, console checkpoint hooks, diagnostic-only callback parameters, and the `EXCALIDRAW_PERF_PHASE0` source module have been removed from the delivery branch; the historical findings remain in this plan without shipping temporary observability in the plugin |
| Share the main React/Excalidraw runtime with popouts (batch 2 checkpoint 1) | PackageManager simplification complete and lifecycle-validated | `PackageManager` now owns exactly one main-realm React/ReactDOM/Excalidraw package and one pair of typed host registrations. The strategy switch, per-window package map, fallback package, per-window evaluator, decompressed-source retention, and per-window host-disposer maps are gone. View leases still capture the real acquisition window for migration/persistence decisions and reference-count only the popout's temporary `ExcalidrawLib` alias. Custom font metrics register once with the shared runtime, while font styles remain per document. Upstream's stable `ownerDocument` boundary continues to own rendering, listeners, portals, fonts, timers, and realm constructors. This checkpoint deliberately does not change the destructive `onWindowMigrated` lifecycle, persistence handoff, React-root recreation, scene loading, or image transfer behavior |
| Bundle the shared React runtime normally | Superseded by the restored compressed runtime | Commit `39346559ced5aa349388d22954fa9a73a51f2959` established normal React bundling and remains the comparison point. Obsidian CodeScanner later reported the three ReactDOM dynamic-script creation branches that this exposed in `main.js`, so the documented compressed fallback is active again. The single shared-runtime, typed-host, owner-document, lease, migration, and persistence architecture remains unchanged |
| Define bounded drawing-state handoffs (Phase 1C.1, batch 2) | Implemented; intentionally inert | Added a plugin-owned 15-second, one-shot registry for drawing-owned migration state. Entries are validated by token, leaf, path, and file mtime; a newer registration replaces the prior payload for the same leaf; consumption removes the candidate before validation; and plugin unload clears the sole timer and every retained payload. The contract carries scene/app state, current `BinaryFiles`, explicit `ExcalidrawData` metadata, and a settled save-revision baseline, but cannot retain an `ExcalidrawView`, React root, DOM node, `Window`, listener, or package lease. `ExcalidrawData` and `ViewSaveCoordinator` expose copy/adopt boundaries for the later destination-view checkpoint. No migration path calls these APIs yet, so the validated disk-backed migration lifecycle and image loading remain unchanged |
| Adopt drawing-owned state during window migration (Phase 1C.2a, batch 2) | Complete | `onWindowMigrated()` now takes one synchronous pre-unmount scene/app/files snapshot, retains the established dirty-save snapshot and popout-safe serialized persistence handoff, and registers drawing state only after the save is settled and the old view has closed. The replacement view receives a one-shot token through its transient view state, consumes the handoff before a popout→main persistence write can intentionally change file mtime, and adopts scene/app state, current `BinaryFiles`, explicit `ExcalidrawData` metadata, text/compatibility mode, and the settled save revision. The new owner-document-bound React/Excalidraw tree is still recreated. This checkpoint deliberately retains the complete ordinary scene-file loader after initialization as a correctness fallback; skipping or narrowing work for already-transferred files is a separate measured checkpoint. Runtime validation covered dirty migration and durable reopen in both directions, destination interaction/undo, partial and complete MOC EA file transfer, and mid-load cancellation without a freeze, lost edit, fallback, or console error |
| Measure post-handoff migration stages (Phase 1C.2b, batch 2) | Complete; diagnostics removed after Phase 1C.2c | Both measured directions showed that source teardown, handoff adoption, library access, destination readiness, and the ordinary scene-file loader complete in milliseconds. Passing all 46 transferred `BinaryFiles` through `initialData.files` instead blocked Excalidraw initialization for approximately 13–15 seconds and starved the zero-delay post-initialize callback for another approximately 4.45 seconds. The ordinary loader then emitted no files and completed in 3.5–24.6 ms. This selected destination image decoding/publication—not handoff validation, disk loading, or hashing—for Phase 1C.2c; the temporary trace was removed after that checkpoint's runtime acceptance |
| Publish transferred migration files progressively (Phase 1C.2c, batch 2) | Complete; published dependency installed and runtime-validated | A migrated destination now initializes its owner-document-bound Excalidraw tree with the transferred scene but no initial files, then publishes the exact in-memory `BinaryFiles` in visible-first batches of four through Excalidraw's ordinary `addFiles()` path. A narrow fork API waits only for decoding already started by each batch; the plugin yields two destination frames before the next batch and invokes the disk-backed loader only for image IDs still absent afterward. Trusted transferred SVGs retain the existing normalization bypass. No decoded image, DOM node, `Window`, React object, data-URL cache, or unbounded new cache crosses the handoff. MOC EA now becomes interactive immediately, shows its first image within approximately two seconds, and completes in approximately four seconds main→popout and eight seconds popout→main. Dirty and mid-load transfers retained edits without slowing or destabilizing the load. The final plugin consumes the registry-published `@zsviczian/excalidraw@0.18.128`; temporary local artifact replacement is no longer involved, and all migration timing diagnostics are removed |
| Complete upstream cross-document runtime ownership | Upstream PR #11997 open; final code review confirms the Obsidian paths | PR #11997 now includes the original owner-document font, tooltip, image, and animation fixes plus Márk's follow-up work: the current item font is prewarmed in the editor document, tooltip/hyperlink ownership no longer becomes stale across concurrent editors, hyperlink timers/listeners follow the owning window, and animation slots are instance-owned. Stacked PR #12018 retains those fixes while replacing the narrow image factory with the broader render-host contract. The current fork still carries the accepted local checkpoints until the upstream work is merged and adopted through a published fork dependency |
| Track upstream render-host abstraction (#12018) | Final head `ab6f203e9` satisfies the Obsidian shared-runtime/multi-window contract in code review; integration smoke test remains | `RenderEnvironment` supplies canvas, image, and path factories. A process-wide default serves detached/headless callers, while each mounted `App` derives a stable environment from its own `ownerDocument`/`ownerWindow`; explicit environments take precedence and host-object caches are keyed weakly by environment identity. The public prop is forwarded to `App`, and `App.updateImageCache()` uses the App environment. Text metrics, freedraw paths, rendering, exports, image decoding, and window-bound throttles now follow the appropriate scoped environment. This is compatible with one evaluated Excalidraw runtime hosting concurrent main-window and popout Apps, so the plugin must not call `setRenderEnvironment()` to follow focus. Final acceptance still requires merging into the fork, publishing/installing the exact package, and running the focused plugin tests below |
| Coalesce restored-view stencil-library initialization (batch 2 checkpoint 2) | Complete | Simultaneously restored main and popout views now share one in-flight vault-library load. The loader constructs an isolated item/source snapshot and publishes it atomically only if no vault invalidation occurred while files were being read; an invalidated load is discarded and retried. This preserves the existing plugin-global library cache and persistence behavior while preventing concurrent startup callers from clearing/populating the same map and reporting every item as a duplicate. The maintainer validated restored main/popout startup and library mutation with no new issue |
| Make shared-runtime editor instances owner-document-aware (batch 2 spike checkpoint 2) | Accepted upstream and merged into the fork; focused popout behavior validated | Excalidraw now exposes the optional stable `ownerDocument` host prop upstream and derives the owning window from it for editor DOM, listeners, realm constructors, fonts, WYSIWYG, portals, and related browser APIs. The plugin continues to pass each view's actual document through its root. The fuller fork-only spike was preserved in recovery stashes and then removed before merging upstream PR #11974, avoiding permanent fingerprint and merge churn. Conflict resolution retained only existing Obsidian-fork behavior plus five owner-realm conversions on fork-only `App.tsx` lines that upstream could not modify. The maintainer confirmed the shared runtime works well in a popout; the tray-menu tooltip ordering remains a separate pre-existing z-index issue. PackageManager simplification, migration state handoff, MOC EA, and memory work remain separate follow-up checkpoints |
| Explicit package/window runtime ownership (Phase 1A.1) | Ownership behavior validated; retained-heap investigation pending | `ExcalidrawView` now acquires an idempotent package lease that captures the package's owning window before any DOM migration. `PackageManager` reference-counts view leases per window, deletes a popout runtime after its final lease is released, and keeps the main startup/fallback runtime pinned. Five measured main↔popout round trips kept `packageWindows` bounded at 1–2 and produced five matching popout package creations/deletions. A two-view popout test then confirmed that the first close retains one lease and a usable sibling while only the final close deletes the runtime. Forced-GC heap nevertheless remained at the Phase 0 failure level, so deleting the map entry is necessary but not sufficient to release the retained runtime graph |
| Use explicit window ownership in package and performance diagnostics | Complete | Removed every `globalThis` reference from runtime source. `PackageManager` now compares package windows with the plugin bundle's main `window` directly, matching its existing lease logic; its `setPackage()` parameter was renamed from `window` to `win` to avoid shadowing that owner. Phase 0 diagnostics now read main-window local storage/performance and install the manual checkpoint on a narrowly typed `window`. These are lexical equivalents in the plugin's main bundle realm, preserve plugin-global diagnostic aggregation and main/popout labels, and satisfy Obsidian's popout-safety scanner without hiding the references in Rollup |
| Release individually removed Canvas nodes (Phase 1A.2) | Complete | `CanvasNodeFactory.removeNode()` now removes the map entry by its canonical Excalidraw element ID with a node-identity guard, and falls back to an identity lookup for compatibility with callers that omit the ID. Runtime validation confirmed individual removal `7→6`, undo recreation to 7, linear teardown to zero, a zero-node final purge, and complete close lifecycle with no console errors |
| Bound scene-file loader stalls (Phase 1A.3) | Complete for the observed failure scene; forced-timeout branch not triggered | Each scene-file task pool now has a 30-second inactivity watchdog reset whenever a task settles. A stalled pool records `terminalState=timed-out`, terminates remaining work, and guarantees exactly one final callback so the view releases `activeLoader` and advances its coalesced next request. Completed, externally terminated, depth-limited, and unexpected-failure paths also expose a terminal state. Missing-vault-file retries retain the existing 30-attempt bound but now whitelist only those missing file IDs; URL/local-link entries cannot turn recovery into repeated full-scene reloads. The prior 169-file SYL failure scene completed with all 169 files in 7.51 seconds; its three initially unresolved entries were external/local rather than missing vault files, and no loader remained active or stalled. The 46-file MOC EA regression scene and a subsequent forced save also completed normally |
| Decouple blur persistence from scene-file refresh (Phase 1B.1a) | Complete | The public `forceSave()` facade keeps its historical save-plus-scene-refresh behavior for scripts, manual save, and recovery callers. Its implementation now delegates to a private policy method, and only the window-blur path selects persistence without `loadSceneFiles()`. Runtime validation confirmed that blur persisted the edit with `refreshSceneFiles=0` and no blur-attributed scene-file request, while manual titlebar save retained `refreshSceneFiles=1` and its matching scene-file request. Disk serialization, backup scheduling, autoexport policy, embed-update notification, busy-save handling, active image/embeddable guards, and public method arguments remain unchanged |
| Linearize save synchronization and metadata lookup (Phase 1B.2a) | Complete | Save synchronization now indexes current linked non-text and text elements in one scene pass instead of filtering the full scene once per stored link/text entry. Markdown metadata generation builds a unique-ID index once, retaining the previous exactly-one-match rule for text-element links. Binary-file cleanup uses `Set<FileId>` membership in both the view snapshot and embedded-data registries. Map iteration and serialized section ordering, first-match behavior, save APIs, scene mutation ordering, compression, and persistence policy are unchanged. MOC EA testing exercised deletion cleanup, linked-text/image persistence, classification fallback, loader completion, and Canvas teardown. A Sidecar-off SYL run at the original 3,654-element/1,734-text/169-file scale reduced average synchronization from 183.96 ms to 37.20 ms and metadata generation from 76.44 ms to 2.60 ms. Coherent snapshot plumbing and mutation-sensitive duplicate-image grouping remain separate checkpoints |
| Index image elements by current file ID during save synchronization (Phase 1B.2b) | Complete | `syncFiles()` now builds its image list, original file-ID iteration snapshot, registry-membership set, and `FileId → image elements` groups in one scene traversal. Duplicate splitting keeps the historical original-ID iteration order and newest-element comparator while moving each reassigned element between live groups, so later duplicates see only elements that still carry the original ID. The final scene-file/Mermaid classification pass reads the same mutation-aware groups rather than filtering the full scene once per binary file. Registry rules for ordinary embedded files, equations, Mermaid, Markdown images, hyperlinks/local links, and fresh pasted images are unchanged. Runtime testing split three ordinary duplicates of one equation into three durable registry entries, then removed one cleanly. Sidecar-off SYL synchronization fell from the Phase 1B.2a 37.20 ms average/52.10 ms maximum to 15.50/19.60 ms |
| Reuse one coherent save snapshot through synchronization and serialization (Phase 1B.2c) | Complete | Each actual save now captures app state, the scene, selected-element IDs, and deleted elements once. Synchronization consumes the selected IDs from that app-state capture; a synchronization-triggered `loadDrawing()` and Markdown serialization consume the same deleted-element set; serialization consumes the same scene object that synchronization updates. The public `getScene()` and `prepareGetViewData()` signatures and fallback behavior remain unchanged through private helpers. The popout/view-unload workaround deliberately retains its second serialization call and delayed vault write, but both serializations now use the same save-owned snapshot. Compatibility-mode saves also serialize that one snapshot. Runtime validation covered the mutation-sensitive equation split, popout delayed-write workaround, deleted-element cleanup, compatibility serialization, and same-scale SYL save/reopen. The observed inline-link-suggester interruption was traced to the pre-existing body mutation observer saving when the suggester mounts, outside this snapshot checkpoint |
| Coalesce drawing-backup persistence by vault path (Phase 1B.3a) | Complete | The main-window-owned `ImageCache` now delegates delayed drawing backups to a plugin-global `BackupPersistenceQueue`. Each path retains at most one active IndexedDB transaction and the latest trailing payload; a new queued payload replaces an obsolete one while preserving the existing 50 ms post-save delay. Backup writes now resolve on transaction completion rather than request scheduling. Rename flushes queued data before moving the backup key, deletion and backup-cache clearing cancel queued data after any active transaction settles, and plugin unload drops timers/references without starting new writes. Image-cache clearing remains independent. Save diagnostics distinguish scheduling, coalescing, and completed physical writes. Runtime validation covered popout/main timer ownership, two completed IndexedDB transactions, rename/save/reopen, deletion, and package/loader lifecycle. Timing-sensitive replacement, trailing-write, flush, and pending-cancellation branches are covered by the deterministic queue harness. Autoexport policy and general save-reason semantics remain separate Phase 1B.3 checkpoints |
| Make save side-effect policy explicit (Phase 1B.3b) | Complete | The public `save()` and `forceSave()` facades retain their signatures and behavior while delegating to private policy-aware implementations. A force-save policy now independently states whether to refresh scene files and whether to run save-time autoexport; save diagnostics carry the originating reason and selected autoexport policy through request, export scheduling, and completion. The window-blur path remains persistence-only with respect to scene-file loading, but deliberately retains SVG/PNG/Excalidraw autoexport and `onTriggerAutoexportHook`: repository documentation promises autoexport each time a drawing is saved, so the handoff's contract exception applies. Runtime validation confirmed that blur persisted and autoexported without a scene-file refresh, manual save retained both behaviors, and close/reopen restored all edits |
| Extract view save coordination without changing semantics (Phase 1B.4a) | Complete | Added a view-scoped `ViewSaveCoordinator` that owns the existing public-save and force-save routing, explicit side-effect policies, dirty-state transitions, autosave timer/function, and teardown/navigation force-save orchestration. `ExcalidrawView` retains compatibility delegates and its `TextFileView`-bound serialization/disk-write body; the externally accessed `autosaveTimer` and `autosaveFunction` properties remain available through accessors. The shared save/autosave/dirty semaphores, timer intervals, busy-wait limits, notices, Excalibrain unload exception, blur/manual policies, loader refresh behavior, and close ordering are mechanically unchanged. Runtime validation covered autosave, manual and blur force-save policies, main↔popout migration, teardown persistence, runtime deletion, and durable reopen with all five edits. Revision tracking, in-flight coalescing, and `flush()` remain the separate Phase 1B.4b checkpoint |
| Preserve edits made during persistence with revision/coalescing semantics (Phase 1B.4b) | Complete; dirty-signal correction awaiting manual validation | `ViewSaveCoordinator` advances a monotonic current revision from actual element increments, explicitly tracked drawing app-state changes, and existing explicit dirty calls; selection-only history increments no longer mark the drawing dirty. Each save request records its revision and advances the saved revision only after persistence, an unchanged terminal result, or the established view-unload scheduled-write handoff. One save loop owns at most one active request and one merged trailing request. Edits during synchronization/compression remain dirty and update that trailing request; an overlapping request already satisfied by the active revision is discarded without reaching the old `save.skipped` path. Manual force-save busy/notice behavior remains compatible. `flush()` waits for the loop and force-persists any revision still dirty before close or migration; the Electron delayed view-unload write remains intact. The original runtime validation on SYL exercised a manual save followed by edits during compression, continued editing across successive trailing saves, final convergence to the newest revision, immediate close/reopen, and the inline `[[` regression. The corrected dirty-input policy requires the focused 2026-09-02 validation recorded below |
| Clarify persistence lifecycle names | Complete | Renamed only private state, request fields, parameters, and locals in the persistence/synchronization hot path: save requests now express own-write suppression, forced persistence, and same-file guard bypass; prepared serialization, TextFileView load identity, reload fallback, incoming data, merged elements, metadata application, and reload file IDs have explicit names. `executeSaveRequest()` replaces the ambiguous private save-policy method name. Internal autozoom callers use `suppressAutozoomOnce()`, while the historical public `preventAutozoom()` remains as a compatibility delegate. `ViewSemaphores.preventReload`, every timer, save argument position/default, await boundary, side-effect policy, and branch condition remain unchanged pending the later ownership refactors. Focused manual validation passed |
| Introduce semantic persistence/lifecycle accessors | Complete | `ViewSaveCoordinator` now exposes `isSaveInProgress` and `isBusy` while retaining the existing semaphore-backed definitions. `ExcalidrawView` exposes lifecycle, same-file edit, save-state, and own-write suppression operations. `FileManager`, `EventManager`, and `MarkdownImageEditor` no longer inspect or mutate `ViewSemaphores` directly. Each replacement preserves the former Boolean expression exactly; `EventManager` deliberately uses the narrower `isClosing()` query rather than adding migration rejection, and `isSaveInProgress` remains broad until persistence and synchronization ownership split in the next behavioral checkpoint. Focused manual validation passed |
| Split persistence and synchronization ownership | Complete | `ViewSaveCoordinator` is now the sole internal reader/writer of the compatibility `saving` field and brackets each queued persistence request itself. `synchronizeWithData()` uses a separate view-local `isSynchronizing` state. Existing mutual exclusion, busy checks, reload/unload waiting, and the three-second dropped-sync policy remain in place using the two explicit states. The synchronization-only `setDirty()` rejection is removed, so a merged scene that preserves newer local content can always advance the document revision and remain dirty for autosave/flush. Focused manual validation passed; the pending-latest synchronization improvement remains a separate checkpoint |
| Retain one pending latest external synchronization | Complete | `FileManager` now signals the modified `TFile` to the view and returns instead of reading, parsing, or retaining a waiter for event-time drawing data. Each view owns one active synchronization loop plus one `pendingExternalSyncPath` marker. The loop waits without a three-second loss boundary and only while an individual save or earlier synchronization actively owns the view. Between an active save and any trailing save, `ViewSaveCoordinator` gives the pending latest-state synchronization one turn; any resulting dirty revision folds into that trailing save instead of being starved by continuous local edits. The sync loop resolves the current file and reads/parses the latest Vault text only after acquiring ownership. Modify events received during that work re-arm the same marker, causing one latest-state reread. Same-file editing suspends rather than discards the marker, so synchronization resumes when editing ownership and its grace period end. Modify handling excludes the `ExcalidrawLoading` placeholder, which shares the drawing view type without the initialized view contract. Autosave resumes only after the pending marker is drained; lifecycle invalidation, file navigation, or runtime loss cancels work that no longer belongs to the view. Focused large-scene two-view validation passed |
| Narrow own-write suppression to the actual write | Complete | Large-scene serialization no longer arms `preventReload`. The prior reset timer and Boolean are cleared before `prepareGetViewDataFromSnapshot()`, then suppression is armed immediately before the live `super.save()` write and its cleanup timer is established immediately after that write resolves. A failed write clears suppression. Migration handoff and detached unload branches do not arm a live-view reload guard because they do not perform a live `TextFileView` write. This removes the multi-second compression window while leaving content-aware expected-write matching as the next small stage. Focused sustained alternating-edit validation passed |
| Match own-write echoes by prepared content | 5b.4 observation implemented; runtime evidence pending | The maintainer confirmed that restored 5a works, `CaptureUpdateAction.NEVER` resolves dirty ping-pong, and committed 5b.2/5b.3 routing and save ownership pass their focused gates. Traces prove residual divergence is caused by stale post-save Boolean suppression. The temporary 5b.4 classifier now observes exact successful/accepted/pending/failed/handed-off/different content and newer local revisions, but the Boolean still solely determines behavior. Validate the candidate decisions, then enable them only at the coalesced read boundary in 5b.5. Full convergence remains the final 5b gate |
| Replace same-file editing Boolean with view-local ownership | Implemented; revised force-save validation pending | `SameFileEditGate` tracks idempotent Canvas-element and Markdown-image-controller owners plus independent release grace records using the established two-second duration. Reacquisition and stale callbacks cannot clear newer or unrelated ownership. Blocked drawing modifies retain the existing latest-state synchronization marker. Migration refreshes its Markdown envelope after synchronous unmount when that pending path is invalidated. A same-file save initiator may now reconcile pending Vault state through only its own owner record before force persistence; other owners still block, and an actively edited Markdown-image source is preserved while other incoming elements merge. Accepted synchronization advances the raw source envelope. Markdown-image reload clear/re-arm workarounds are removed; viewport, raw-file, and public no-argument compatibility behavior remain intact |
| Persist dirty window migrations before source teardown | Complete | `onWindowMigrated()` now marks migration and terminates view loaders before closing the old view. It synchronously captures the coherent scene, deleted elements, files, app-state subset, and selected-element IDs while the source API is valid, then unmounts the source React root before the first asynchronous synchronization/compression step. Main→popout may persist through the stable main realm. Popout→main performs no final drawing-file write from the source callback: it registers only serialized drawing text and stable leaf/path identifiers in a bounded 15-second, one-shot plugin manager; the replacement main-window view consumes and persists that text before parsing it. No view, DOM node, Window, React runtime, or package lease crosses the boundary. The migration callback owns the single teardown flush; later generic `onClose()` and `onUnloadFile()` safeguards skip their redundant migration saves. Retired sources reject blur-save side effects and vault-modify synchronization after unmount. Runtime validation confirmed dirty migration in both directions without freezes, lost edits, unusable replacement views, or Excalidraw console errors; close/reopen confirmed durable persistence. Ordinary autosave, manual save, file navigation, public facades, and the existing delayed non-migration unload workaround remain unchanged |
| Cancel image-loading work across runtime teardown | Complete | Rapid migration before MOC EA finished loading exposed one non-fatal `null.scheduleAction` rejection. A progressive `addFiles()` call had already started component-owned image decoding when the old runtime unmounted; the fork's Obsidian teardown nulled its store before that decode resumed. The plugin now cancels its deferred initialization callback, rejects loader work unless the initiating API identity and file path are still current, and fences `addFiles()` immediately before publication. Published fork version `0.18.127` stops a completed decode from touching store/scene state after `componentWillUnmount()`. Migration still unmounts before its first await; it never waits for image completion. No persisted data, file format, batching size, or public API changed. Repeated rapid MOC EA migration attempts with edits before image completion preserved all data and did not reproduce the console rejection; the plugin's installed production and development artifacts exactly match the locally validated fork build |
| Restore progressive live-view image presentation | Complete; deeper warm-cache work parked | The live view now prioritizes image file IDs intersecting the initial viewport and publishes loaded assets in batches of at most eight, allowing the owning window two animation frames between immediately available batches. Export, automation, and deferred-validation loaders retain their existing unbounded collection behavior. MOC EA displayed its first image after about one second in the settled run and completed after about eight seconds; the startup-contention run displayed the first image after about four seconds and completed after about ten. Panning remains choppy while loading because later `addFiles()` calls still block for up to 346 ms and individual cached SVG materialization waits reached 1.25 seconds. Do not broaden this checkpoint into image-payload caching; profile and address warm-cache materialization only after the window-runtime migration direction is settled |
| In-memory popout migration handoff (Phase 1C) | Reverted and parked | The drawing-state handoff registry and ImageBitmap prototype were removed from the Phase 1A/1B delivery branch. Although state parsing and destination runtime initialization were fast, publishing transferred bitmaps through the newly created destination runtime blocked for roughly 17 seconds and drove heap use to roughly 2.19 GB; repeated MOC EA moves could freeze Obsidian after Electron destroyed the source window. The rejected work remains recoverable in local archival branch/stashes, but no fork API or plugin runtime dependency from that experiment is part of this checkpoint. A future branch should first spike whether one persistent main React object can create fresh roots across main/popout documents while preserving event, portal, observer, and owning-document behavior; only evidence from that spike may justify simplifying or removing `PackageManager`. Begin with small drawings before returning to MOC EA migration or drawing/image state transfer |
| Distinguish real modal opens from inline suggestion portals | Complete | `ObserverManager` now saves dirty drawings for real Obsidian modals in both the main workspace and popouts while excluding inline suggestion portals. Popout traces proved the observer was correctly bound to the destination document but the shared `instanceof`-based element guard rejected its mutation nodes. Modal classification now uses a local realm-independent node check, scans every direct body addition and its subtree for `.modal-container`, and retains the observed destination view rather than looking it up again during the callback. Same-leaf replacement initialization rebinds the observer because window migration may not emit `active-leaf-change`. Production observation remains limited to direct body child additions; the temporary subtree/attribute observer and all modal diagnostics were removed after validation |
| Stabilize known Excalidraw-file classification across metadata-cache refresh | Complete | Same-tab back navigation can begin loading a parent drawing immediately after its embedded child drawing finishes saving. During that interval Obsidian's metadata cache can temporarily lack the child's frontmatter. `PluginFileManager.isExcalidrawFile()` now treats parsed frontmatter as authoritative when present and otherwise falls back to the manager's existing set of previously confirmed Excalidraw files. Runtime validation reproduced the cache gap, exercised the fallback during both parent parsing and embedded-file loading, and immediately rendered the updated two-circle child correctly. The metadata `changed` event removed the remembered classification after deliberate frontmatter removal; the file then rendered as ordinary Markdown and no further fallback occurred. No vault reread, delay, retry, or navigation behavior was added |
| Defer vault-wide inline link suggestions until invocation | Implemented; awaiting focused runtime validation | `InlineLinkSuggester` now starts with no file-link candidates and takes its existing one-per-editor snapshot only when the caret first enters an active file wikilink after `[[`. Merely entering or editing ordinary text no longer calls Obsidian's synchronous full-vault `metadataCache.getLinkSuggestions()` filter/sort path. Heading, block, frame, clipped-frame, tag, alias, insertion, and popout behavior retain their existing paths; explicit refreshes remain no-ops until the lazy snapshot exists. Fixes [#2907](https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/2907) |
| Consolidate EA script compilation and lifecycle ownership for 2.27 | Implemented; automated validation complete, focused runtime validation pending | `ScriptEngine` now shares only compiled code for unchanged script files, with vault-event/stat invalidation and in-flight compilation coalescing. Manual, plugin-startup, view-autostart, sidepanel-restore, sidepanel-reload, and drawing-onload triggers retain distinct EA ownership. Automatic attachment is deduplicated per script path/view without restricting manual re-entry. The plugin startup script now uses ScriptEngine with the plugin-global EA, and every EA exposes synchronous `registerCleanup()`. Slideshow and Mindmap Builder remain compatibility canaries rather than migration targets |
| Remaining view phases | Parked | `MarkdownImageController` and `ViewSceneFileManager` are both closed (user-confirmed manual testing, no issues). The Phase 7 React-root extraction (`ExcalidrawRoot.ts`) was never explicitly re-confirmed after its own checkpoint note was written and should be the first thing re-validated if this plan resumes. `ViewInteractionController` (hover preview + pointer/key handling) was explicitly declined by the user for now and remains the last Phase 6 controller candidate if resumed. Phase 8 (converting the extracted React root to TSX) should follow only after the React-root checkpoint is confirmed closed. See "Parked: next steps if resumed" |

### Upstream cross-document host contract: PRs #11997 and #12018

This dependency may remain unresolved across several upstream release cycles.
The integration must therefore preserve the following context independently of
the current conversation and of either PR's temporary implementation details.

#### Required Obsidian architecture

- The plugin bundles one private React runtime and evaluates one Excalidraw
  runtime. Multiple independent `App` instances may be mounted concurrently in
  the main document and in one or more popout documents.
- Every mounted editor receives its stable `ownerDocument`; its `ownerWindow`
  is derived from that document. A view migration synchronously destroys the
  source React root and creates a new destination-owned root. The existing
  `App` is never moved between documents.
- DOM nodes, events, observers, timers, fonts, portals, `Image` instances, and
  canvases retained by an editor must belong to that editor's document/window.
  A mutable process-global "current window" cannot represent concurrent Apps
  and must not be changed as views gain focus.
- The process-wide render environment is appropriate only for detached calls
  that have no mounted App (including headless/server callers). App-owned work
  must use an instance- or call-scoped environment derived from the requesting
  editor.
- Destroy/recreate what belongs to the Window; transfer what belongs to the
  drawing. Do not retain a React tree, decoded DOM image cache, in-flight image
  promise, DOM node, or Window across migration.

#### Upstream state audited on 2026-09-01

- [PR #11997](https://github.com/excalidraw/excalidraw/pull/11997) is open
  against upstream `master`. Its current branch includes generic
  cross-document handling for fonts, ordinary and hyperlink tooltips, scene
  images, owner-window animation scheduling, and per-instance animation keys.
  Márk's additions prewarm the actual current-item font rather than always
  Excalifont and replace process-global tooltip/hyperlink ownership with
  editor-owned lifecycle state. These changes directly benefit simultaneous
  main/popout editors and popout teardown.
- [PR #12018](https://github.com/excalidraw/excalidraw/pull/12018) is stacked
  on #11997 rather than directly on `master`. At audited head
  `ab6f203e9d5473a6b5717ee6580ccfbecbe5b897`, it introduces
  `RenderEnvironment` with `createCanvas()`, `createImage()`, and optional
  `createPath()`, a global default for unscoped/headless operations, explicit
  per-render overrides, and an App environment derived from
  `ownerDocument`/`ownerWindow`. Canvas, image, text-measurement, freedraw,
  export, placeholder/link-image, and render-cache paths are routed through
  this contract. Environment identity and backing-store scale are part of the
  cache isolation strategy.
- The narrow `createImage` argument in #11997 is an internal bridge used by
  `App.updateImageCache()`; the plugin does not call it. It may disappear once
  the broader contract replaces it, but the behavior it provides—creating the
  retained scene-cache image in the requesting App's window—must remain.
- `blob.ts` currently uses the global/default environment for the transient
  dimension probe during image insertion. The retained App image is decoded
  again through the App-owned path. This has not caused an observed Obsidian
  failure, but popout image insertion remains a required integration test.
  App-triggered canvas export now passes its per-instance environment;
  standalone `exportToSvg()`/`exportToBlob()` calls remain detached operations
  and can use their explicit/default environment.

#### Final code-review conclusion at the audited head

The two functional gaps found at the earlier `b3e4cf963` head are resolved:
`ExcalidrawBase` forwards the public `renderEnvironment` prop to `App`, and
`App.updateImageCache()` creates retained scene images through
`this.renderEnvironment.createImage`. A focused public-prop test exercises the
supplied canvas and image factories. Further changes isolate text measurement
with environment-keyed weak caches, create freedraw paths through the
environment, and make static-scene throttles track the canvas's current owning
window so teardown or adoption does not leave callbacks in the source realm.
Upstream CI is green at this head.

The generic test describing inference when `ownerDocument` is omitted remains
less decisive than its name because the wrapper still has a module-document
default. This is not an Obsidian blocker: the plugin always supplies each
view's stable `ownerDocument`, and the explicit-document and explicit-
environment paths needed by the plugin are covered. Confirm this scoped code
review separately from runtime acceptance; the latter occurs only after the
final upstream work is merged into the fork and installed in the plugin.

#### Adoption and acceptance when upstream settles

1. Merge the final upstream commits into `@zsviczian/excalidraw`; remove only
   fork deltas that are genuinely superseded. Preserve and line-fingerprint
   fork-only highlighter, Obsidian WYSIWYG, host-adapter, and other
   Obsidian-only ownership paths.
2. Prefer continuing to pass only the stable `ownerDocument` from the plugin
   and let upstream derive the App environment. Pass an explicit
   `renderEnvironment` only if the final API requires it; never configure the
   process-global environment per active view.
3. Rebuild/publish the fork, install the exact published version in the
   plugin, and rebuild before treating the integration as complete. Do not
   commit a plugin dependency on unpublished local artifacts.
4. Run one focused concurrent-editor test with an image and linked element in
   both main and popout windows; verify image decoding, link icons, ordinary
   tooltips, hyperlink tooltips, click/Escape behavior, and closing one editor
   without hiding, retaining, or breaking the other editor's UI.
5. Run one blank/new popout test using the selected current-item font, one
   popout image-insertion test (the `blob.ts` probe), and SVG plus blob export
   from both main and popout editors.
6. Run one dirty main→popout→main migration, including migration during
   progressive image loading, and recheck the maximized-popout hand and laser
   tools. The source root must still unmount before the first await, no edit may
   be lost, and no source-window callback may survive teardown.
7. Re-run the bounded package/runtime and forced-GC check. Environment-keyed
   weak caches and tooltip/timer ownership must not retain a destroyed popout
   after its last view closes.

### Action log

- 2026-11-29 — Visual Resources review (#3074). Share discovery input between the settings tester and the gallery, and reuse bounded scene inspection for curated frames. A render pass reuses dependency stamps across cards from the same drawing. Keep collection identity and orphan removal in one place, and cancel queued collection writes or framework continuations when their plugin instance retires. Interactive creation retains the template and explicit-data contracts.
  - Validate rule matching, collection replay and retirement, and interrupted catalog installation with focused source tests. Use the isolated Windows vault to check choosing and dismissing a framework, unloading with its dialog open, reconnecting cached frames and linked assets, staging SVG actions, and popout drops. Physical mobile browsing and independent-device collection edits still require their own coverage.

| Date | Action | Outcome | Validation |
| --- | --- | --- | --- |
| 2026-12-27 | Final A1–A6 and B1–B3 acceptance | All nine approved changes retained. Production JS 4,674,071 bytes (+173), CSS unchanged. Full test-vault artifact hashes agree with the installed-package production build. [Results and commit map](docs/PluginOptimizationPlan.md). | Clean cb75e647 passed all 1,417 portable and 549 native checks, including all 545 required native IDs. No unexpected console errors, missing or blocked cases. All 40 emulated profiles and cleanup passed. Physical mobile and macOS remain unverified. |
| 2026-12-27 | Measure odd device breakpoints at 150% display scaling | A requested 599 px viewport measured 599.333 px in the renderer. Paired 2× test-window zoom with half-scale input and viewport transport for odd boundary dimensions. Retained exact editor, input, and native-mode checks. | One viewport test failed before and all five passed afterward. All 12 live breakpoint cases passed. All 545 required native IDs now have passing results for the same production hash across initial and focused reports. The initial combined run remains recorded as failed. |
| 2026-12-27 | Desktop and mobile test ownership | Match the installed desktop editor’s shared bottom-left region and relocated Tray menu. Use the actual modal backdrop on phones, retain one-click switching in ordinary menus and size the test scroller before opening the Tools panel. | Control minimap passed at the original 59f8a1ef build. On 5e66feb8, 53 focused desktop cases passed, both phone and tablet frame modes passed and all four touch profiles passed on repeat. |
| 2026-12-27 | Native font, LaTeX and minimap fixture lifetimes | Map the five new SystemFonts cases, restore the font-query fixture on the live Settings window, and wait for the real LaTeX view and minimap footer before interaction. Keep the original permission, hit, paint, focus and placement checks. | 130 focused checks passed on the integrated production build. Live LaTeX and Escape passed, full run pending. |
| 2026-12-27 | Native Escape regression after migration | The original build reproducibly swallowed Escape in the surviving main document, including after plugin reload. A probe traced stopPropagation to the original CustomEmbeddable handler at main.js 42:817169. The original document failed delivery after migration and the fresh document passed it. The new assertion checks delivery at the target, alongside editing behavior in both windows. | opt-before reproduced four expected failures. opt-after passed 26 checks, including the SVG suite with 1,988 installed icons. The first combined run shared a document with the old listener and failed three Escape workflows. escape-before identified the leaked listener. Repeat in a verified clean renderer. Mobile frame controls must be above the bottom sheet. |
| 2026-12-27 | Mobile test setup and settings guard | The original desktop profile hit a late settings event and two local-font timeouts. Emulated phone checks lost a reload receipt and hit a menu over the Area button. Center the toolbar before opening the menu and let the receipt settle before the same renderer reload. Preserve real touch, identity, persistence, error and cleanup assertions. | Control desktop 263 passed and 2 failed before the interruption. The first combined portable run timed out in the unchanged fork browser text case. Complete unchanged retry 1,405 passed. With the settings guard, 1,410 portable cases passed. The mobile fixture adjustment passed 1,023 fast checks. Production JS 4,674,007 bytes (+109) and unchanged CSS. |
| 2026-12-27 | Integrated A1–A6 and B1–B3 | The new --optimizations selection covers the command, drawing, picker and PDF scenarios. Core and full profiles require their case IDs. The product build is 4,673,954 bytes, up 56 bytes (0.0012%). CSS is unchanged. | All 103 focused source and bundle checks passed. Inventory and feature registries verified. The unchanged product passed 1,339 portable cases. Full candidate and host evidence follows separately. |
| 2026-12-27 | B2b · Encode PDF PNGs using FileReader | Reuse blobToDataURL for PNG renders and cache hits. Keep the binary fallback for atypical MIME types. With identical seeded PNG bytes and five timed samples after warm-up, the 3,607,456-byte median fell from 152.8 to 13 ms in headless Chromium. A repeat gave 214.9 vs 18.3 ms. This measures encoding only. | The new path check failed before. All 23 PDF, MathJax and bundle checks now pass, including byte, scale, MIME and cache checks. Production build and loader lint passed. 4,673,903 bytes (+21 for this step). |
| 2026-12-27 | B2a · Release PDF canvas buffers | Reset each source after its crop copy and each output after its last consumer, including cancellation or encode failure. | Seven failures before, all 16 PDF cases passing after. Production 4,673,882 bytes, 23 focused and bundle checks passed, loader lint clean. Native PDF and physical iOS memory verification pending. |
| 2026-12-27 | A6 · Limit MathJax style retention | Retain only the latest main-document glyph revision. Overlapping callers still receive their own stylesheet and font bytes. | The 100-revision test fell from 100 entries to one. Production build 4,673,909 bytes, 52 focused and bundle checks passed, loader lint clean. Native main/popout formula checks added for paired verification. |
| 2026-12-27 | [Plan plugin optimizations](docs/PluginOptimizationPlan.md) | Audited plugin `11de891b`. The production asset pool and Canvas handler are already shared. The plan records independent changes, regression risks, acceptance tests and deferrals. | Baseline production build, syntax, 5 bundle checks and 122 focused tests passed. Inventory and feature mapping checks passed. In-memory probes measured work and reproduced lifecycle gaps. Native validation and implementation await agreement. |
| 2026-12-26 | Compact production data and share imports | The baseline at `99267c3a` was 5,179,434 bytes. The paired build is 4,650,291 bytes, saving 529,143 and leaving 592,589 under the 5 MiB limit. The paired fork also packs both font binaries, shared locale data and CJK ranges and reuses Pica. Retain all language entries, the public color methods, release history and offline assets. | The production build and 17 focused checks passed on Windows. The new tests compare restored source data, translations, color methods, spline operations and CSS parsing. They also exercise the shared asset pool and Canvas crop and annotation commands. The eight stroke conversion tests use the same renderer as production. The fork handoff uses local artifacts pending a package release. |
| 2026-10-23 | Repaired PR #472 published-package host type drift | The four-artifact merge test retained installed 0.18.143 declarations and missed the later 0.18.144 UI-type change. Derive the plugin package-host adapter, protocol/registration and public loadMermaid declarations from published fork types. Add a real consumer contract test as npm prebuild, preserving the maintainer's existing dependency edits. No fork/Extras runtime, settings, public service or scene changes | Contract test fails before and passes after; all 621 installed declarations/runtime files match the lockfile-verified 0.18.144 tarball. Production/library builds have no Mermaid type error; development retains five baseline TS7006 diagnostics. Fourteen fork Mermaid/host tests and 15 bundle/harness checks pass. Windows real-Extras declined-service retry, offline conversion, editable source, main/popout preview, shared parser and byte-preserving save/reopen pass with final clean errors/fixtures. Initial directory cleanup probes failed; final file-only probe passes. main.js 4,985,148 bytes, 257,732 bytes headroom. Highest risks to check separately: enabling/declining Extras and retry, cold startup/restored popouts, macOS/Linux and physical mobile. No whole-product zero-regression certification or new publication |
| 2026-10-13 | Wrapped reported errors after review of PR #2997 | Added one class to the error block and a scoped pre/code stylesheet rule using widely supported wrapping properties. This fixes the reported horizontal scrolling while preserving full text and explicit newlines; no inline styling, parser, recovery, or localization behavior changes | Production build passes with the established 16 circular reports; dialog lint and diff checks pass. Windows `excalidraw-test` layout validation used long spaced text, a newline, and an 800-character token. Main-window and fresh-popout error blocks had scroll width equal to client width at both 514 px and 274 px content widths; complete text was preserved. Malformed-file identity, unchanged fixture bytes, uncaught-error buffer, and cleanup also passed. Report: `tmp/drawing-load-wrap-runtime-report/report.json`. Bundle: 4,954,592 bytes, 288,288 bytes headroom. Hosted CodeScanner cannot be invoked through available local tools or PR checks and remains pending; physical mobile and restored-popout restart checks remain manual |
| 2026-10-13 | Implemented the accepted warning UX in draft PR #2997 (#2995) | Added `DrawingLoadErrorInfo` and small presentation factories at the Markdown load-error UI boundary. Every warning receives the existing captured `targetFile`; factories snapshot its name/path so concurrent leaves and delayed detail clicks cannot substitute another file. Titles retain the first 54 and last 25 Unicode code points for filenames over 80 characters; full paths remain available in details. Raw errors and paths use text nodes. More information never settles the confirmation or writes a file; the no-backup notice remains non-blocking for 10 seconds before the unchanged caller-owned Markdown fallback. The parser's original-body fallback conflates missing sections and unsuccessful decompression, so the UI reports the actual exception without a speculative classification or second parse. Partial/copy-based decompression recovery was investigated but not implemented: the current LZString helper may return null, empty or incomplete output and provides no reliable partial-scene recovery contract. It remains a separately approved task. Removed the temporary plan-only handoff file and added a next-release note and all five maintained translations | Production build passes with the same 16 circular-dependency reports. `npm run test:drawing-load-error` passes four cases using the real confirmation implementation: original defaults/results, unresolved parent during details, independent file snapshots, markup rendered as text, Unicode truncation, non-blocking notice and locale coverage. New dialog, locales and release-note file lint clean; whole-repository lint retains 120 existing errors. Windows Obsidian 1.14.4/installer 1.14.0 runtime check passed for a valid drawing, four simultaneous missing/malformed/sync-like/compressed failures, read-only details, a fresh popout and byte-identical malformed files; uncaught-error buffer and owned fixture cleanup pass. Local ignored report: `tmp/drawing-load-runtime-report/report.json`. Bundle: 4,954,546 bytes, 288,334 bytes headroom; SHA-256 `91ffcf04226afbfad3e78026a2a305ddb0f450cc99c0b329c54159b2b983aa20`. Highest-probability remaining workflow risk: backup confirmation focus/close behavior while another modal is open; manually exercise More information followed by Cancel and Restore on a disposable damaged drawing with a real local backup. Also check restored popouts after full restart and one physical mobile device's More information/Close touch behavior. macOS/Linux and hosted CodeScanner review are untested |
| 2026-10-13 | Reduced the production bundle through module-level identifier mangling | Measured the installed-package baseline on plugin revision `4acaf9e375e1dfb731faec9c2dd3439bd52cc4cb` with Node 22.22.3 and Excalidraw 0.18.143. The 2,818,384-byte compressed Excalidraw payload dominates the 5,061,540-byte baseline; plugin-code identifier mangling gives a small, isolated reduction without changing that payload. Only production Rollup/Terser configuration changes. The fork, dependencies/lockfile, manifests, CSS, assets, startup order, and runtime source are unchanged. Added `npm run test:bundle`. Candidate: 4,948,931 bytes, 112,609 bytes saved, 293,949 bytes headroom; SHA-256 `ff997ce2145c17e39b8311fa9ef588ed3543cfa3bb698a0a69e697d03b0c59c0`. Alternative runtime re-minification measured about 9.5 KiB of additional savings but was deferred because it transforms already compressed editor code and the current minifier deliberately disables `reduce_vars` for #2170. Increasing zlib memory level made the payload larger. No URLs were encoded, assembled, suppressed, or newly compressed for this checkpoint | Production builds and bundle syntax pass with the same 16 Rollup circular-dependency reports. All four packaging tests pass: private matching React/JSX without window globals or external runtime requires; every published embedded font's bytes; all four maintained locales; release size. Baseline/candidate bootstrap bytes, literal external URL/data-URL values, and external require values match. Windows Obsidian 1.14.4/installer 1.14.0 smoke and native CLI authoring pass in the guarded `excalidraw-test` vault: load, scene editing, save/read/reopen, SVG/PNG live and disk exports, image metadata, trusted scripts, zero captured JavaScript errors, exact deployed hashes, and fixture cleanup. Reports: `tmp/bundle-runtime/report.json` and `tmp/bundle-native-cli/report.json` (local, ignored). `npm run code` retains the same 120 pre-existing errors. Highest-probability regression: missed bootstrap insertion after future minifier changes, covered by the artifact test. Remaining manual gates: cold startup/reload, new/restored popout and main↔popout migration, offline drawing/font/export use on desktop and one physical mobile device; macOS/Linux are untested. Hosted CodeScanner acceptance requires the directory's branch review and is not claimed by the local lint run |
| 2026-09-16 | Fixed mixed-DPI popout selection alignment (#2940) | `InteractiveCanvas` now uses the `scale` supplied by its mounted `App`, which is derived from that editor's `ownerWindow.devicePixelRatio`, instead of reading the shared runtime's global `window.devicePixelRatio`. This preserves correct backing-store scaling for selection rectangles and other interactive-canvas overlays when a Windows popout uses a different display DPI. | Fork `yarn build:obsidian`, root `yarn test:typecheck`, and the plugin `npm run build` against the locally generated fork artifacts passed. The user confirmed the original #2940 reproduction is fixed. The focused selection suite remains blocked before test execution by the existing `createTestHook` test-harness error. |
| 2026-09-13 | Revised checkpoint 8 after Markdown-image force-save overtook a pending shape | Reacquiring Markdown-image ownership kept view B's shape pending in view A. **Render now** then deliberately bypassed the same-file save guard and wrote A's stale scene, deleting the shape. Save initiators now reconcile pending disk state through only their own gate record, preserve the actively edited Markdown-image source, resolve the current merged image element, and then persist. Render, close, handoff, post-flush, and Canvas-entry force-save paths share this boundary; accepted sync also advances the raw Markdown envelope | Owner-specific bypass was added to the deterministic gate check. All persistence/classifier/snapshot/routing scripts, focused and unused-symbol lint, production build, bundle syntax, and diff checks pass with established baselines. Revised bundle: 4,917,773 bytes, SHA-256 `55fb6a7a981e17b2445631f00d72438a441ed9c039a0c25d570141d893fbfbab`. First retest the exact Markdown-image A → shape B → reopen/render A sequence and verify both changes in both views and after reopen |
| 2026-09-13 | Revised checkpoint 8 after same-file edit → migration overwrite | Moving a large drawing immediately after exiting a back-of-note editor allowed migration to invalidate the pending synchronization and serialize the captured scene against stale view `data`, later deleting the newer paragraph from disk. The source unmount remains before the first await; affected Markdown migrations now wait only the established same-file grace and reread the Vault envelope before serialization. No claim is made about whether the exposed interleaving predates checkpoint 8 | Focused view lint retains 18 established findings with none in the migration change; unused-symbol lint, gate check, production build, bundle syntax, and diff checks pass with 33 established circular warnings. Revised bundle: 4,915,716 bytes, SHA-256 `a504f2bf5a822f5a361b944b101baaad5f89ba9589321a710cfcfd285be31667`. First retest the exact paragraph-edit, exit, immediate **Move to new window** sequence and require both durable text and no serious-error Notice |
| 2026-09-13 | Implemented checkpoint 8 view-local same-file edit gate | Replaced the shared same-file Boolean/timer with idempotent owner identities and independent grace records. Canvas elements and Markdown-image controllers cannot clear each other; timer callbacks are realm-owned and stale-safe. Canvas entry is request-fenced across its pre-edit save so exit/removal cannot leave a delayed editor or leaked owner. Blocked modifies retain the existing pending latest-state synchronization until final release, and Markdown-image reload no longer needs explicit clear/re-arm gaps | Gate, classifier, snapshot, routing, persistence-queue, and backup-queue checks pass. Focused and unused-symbol lint, production build, bundle syntax, and diff checks pass with established lint/circular-warning baselines. Candidate bundle: 4,915,501 bytes, SHA-256 `6dad62e31c17e2d30ad38e52d59013941415ce3d3249e126aa984e6b176017cc`. Runtime gate: overlapping owners, final modify during grace, Markdown-image switching/close, navigation, both popout workflows, large-scene alternating edits, and physical mobile |
| 2026-09-13 | Committed checkpoint 7 ordered exact-payload BAK | Maintainer-accepted checkpoint 7 and its recovery callback correction were committed before checkpoint 8 began | Commit `d1bd628c` (`refactor: back up completed persistence writes`) |
| 2026-09-13 | Accepted checkpoint 7 ordered exact-payload BAK | The maintainer accepts the revised candidate, including the dead-view recovery callback correction. Small-drawing synchronization/recovery passed. A BAK created after independently closing two already-divergent very large views lacked edits unique to the overwritten snapshot; this is recorded as the existing complete-snapshot non-merge limitation rather than a BAK ordering regression | Candidate is ready to commit at 4,913,587 bytes, SHA-256 `ccd00809e6b87ef4b05bac43bd389f845e66d0a4ffd3212b47c5518b29737e53`. Checkpoint 8 starts only after this boundary is committed |
| 2026-09-13 | Implemented checkpoint 7 ordered exact-payload BAK | Detached and replacement-owned migration writes now schedule BAK only after successful `vault.modify()` using their immutable request text and captured non-empty eligibility. Live and direct-migration BAK scheduling moved inside the shared per-path write lease and uses exact `PreparedSave.text`, preventing an older continuation from scheduling after a newer source completion. Backup failures remain independent and use the existing main-window `ImageCache`/`BackupPersistenceQueue` logging and storage. Recovery validation also found and removed a dead-view `this.app` dereference from the asynchronous restore confirmation; it now uses the already captured plugin owner | Persistence-queue checks cover exact backup order, source failure, empty-scene eligibility, and schedule failure. A new backup-queue check covers delayed coalescing, slow-active/newest-trailing order, backup failure with later progress, and clear/cancel semantics. Focused lint, unused-symbol lint, classifier/snapshot/routing checks, production build, bundle syntax, and diff checks pass with the established 18 view lint findings and 33 circular warnings. Revised candidate bundle: 4,913,587 bytes, SHA-256 `ccd00809e6b87ef4b05bac43bd389f845e66d0a4ffd3212b47c5518b29737e53`. Runtime gate: first-click recovery plus normal, immediate-close, migration, competing-write, empty-scene safeguard, and rename recovery using disposable drawings |
| 2026-09-13 | Accepted checkpoint 6b.2 and completed checkpoint 6 | The general plugin-owned queue now owns serialized popout-to-main handoff storage and ordering while the recreated main-window view retains responsibility for initiating the physical write. The specialized persistence-handoff manager is retired; drawing-runtime handoff remains separate. Work pauses at this accepted boundary before checkpoint 7 | Maintainer reports the complete 6b.2 runtime gate passed successfully, covering the migration and concurrent-write risks documented in the implementation handoff |
| 2026-09-13 | Implemented checkpoint 6b.2 replacement-owned migration persistence | Removed the specialized serialized migration handoff manager and folded its data-only, one-shot storage into `ViewPersistenceQueue`. Source-popout registration reserves per-path order without writing; only a matching recreated main-window view starts the physical write. Mismatch, discard, and 15-second expiry release the reservation; failures remain centrally visible. Drawing-runtime state handoff stays separate, and BAK remains checkpoint 7 | Queue checks cover no-write registration, migration-before-trailing order, mismatch without exposing foreign text, discard, deterministic expiry, and all earlier FIFO/lease/failure cases. Focused lint, unused-symbol lint, classifier/snapshot/routing checks, production build, bundle syntax, and diff checks pass with the established 18 view lint findings and 33 circular warnings. Candidate bundle: 4,913,022 bytes, SHA-256 `aeb201a5cf81a49b99741ea5473b12094d21157c6d6f0a8650210d1162c3f680`. Runtime gate: dirty popout → main migration with a concurrent same-file edit, main → popout, distinct **Open in new window**, last dirty popout close, and one large compressed migration |
| 2026-09-13 | Accepted and committed checkpoint 6b.1 physical per-path write exclusion | The shared live/detached write boundary behaved correctly under the complete recommended runtime gate. This accepts non-overlap and accepted-operation ordering for the tested workflows; popout-to-main replacement handoff consolidation remains the next scoped checkpoint 6 change. Commit `e5ba009c` | Maintainer reports success for large-scene live-save versus dirty-close, two rapid independently dirty closes, both popout workflows, and the no-loss/no-stall/no-ping-pong/no-viewport-jump criteria |
| 2026-09-13 | Implemented checkpoint 6b.1 physical per-path write exclusion | Added a data-only, idempotently released write lease to the plugin-owned persistence queue. Live `super.save()`, ordinary unload handoff acceptance, and direct main-realm migration writes now share that boundary without giving the queue a live-view callback. This prevents overlapping/overtaking physical writes but deliberately does not claim that FIFO order reconciles independently captured stale snapshots. Popout-to-main replacement persistence and manager consolidation remain 6b.2 | Queue checks cover detached-before-live and live-before-detached ordering plus all 6a cases. Focused lint, unused-symbol lint, classifier/snapshot/routing checks, production build, bundle syntax, and diff checks pass with 33 established circular warnings. Candidate bundle: 4,912,110 bytes, SHA-256 `cb41dd492d89456811401685f3b32edb4f39de6a9f00292901dbfdf445823c3c`. Runtime gate: large-scene live-save versus dirty-close, two rapid dirty closes, both popout operations, no lost edit/stall/ping-pong/viewport jump |
| 2026-09-13 | Accepted checkpoint 6a ordinary dirty-unload persistence | Maintainer stress testing found no lost updates or viewport jumps across five simultaneous mixed Markdown/Excalidraw representations, side-by-side views, **Move to new window**, and **Open in new window**. Additional desktop/mobile concurrent editing remained stable under Obsidian Sync latency. A transient malformed drawing payload was surfaced by the existing Notice; after Sync settled, saving preserved the latest valid scene and left the file intact. This accepts only ordinary dirty-unload handoff; live/detached ordering and migration-handoff consolidation remain checkpoint 6b | Runtime coverage included four Excalidraw views plus one Markdown view, two desktop plus one mobile view with parallel Markdown-embeddable edits, and mixed mobile pen/desktop scene/Markdown editing. The one lost Markdown paragraph edit was attributed to known Obsidian editor behavior and is not counted as a persistence-refactor failure |
| 2026-09-12 | Implemented checkpoint 6a plugin-owned ordinary unload persistence | Replaced the view-owned 200 ms fire-and-forget ordinary-unload write with immutable handoff to a plugin-owned per-path FIFO. Requests carry prepared save/target identity, captured file creation time, reason, and future BAK eligibility; execution resolves the `TFile`, refuses missing/recreated targets and empty text, reports failure centrally, and never coalesces independent producer snapshots. The coordinator outcome is now `persistence-handed-off`. Live `super.save()`, migration branches/managers, multi-producer ordering, and BAK remain unchanged | `node scripts/check-view-persistence-queue.mjs` covers FIFO/trailing work, target validation, empty input, failure isolation, later progress, and flush. Focused lint, unused-symbol lint, classifier/snapshot/routing checks, production build, bundle syntax, and `git diff --check` pass with the established 33 circular warnings. Bundle: 4,911,256 bytes, SHA-256 `59b4e3a2c8184a3f77d7eb97d4d857c5b17a5e857c18e4bff7fd40132380c496`. Runtime gate: unsaved immediate tab close/reopen, unsaved switch to Markdown, plugin disable/reload plus full restart, and one large compressed immediate close. No BAK update is expected until checkpoint 7; two independently dirty closers remain a 6b ordering test |
| 2026-09-12 | Accepted the revised clean checkpoint 5b candidate | Maintainer confirms **Open in new window** now works correctly with the explicit active-`setViewData()` completion boundary. This closes the diagnostic-sensitive lifecycle regression; **Move to new window** remained healthy, and the preceding instrumented large-scene, same-file editing, mixed-view, dirty-migration, and unsaved mode-switch coverage remains accepted | Checkpoint 5b is ready to commit. Temporary diagnostics are absent from source and bundle. Original checkpoint 6 starts with ordinary dirty unload as a separate increment; special migration handoff consolidation remains deferred until that queue is proven |
| 2026-09-12 | Rejected the first clean popout candidate and replaced its timer assumption with load completion | The diagnostic-free build regressed **Open in new window**, while **Move to new window** remained healthy. The accepted trace showed the source view's `content-accepted` transition occurring during the 220 ms timer wait; removing diagnostic work let the zero-delay timer win before that active `setViewData()` load settled. Migration now captures the exact per-view load promise before synchronous unmount, awaits it after any required save flush, and then yields one destination task before source replacement. The completion record settles on normal, early-return, and rejected layout-ready paths; it does not alter file identity or add checkpoint 11 generation invalidation | Revised clean bundle: 4,909,585 bytes, SHA-256 `15733871836c02a3dfcd84a3e9c817028ca34d153366b352c40c2c467f7a3982`. Classifier, snapshot, and routing scripts; unused-symbol lint; production build; bundle syntax; trace-prefix search; and `git diff --check` pass. `ExcalidrawView.ts` retains exactly its 18 established lint findings and Rollup retains 33 circular warnings. Retest **Open in new window** first for distinct loaded views and bidirectional sync, then **Move to new window** including a dirty migration; do not infer success from timer elapsed time |
| 2026-09-12 | Accepted the instrumented 5b.5 lifecycle gate and produced the clean candidate | Maintainer testing could no longer break save or synchronization on the approximately 4,400-element drawing. Passing coverage included active back-of-note editing with tab switches, adjacent Markdown/Excalidraw representations, dirty migration without a prior save, unsaved hotkey switching to Markdown mode, and the corrected **Open in popout** path. Removed all temporary anonymous-view, fingerprint, classification-decision, and migration-phase diagnostics while retaining exact-content classification and the one destination-window yield | Classifier, snapshot, and routing scripts; focused lint; unused-symbol lint; production build; bundle syntax; and `git diff --check` pass. `ExcalidrawView.ts` retains exactly its established 18 errors and Rollup retains 33 established circular warnings. Searches find no `EXCALIDRAW_PERSISTENCE_5B4` trace code in `src/` or `dist/main.js`. Clean bundle: 4,909,082 bytes, SHA-256 `a1b49ad6b31e527c291ecc0dfdcf585d20cb272da010f1068aa0859f8faa86a9`. Final gate before commit: deploy this clean bundle and repeat first-edit, sustained alternating large-scene, and bidirectional **Open in popout** convergence without rescue input |
| 2026-09-12 | Distinguished **Open in popout** from **Move to popout** and corrected reentrant replacement | The earlier passing trace covered tab migration only. In the newly supplied **Open in popout** trace, `closeLeafView()` returned with `sourceStillLeaf=1`; replacement returned `sameAsSource=1`; that source later became API-ready while permanently migrating and was excluded from incoming synchronization. This retracts the earlier general popout acceptance. The callback was running inside the new leaf's active view-state transition, so its immediate nested state changes were resolved no-ops | Preserved synchronous snapshot/root unmount and any dirty flush. Added one destination-window main-task yield before source close/reopen, allowing the outer state transition to finish; the lifecycle guard remains intact. Instrumented validation must show `sourceStillLeaf=0`, `sameAsSource=0`, and bidirectional updates for both opening modes. Combined 5b.5/popout bundle passes focused checks and build: 4,913,456 bytes, SHA-256 `b5d3e75b650bfa20c54126710cb15bad3f01ecc730bdeca780cf39761980ecc0` |
| 2026-09-12 | Implemented checkpoint 5b.5 content-aware Markdown notification handling | A Boolean-armed Markdown notification is no longer discarded. It continues through the existing coalesced synchronization loop, whose single owned Vault read skips parsing only for exact successful or accepted bytes. Matching content never acknowledges a newer local revision; different, unknown, pending, failed, or handed-off content follows normal reconciliation. Removed the temporary shadow-read loop. Raw `.excalidraw` suppression and same-file edit ownership remain unchanged. Popout acceptance is tracked separately by opening mode and is not inferred from the passing **Move to popout** trace | Classifier, snapshot, and routing scripts; focused and unused-symbol lint; production build; bundle syntax; and diff checks pass. `ExcalidrawView.ts` retains its exact 18-error baseline and Rollup retains 33 circular warnings. Runtime gate: first validate **Open in popout** replacement, then small first-edit and duplicate-notification cases, sustained alternating edits on the large scene, viewport/undo/layer/deletion/reopen integrity, same-file edit release, both popout opening modes including unsaved migration, and one mobile smoke test. Remove all temporary diagnostic strings and rerun uninstrumented before commit |
| 2026-09-12 | Proved the popout synchronization gap is unresolved migration ownership | The affected anonymous view 3 appears in all 17 modify enumerations with `returnedByType=1`, `loaded=1`, `api=1`, and `fileMatch=1`, but always `closingOrMigrating=1`; it is therefore skipped at the intended lifecycle guard before routing or classification. Its own subsequent edits complete three saves as `window-migration-persisted`, proving `windowMigrating` remains active rather than the view merely missing one notification | No behavior change or guard bypass. Added temporary complete-string phase observation at migration entry, source unmount, flush settlement, source close, and replacement dispatch/settlement. The next small main→popout reproduction must show the last completed phase and whether the leaf still references the source object. Only then correct teardown/replacement ownership and rerun bidirectional main/popout synchronization. Focused and unused-symbol lint, production build, bundle syntax, and diff checks pass; `ExcalidrawView.ts` retains its exact 18-error baseline. Bundle is 4,914,732 bytes, SHA-256 `3c7607fbf2648cf162a4ad32e21f403f7427d068edad324524b3027e8f6f690e` |
| 2026-09-12 | Validated 5b.4 main-window classification and isolated a popout pre-routing gap | In both supplied traces, views 1 and 3 classified their own suppressed notifications as `matches-successful-write`; four notifications suppressed in the other view classified `different-from-known-content`, validating the intended 5b.5 decision. One successful-content match retained `newerLocal=1`. A newly loaded popout view 4 recorded `content-accepted` but no later suppression, route, sync-read, or acceptance event, so this symptom occurs before the currently observed classification boundary | Production behavior remains unchanged. Temporary 5b.4 observation now compares type enumeration with all-workspace-leaf enumeration and emits complete strings for loaded/API/lifecycle/file-match and route state. Reproduce one main→popout write and one popout→main write; use the first missing target record to identify the exact early-return boundary before implementing a correction or enabling 5b.5. Classifier/snapshot/routing checks, focused and unused-symbol lint, production build, bundle syntax, and diff checks pass; bundle is 4,913,594 bytes, SHA-256 `b6bc2226a5bfe097b87371a3f7315496f3ba411b0143f783abde5270e9773506`. The 4,400-element lock/select latency reproduces on Excalidraw.com and is excluded from this persistence checkpoint absent evidence of additional plugin overhead |
| 2026-09-12 | Checkpointed 5b.2/5b.3 cleanly and implemented 5b.4 observation | Committed dirty-receiver routing as `58d8ea84` and minimum immutable save ownership as `071e3ef3`, followed by ledger commit `fbf64dc9`. Removed the broad 5b.1 trace before checkpointing. The new uncommitted 5b.4 layer logs candidate classification but leaves the legacy Boolean as the sole modify decision. Existing sync reads are reused; only Boolean-suppressed Markdown events get one bounded, coalesced, read-only shadow read | Pure classification, snapshot, and routing scripts pass; focused lint and unused-symbol lint pass; production build, bundle syntax, and `git diff --check` pass. Instrumented bundle: 4,912,850 bytes, SHA-256 `62d4a318aec18fc275c6c5fd624d0d53f65309c1a0347b803a9c721c3e0bc731`. Runtime gate: filtered `EXCALIDRAW_PERSISTENCE_5B4` strings must classify ordinary own echoes as successful/accepted redundancy and the known cross-view suppressed write as non-skippable. Keep this instrumentation through candidate validation; remove it after 5b.5 passes instrumented and then uninstrumented convergence tests |
| 2026-09-12 | Accepted minimum immutable save ownership for 5b.3 and removed broad tracing before checkpointing | Added explicit producer, target-generation, operation, requested-revision, and captured-revision identity. Save preparation works from detached scene/nested element/app-state/file/deletion/selection inputs and a captured Markdown envelope; the exact final text is returned as `PreparedSave`. Revision completion acknowledges the actual capture, and only completed physical writes publish successful prepared identity. The maintainer reports all large-scene tests passed, including bound linear elements and other change types. No modify classification or suppression behavior changed | `node scripts/check-save-snapshot.mjs`, focused lint, unused-symbol lint, production/library builds, bundle syntax, and `git diff --check` pass. The build retains 33 established circular warnings and exactly 18 established `ExcalidrawView.ts` lint errors. Clean bundle: 4,905,956 bytes, SHA-256 `46873e0e72d5264b3aa240be88cb395a37d44b72a1f09fe2fc16e07ea05c9de5`. The broad `EXCALIDRAW_PERSISTENCE_5B` trace was removed before commit; 5b.4 should add only candidate-classification observation. Two-view divergence remains expected until 5b.5 |
| 2026-09-12 | Validated dirty-receiver synchronization and isolated the remaining screen divergence | In the new 1,223-line stress trace, no modify took the full-reload route. Dirty receivers repeatedly entered incremental synchronization, and the maintainer reports substantially better dual-edit performance. Views eventually differed on screen, but reopening the missed view loaded the accumulated updates, confirming persistence survived. Seven cross-view events were still consumed by the receiver's stale post-save Boolean; this exactly matches the already assigned 5b.3–5b.5 defect rather than invalidating the routing correction | Scoped 5b.2 manual gate passes; commit remains pending. The trace's cross-suppressions occur at sequences 563, 684, 731, 850, 903, 1012, and 1123. No new routing predicate is indicated. Next implement minimum capture/prepared-text/write-completion ownership in 5b.3, retaining observation-only behavior until 5b.5 enables content-aware classification |
| 2026-09-12 | Routed dirty or busy stale Markdown receivers through synchronization | Extracted the production modify decision into `getDrawingModifyRoute()`. Same-file Markdown views with local dirty state or active persistence work now bypass the five-minute destructive full reload and use the existing pending latest-state synchronization/merge path. Clean idle stale Markdown and raw `.excalidraw` behavior remain unchanged. This addresses Trace A only; the proved cross-view suppression defect remains intentionally unfixed for 5b.3–5b.5 | `node scripts/check-file-modify-routing.mjs` passes six production-helper cases, focused lint of the new helper/FileManager/diagnostic support passes, and the Node 22.22.2 production build passes in 10.7 seconds with the established 33 circular-dependency warnings. Bundle syntax and `git diff --check` pass. Instrumented bundle: 4,915,216 bytes, SHA-256 `16534db42f8f0f1b28d69c123166ef02f5a2c6a056e3544c61fbb9bd876a6327`. Manual risk gate: reproduce the old-file dirty-receiver interleaving; receiver must log incremental sync, retain both non-conflicting edits and viewport, and persist both. Immediate propagation back to the writer remains gated by the separately proved Boolean defect |
| 2026-09-12 | Classified both remaining propagation failures from the 5b.1 runtime traces | Trace A proves a dirty V2 local edit is overwritten when V1's write is routed through the five-minute full-reload branch: the local edit precedes `modify-route-full-reload`, and no pending read/merge occurs before reload clears dirty. Trace B proves the post-save Boolean repeatedly consumes the other view's writes: six cross-view suppressions are present, and the last leaves both views clean and all queues idle with different scene fingerprints. This is dropped work, not a slow or stuck queue | Evidence-only update; no corrective source change. Checkpoint 5b.2 now has two separate regression cases. First correct and test dirty-receiver routing through existing incremental synchronization. Preserve the cross-suppression failure through 5b.3–5b.5 so exact prepared/successful content identity replaces save-owned timing suppression; do not shorten the timeout or remove re-arm as a heuristic. Temporary diagnostics remain uncommitted |
| 2026-09-12 | Committed the accepted remote-history fix and added bounded 5b.1 propagation instrumentation | Commit `45144b52` contains the confirmed `CaptureUpdateAction.NEVER` correction and the three persistence planning documents. The subsequent diagnostic patch remains uncommitted and adds no intended persistence behavior change. It traces anonymous view/revision/queue/suppression/routing/read/parse/merge/publication state with one complete string per event under prefix `EXCALIDRAW_PERSISTENCE_5B`; content is represented only by bounded counts, hashed element IDs, and text/scene fingerprints. A five-second post-activation snapshot captures quiet divergent state | Production build passed in 10.2 seconds with the established 33 circular-dependency warnings; bundle syntax and `git diff --check` passed. The instrumented bundle is 4,914,810 bytes, SHA-256 `91993059ab69fff35ebb4313811d4d76089dd7c29539b3860cff9e5af5de1fe7`. Focused lint reports only the established 18 `ExcalidrawView.ts` findings; the new helper and other three instrumented files are clean. Runtime gate: stop at first divergence without force save/reload/rescue edit, wait at least five seconds, then copy all filtered trace strings in order and identify the missed visible edit |
| 2026-09-12 | Accepted reported dirty-loop improvement and redirected the remaining divergence investigation | Maintainer confirms the isolated `NEVER` change resolves dirty ping-pong, but repeated A/B edits on the 4,400+ element scene still leave divergent live views. Baseline checkpoint 5b.0 is complete as a comparison; retain the narrow change and investigate under 5b.1–5b.5. Updated the handoff to trace the first missed propagation rather than requiring a new dirty loop, prioritize routing and suppression re-arm evidence, distinguish idle divergence from waiting work, and remove a circular gate that would require fixing the Boolean before reaching its planned replacement. Original checkpoints 6–12 remain gated on convergence | Assessment/documentation only; source remains the isolated capture-mode change. Static review confirms Boolean consumption precedes the pending marker, successful saves re-arm suppression, expiry only clears it, and full-reload routing can return early while busy. These establish testable timing paths, not the cause of this incident. Next runtime deliverable is a bounded trace and smallest reproducing interleaving after plan confirmation. Detailed local undo, competing-edit integrity, viewport and platform coverage remain explicit acceptance tests |
| 2026-09-12 | Isolated incoming synchronization from local undo history | After confirming committed 5a still converges, the maintainer observed that a receiving view becomes dirty despite receiving no change beyond view A's synchronized update. Changed only `applyIncomingSynchronization()` publication from `CaptureUpdateAction.IMMEDIATELY` to `NEVER`; the existing merge-owned explicit dirty branch is unchanged. None of the failed experiment's hash matching, viewport injection, dirty predicate, semaphore removal, or embeddable changes was restored | Production build passed in 11.6 seconds with the established 33 circular-dependency warnings; bundle syntax and `git diff --check` passed. The bundle is 4,903,357 bytes, SHA-256 `acfe02c8592ccae73aaea8ffb1ab034b8517358081f1c72360088244ee14adeb`. Focused lint retains the same 18 existing `ExcalidrawView.ts` errors, none on this change. Highest-risk manual test: edit only clean A and confirm B receives it but remains clean and does not gain the incoming update in its local undo history. Then edit B locally, verify normal dirty/undo/save behavior, preserve each view's viewport, and repeat alternating large-scene edits until idle convergence |
| 2026-09-12 | Preserved failed 5b experiment and restored the controlled baseline | Path-scoped stash object `2b158abb204fd9b7e76aeea0a80e12476ce9879e` contains exactly the five failed runtime paths. The three planning documents remained in the working tree. Source is now identical to HEAD `3899d056`, the committed 5a behavior plus the accepted image-loader fix. No failed-experiment hunk was reapplied, no branch was moved, and no behavioral change was added | Node 22.22.2 production build passed in 11.1 seconds with 33 circular-dependency warnings. `node --check` and `git diff --check` passed; focused lint retained 18 existing `ExcalidrawView.ts` errors and one existing `CustomEmbeddable.tsx` error. Baseline `dist/main.js` is 4,903,363 bytes, SHA-256 `cd2f5459151c56cb6ec920bb7ff369eec489be76cc87159292bf4e7dd90dc560`; installed fork is declared/installed `0.18.135` with artifact hashes recorded in the handoff. Manual 5b.0 gate pending: fresh fixture, full restart, one edit in A, switch once to B, then no input until queues should settle |
| 2026-09-12 | Added the detailed persistence implementation handoff | Expanded the maintainer's appended Astra plan into a linked execution specification with safe source-only stashing, exact baseline identities, dependency/artifact controls, six 5b stages, source map, verified hazards, controlled interleavings, ownership/acknowledgement contracts, and original checkpoints 6–12 with risk-based gates. The handoff owns the task ledger; this document retains acceptance and action history | Documentation only. Baseline switch, stash, runtime edits, instrumentation, build, deployment, and commits have not been performed. Verify document links and `git diff --check`; the next implementation action remains preserving the failed experiment and testing committed 5a with the accepted image fix |
| 2026-09-12 | Paused checkpoint 5b and reviewed its assumptions | Maintainer testing still reproduces dirty/save ping-pong after the first edit and leaf switch. Reviewed the working diff against committed 5a and the lifecycle specification; replaced the remaining roadmap with baseline comparison, causal tracing, convergence tests, minimum save ownership from step 9, and staged content classification before detached persistence. Corrected unsupported claims about harmless ordering, passive parsing, globally comparable revisions, and causal event identification by hash. Earlier 5b fix explanations remain historical hypotheses, not established root causes | Documentation-only review; no source changes, rollback, build, or deployment. Static inspection and an isolated execution of the exact unchanged-link parser loop confirm that parsing can increment element versions without a changed link, but do not reproduce the runtime loop. First manual gate: preserve the failed patch and compare `3899d056` (committed 5a plus the validated image fix), optionally exact 5a `af1cbe74`, using identical disposable fixtures and full Obsidian restarts. One edit plus one switch must settle without further input; then test sustained competing edits, reopen integrity, and independent cameras. Subsequent checkpoints have focused main-window, popout, and physical-mobile risk gates in the revised roadmap |
| 2026-09-12 | Replaced aggregate synchronization dirty inference with merge-owned evidence | Continued large-scene testing still produced dirty-state ping-pong after remote capture and viewport preservation. The remaining dirty branch compared `hashElementsVersion(mergedElements)` with the incoming scene. That hash incorporates element order, so per-view ordering/runtime normalization could repeatedly look like locally newer content even when no edit survived. Reconciliation now records persistence ownership directly: a visible local-only element or a matching local element with a higher version requires write-back; incoming-winning, equal, and order-only differences do not. If the view is already dirty, the same surviving state does not manufacture another revision. Element winner rules, insertion/layer behavior, deleted-element handling, and metadata refresh remain unchanged | Node 22.22.2 production and library builds pass with the established 33 circular-dependency warnings. Bundle syntax, focused manager/coordinator/type lint, unused-symbol lint, retired aggregate-comparison/name searches, and `git diff --check` pass. The touched large files retain exactly their established 18 plus one lint findings, none on the reconciliation changes. The production bundle is 4,904,430 bytes, 338,450 bytes below 5 MiB. Highest-risk retest is the exact no-input failure: after one edit has synchronized, stop interacting and verify neither view becomes dirty again, no further saves alternate, and the next edit propagates. Then create simultaneous distinct edits before either sync completes; both must survive, the merged receiver may legitimately remain dirty until its combined state is saved, and both views must then converge cleanly |
| 2026-09-12 | Made incremental synchronization preserve the receiving view's camera | After the dirty-echo correction, side-by-side testing showed that a received scene replacement could move the non-writing view. `applyIncomingSynchronization()` now captures that view's live `scrollX`, `scrollY`, and `zoom` immediately before publication and includes them with the remote element update. This does not read or copy the writing view's persisted app state, add a timer, or alter element reconciliation; it makes the existing per-view viewport invariant explicit at the exact scene-replacement boundary | Node 22.22.2 production and library builds pass with the established 33 circular-dependency warnings. Bundle syntax, focused manager/coordinator/type lint, unused-symbol lint, retired-name search, and `git diff --check` pass. The two touched large files retain exactly their established 18 plus one lint findings, none on the viewport change. The production bundle is 4,904,356 bytes, 338,524 bytes below 5 MiB. Retest with the two views deliberately panned and zoomed to visibly different locations: editing either view must update elements in the other without changing the receiver's camera. Repeat once while the receiver has a local unsaved competing edit; it should stay dirty and preserve both its local element and camera |
| 2026-09-12 | Corrected incoming synchronization dirty echo exposed by content-aware matching | Initial large-scene competing-edit validation quickly reached continuous dirty state in both views, long-lived save occupancy, and force-save aborts. Content-aware matching correctly stopped one view from consuming another view's write, exposing a separate revision-classification defect: `applyIncomingSynchronization()` published the persisted incoming baseline with `CaptureUpdateAction.IMMEDIATELY`, which Excalidraw defines for local undoable updates. Its durable increment therefore advanced the receiving view as though the synchronization itself were a local edit. Publication now uses `CaptureUpdateAction.NEVER`, Excalidraw's remote-update/scene-initialization mode. The existing merged-versus-incoming comparison remains unchanged and is the sole dirty decision: an exact incoming baseline stays clean, while locally newer surviving state advances the revision and is persisted | Node 22.22.2 production and library builds pass with the established 33 circular-dependency warnings. Bundle syntax, unused-symbol lint, and `git diff --check` pass. Focused lint retains exactly the established 18 `ExcalidrawView.ts` and one `CustomEmbeddable.tsx` findings, with none on the changed synchronization line. The production bundle is 4,904,251 bytes, 338,629 bytes below 5 MiB. Highest-risk retest is the exact large-scene alternating-edit sequence: after each incoming update, the receiving view's dirty indicator should remain clear unless it already contains an unsaved competing edit; once interaction stops, both save loops must settle, Ctrl/Cmd+S must not report an in-progress save, and both scenes must converge. Also repeat the older-incoming/newer-local reconciliation case to prove the necessary dirty branch was not suppressed |
| 2026-09-12 | Replaced Boolean own-write suppression with prepared-content matching | Carried the requested save revision into `executeSaveRequest()`, fingerprinted the exact prepared text after serialization, and armed a view-owned `{ filePath, revision, contentHash }` record only for the live `TextFileView` write. `FileManager` now reads and fingerprints the latest Vault text before consuming an event; mismatch or comparison failure is handled as external synchronization. Removed `ViewSemaphores.preventReload`, its timer/accessors, and the two independent same-file embeddable suppression calls. The remaining two-second timer only cleans up an abandoned record. Failed writes, force-save entry, view reset, and teardown clear it; migration and delayed unload persistence do not arm it | Node 22.22.2 production and library builds pass with the established 33 circular-dependency warnings. Bundle syntax, focused manager/coordinator/type lint, unused-symbol lint, retired-name search, and `git diff --check` pass. `ExcalidrawView.ts` retains exactly its established 18 lint errors and `CustomEmbeddable.tsx` retains its one established error. The production bundle is 4,904,257 bytes, 338,623 bytes below 5 MiB. Highest-risk manual validation is sustained alternating edits in two views of the large drawing while saves overlap. Also verify ordinary own saves do not reload, a same-file Markdown embeddable releases and applies pending changes, a forced save still performs its intended reload path, and one popout/mobile save smoke test exercises Web Crypto and Vault comparison |
| 2026-09-12 | Closed pending-latest synchronization and write-window suppression checkpoints | Retained the bounded latest-state marker, save/sync fairness turn, same-file edit deferral, initialized-view filtering, and suppression timing reduction without further source changes | Maintainer confirmed the same-file edit release issue was fixed, sustained alternating edits became materially more reliable after save/sync fairness, and the final single missed-update case no longer reproduced after narrowing suppression to the actual write |
| 2026-09-12 | Narrowed own-write suppression to the Vault write window | Sustained two-view stress testing found one remaining update that appeared only after the next save. The timing matches the still-Boolean reload guard being armed before asynchronous large-scene compression. Serialization now runs with the guard cleared; only the subsequent live `super.save()` arms it, failed writes disarm it, and successful writes start cleanup immediately. The pending-sync fairness correction remains unchanged. Content-aware matching is deliberately a separate follow-up if the reduced window still permits a wrong event to be consumed | Node 22.22.2 production and library builds pass with the established 33 circular-dependency warnings; unused-symbol lint, bundle syntax, focused manager lint, and `git diff --check` pass. The production bundle is 4,903,139 bytes, 339,741 bytes below 5 MiB. Highest-risk manual check is sustained alternating edits in two views of the large drawing, watching specifically for one view to miss a single change until a later save. Also exercise a failed/aborted save followed by an external modification, and one ordinary small-drawing autosave to confirm its own write still does not reload the editor |
| 2026-09-12 | Replaced the three-second dropped-sync path with one latest-state marker | Added a view-owned synchronization drain with one active promise and one pending file path. The drain waits for an active persistence operation, acquires synchronization before resolving/reading/parsing the current Vault file, re-runs once when events arrive during the operation, and schedules reconciliation autosave only after all pending latest-state work is complete. `FileManager` no longer constructs a potentially stale `ExcalidrawData` or retains a promise waiter per modify event. The existing direct `synchronizeWithData()` facade remains available and uses the same unbounded lifecycle-aware acquisition path. Initial stress testing exposed that the modify handler still discarded the event while same-file editing was active; the marker is now armed immediately and waits through editing ownership and its release grace period. Stress testing also exposed that the view-type collection includes an `ExcalidrawLoading` placeholder without drawing-view lifecycle methods; modify handling now requests initialized views. Continued alternating edits on a very large drawing exposed synchronization starvation because acquisition waited for the entire save loop, including continually replaced trailing work. Synchronization now waits only for the active save, and the coordinator yields to the pending latest-state loop before starting a trailing save so the reconciled dirty revision can be included in that save | Node 22.22.2 production and library builds pass with the established 33 circular-dependency warnings; unused-symbol lint, bundle syntax, focused manager lint, and `git diff --check` pass. `ExcalidrawView.ts` retains exactly its established 18 lint errors. The production bundle is 4,903,052 bytes, 339,828 bytes below 5 MiB. Focused manual validation remains: release an edited back-of-note embeddable after another same-file view changes; sustained alternating edits during deliberately slow saves; multiple modifies during synchronization/image reload; navigation or close while pending; clean incoming-newer convergence; local-newer dirty persistence; same-file multi-view viewport retention; and malformed incoming data recovery |
| 2026-09-12 | Closed the persistence/synchronization ownership checkpoint | Retained the implemented save-versus-sync state split and reconciliation dirty correction without further source changes | User confirmed the focused collision, reconciliation, multi-view, and lifecycle behavior works as expected |
| 2026-09-11 | Split save-in-progress ownership from incoming synchronization | Moved all production reads/writes of `ViewSemaphores.saving` into `ViewSaveCoordinator`, introduced independent view-local synchronization state, and retained mutual exclusion at the coordinator/view boundary. Reload, unload, force-save, and Markdown-image busy behavior still consider both operations where the former broad flag did. Removed the deterministic synchronization-time dirty guard; revision coalescing and the existing three-second dropped-sync behavior are otherwise unchanged | Node 22.22.2 production and library builds pass with the established 33 circular-dependency warnings; bundle syntax and `git diff --check` pass. Focused ESLint is clean for the coordinator and types, while `ExcalidrawView.ts` retains exactly its established 18 errors. The production bundle is 4,901,420 bytes. Focused manual validation remains: older incoming element versus newer local element from a clean baseline, ordinary incoming-newer synchronization without an autosave loop, save/sync collision, same-file multi-view viewport retention, and close/migration during synchronization |
| 2026-09-11 | Closed the semantic persistence/lifecycle accessor checkpoint | Retained the implemented accessors and consumer migrations without further source changes | User reported no regressions after the focused manual validation |
| 2026-09-11 | Added semantic accessors ahead of persistence-state extraction | Added coordinator-owned save-state queries and view-owned lifecycle/same-file/own-write operations, then replaced every direct semaphore reference in `FileManager`, `EventManager`, and `MarkdownImageEditor`. Storage, timeout ownership, save queue state, method ordering, and all former conditions remain unchanged. No new manager or persisted state was introduced | Node 22.22.2 production and library builds pass with the established 33 circular-dependency warnings; bundle syntax, unused-symbol lint, direct-semaphore-reference searches in all three migrated consumers, and `git diff --check` pass. Focused ESLint is clean outside `ExcalidrawView.ts`, which retains exactly its established 18 errors. The production bundle is 4,900,225 bytes, 342,655 bytes below 5 MiB. Focused manual validation remains: own-write modify consumption, same-file Markdown-image switching/flush, active-leaf save behavior, and close/migration rejection |
| 2026-09-11 | Closed the naming-only persistence lifecycle checkpoint | Retained the implemented semantic names and compatibility boundary without further source changes | User confirmed all recommended focused manual tests completed successfully |
| 2026-09-11 | Completed the naming-only persistence lifecycle checkpoint | Replaced ambiguous private save/synchronization names with the semantic vocabulary from the validated lifecycle review, without moving storage or changing behavior. `ViewSemaphores.preventReload` deliberately remains until content-aware expected-write suppression replaces it; the public `preventAutozoom()` name remains as a compatibility delegate. Updated the lifecycle design document to match the implemented names. No manager, timer, revision rule, persistence branch, export policy, or release-note entry was added | Node 22.22.2 production and library builds pass with the established 33 circular-dependency warnings; `node --check dist/main.js`, unused-symbol lint, repository searches for every retired private name, and `git diff --check` pass. Focused ESLint is clean for `FileManager.ts` and `ViewSaveCoordinator.ts`; `ExcalidrawView.ts` retains exactly its established 18 errors, and full source lint retains exactly the established 120-error/0-warning backlog. The production bundle is 4,899,704 bytes, 343,176 bytes below 5 MiB. Focused manual validation remains: positional save-policy routing, own-write echo suppression, external synchronization/viewport retention, and main↔popout dirty migration |
| 2026-09-06 | Extended Markdown-image cache validation and conversion metadata retention | Reused the existing nested dependency traversal with non-Excalidraw vault files enabled, removed the stale runtime-mtime gate from direct focus validation, added a selected-or-all scene image refresh command whose forced load bypasses and replaces persistent cache entries, and retained Markdown-image custom data on the intermediate embeddable so reverse conversion restores its appearance. No dependency index or targeted IndexedDB deletion layer was added | Node 22.22.2 production and library builds and bundle syntax pass with the established 33 circular warnings. Focused ESLint, unused-symbol lint, and `git diff --check` pass; full source lint retains its existing 120-error backlog with no finding in touched files. Manual validation should change an external Markdown source while its drawing is inactive, test the same dependency through an embedded drawing after a cold reopen, invoke the refresh command with exactly one image and with zero/multiple selected, and round-trip a styled local and external Markdown image through an embeddable. Main-window coverage is required; repeat dependency refresh in a popout and run one mobile smoke test because cache storage and focus timing differ |
| 2026-09-06 | Added view-local render-input caching for Markdown images | `ViewSceneFileManager` now retains the exact Markdown and one configuration signature containing the source path, resolved appearance, and Markdown-image custom data used for each displayed image. `EmbeddedFilesLoader` skips SVG regeneration only when those inputs still match and the current Excalidraw API still holds the rendered file; content, style/default, width, source, or metadata changes regenerate normally, as do explicit forced refreshes and cache misses after an API scene reset. Successful insert, duplicate, edit, and embeddable-conversion renders seed the same cache, and obsolete entries are pruned against current scene membership. No persistent image cache or file-mtime heuristic was introduced | Node 22.22.2 production build and bundle syntax pass with the established 33 circular warnings. Focused lint and unused-symbol scan pass outside the existing `ExcalidrawView.ts` backlog; final diff checks pass. Manual validation pending: open a drawing with several local and external Markdown images, trigger repeated full scene reloads and convert an embeddable, and confirm only the new/changed image refreshes without flicker. Then change Markdown text, width, each appearance setting, plugin defaults used by a legacy/partial element, and an external source, confirming each affected image updates once. Exercise explicit refresh, a same-tab file switch, main window, popout, and one mobile reload smoke test |
| 2026-09-06 | Made Markdown-image/embeddable conversion transactional after live race diagnostics | The prior conversion compared unrelated whole-file snapshots and then removed a fragment with exact string replacement. Live traces exposed three independent hazards: duplicate conversion requests, Canvas-node edits not yet persisted, and a missing visible heading boundary causing Obsidian to transclude the commented Excalidraw payload recursively. Conversion now runs one-at-a-time, validates the live fragment against a unique persisted range, waits for the Canvas node's automatic Vault write when necessary, rejects managed or over-captured content, unwraps the marker block before reinserting a local section, and preserves exactly one structural `#` only when the final Markdown-image scaffold disappears. The false warning for a valid single level-one heading is gone. The sidepanel now observes Markdown-image identity across same-ID element retyping. After validation, all temporary logging was removed and the production helpers were reduced to one range resolver, one boolean safety predicate, and one shared conversion guard; no generic parser, temporary `ExcalidrawData`, Canvas save override, or additional persistence layer remains | User validated ordinary round trips, multiple images, recovery after correcting an already-malformed boundary, and immediate edit-then-convert behavior. Focused lint, production build, bundle syntax, unused-symbol scan, debug-prefix search, and diff checks pass |
| 2026-09-05 | Hardened local Markdown-image copy/paste and deletion behavior from live diagnostics | The copy payload contained all three Markdown bodies, but `syncFiles()` short-circuited on stale ordinary-file entries and skipped Markdown restoration. Reloading the incomplete destination then deleted the shared Markdown source, poisoning later pastes. Local element metadata is now authoritative, paste hydrates the destination registry before save, and a malformed/incomplete drawing cannot delete another view's shared source. Deletion checks no longer call the restoring lookup, eliminating the repeated-confirmation loop. Follow-up testing exposed selection flicker: a clean editor switch still forced save/reload, while Markdown-image classification first restored a stale ordinary file. Clean switches now only detach; real content/appearance changes retain the guarded persistence path. Added an optional confirmation toggle backed by a validated `ask`/`keep`/`delete` setting, with the exact setting name shown in the dialog, and documented the changes in 2.27.3 release notes. Audit against `4e7f4699` confirms its parse-before-mutation safety boundary remains intact: incoming Drawing JSON is still fully parsed and validated before `loaded`, registries, file identity, or scene are changed; the Markdown master change occurs only after successful parse and removes a cross-drawing side effect. Removed all temporary text diagnostics | Node 22.22.2 production and library builds and `node --check dist/main.js` pass with the established circular warnings; focused ESLint, unused-symbol lint, and `git diff --check` pass. The temporary debug prefix is absent from `src/` and rebuilt `dist/main.js`. Full source lint retains its existing 120-error backlog with no finding in newly changed lines; TypeScript retains only its existing generated-doc, library-output, and dependency declaration failures. The base copy/paste case is manually validated. Follow-up validation pending: switch repeatedly among unchanged local/external Markdown images with the editor open and confirm no whole-scene flicker or disk save; edit Markdown and appearance immediately before switching and confirm render/save still completes; test keyboard and element-panel deletion for keep/delete, remembered batch/future behavior, settings reset, undo/redo, main/popout, and one mobile prompt/settings smoke test |
| 2026-09-05 | Closed the avoidable native-element-creation checkpoint | Retained the fragment, direct-DOM serialization, and document-scoped `FontFace` solution after the full risk-based manual test pass; documented the accepted patterns and narrowed the Rollup shim rationale to the 12 remaining reviewed style-element cases. No dynamic stylesheet creation was changed | User confirmed all requested font, settings-Markdown, cropped/exported image, screenshot, canvas-snapshot, popout/mobile, and scanner validation passed successfully |
| 2026-09-05 | Removed the eight approved `deliberateCreateElement` cases without changing dynamic stylesheet creation | Replaced five detached canvas/image creations with `createFragment().createEl()`, removed the now-unneeded owner-document argument from EA view-PNG cropping, converted the two temporary settings-serialization containers to direct `DocumentFragment` input (with DOM-based heading conversion for the legacy exporter), and replaced `FontManager`'s generated `@font-face` style element with document-owned `FontFace` registrations. A follow-up API audit rejected the first-pass CSSOM parser: `addFonts(string[])` had no source consumer, documentation, or package-entrypoint export and was an accidental historical public method, so its plugin/manager delegates and parser were removed. `getCJKFontFaceData()` now keeps each data URL paired with its original `unicodeRange`; CJK faces remain lazy and the user-selected fourth font retains eager readiness. No `CSSStyleSheet` constructor dependency remains. No `Messages.ts` entry was added. All seven non-iframe dynamic style-element sites and all five iframe-owned style-element sites are untouched | Node 22.22.2 production and library builds pass with the established 33 production circular warnings; the simplified production bundle is 4,872,998 bytes. `node --check dist/main.js`, focused ESLint, unused-symbol lint, and `git diff --check` pass. Repository TypeScript retains its established generated-doc/library/dependency declaration failures and reports no changed-source diagnostic. Generated declarations contain neither `addFonts()` nor the removed parser. The source inventory fell from 20 to 12 `deliberateCreateElement()` calls, all of which create `style` elements: seven intentionally excluded non-iframe sites and five deferred iframe sites. Manual validation pending: local/CJK font registration and cleanup across main/popout documents; declarative and legacy settings Markdown copy fidelity; EA cropped view PNG, crop-mask PNG, desktop screenshot stitching, and Markdown canvas snapshot export, with popout/mobile coverage where applicable |
| 2026-09-04 | Allowed embeddables to resolve existing files whose names contain platform-valid punctuation | Traced blank back-of-the-note cards in drawings whose own filename contains `?` to `processLinkText()`: after separating the heading subpath, it applied the shared Windows-style invalid-character expression to the existing vault path and returned `file: null` before calling Obsidian. Removed that pre-resolution blacklist from the embeddable path only; link parsing and heading/block handling are unchanged, creation dialogs still retain their cross-platform filename guidance, and Obsidian's metadata cache remains the source of truth for whether the target exists | An exact transpiled-function regression assertion passes for `Cards/Why?.md#Back`, proving the full path reaches `getFirstLinkpathDest()` and returns the file with `#Back` preserved. Focused ESLint and the Node 22.22.2 production build pass; the build retains the established 33 circular-dependency warnings. Manual validation should open a drawing whose filename contains `?`, insert or reopen its back-of-the-note card, and verify both reading and editing modes; also smoke-test an ordinary same-note card and an embeddable pointing to another Markdown note. macOS/Linux coverage is required because Windows does not permit this filename |
| 2026-09-04 | Kept body-portaled Excalidraw menus owned by their source tab without closing them | Reworked the first attempted fix after manual testing showed that clearing each menu's canonical open state lost intentionally persistent UI. The Radix portal still targets the owning document body because nesting its fixed-position wrapper under Excalidraw's transformed Obsidian popout ancestors causes vertical displacement. Its bridge now uses one owner-window `ResizeObserver` on the source container and reversibly mirrors whether that container has a layout box: `display: none` while the tab is hidden and `display: contents` when it returns. The earlier ancestor-wide `MutationObserver`, attribute filters, and child-list tracking were removed as redundant because losing or regaining the source container's rendered box itself triggers resize observation. No dropdown, properties popover, or tool popover receives a close callback, so the same mounted content and open state survive tab switching; ordinary click-outside, Escape, and explicit close paths remain unchanged | Node 22.22.2. The focused portal and legacy Popover suites pass (4 tests) without React warnings; the regression test directly drives the resize-observer callback and verifies that hidden content remains mounted and that the exact DOM node is revealed again. JSON ESLint and Prettier report zero findings in the changed source and test. The fork's `yarn build:obsidian` passes and emits declarations plus all four artifacts. Repository-wide `yarn test:typecheck` retains its established unrelated test backlog with no diagnostic in either changed file. The four generated artifacts were copied into the plugin's ignored installed-package paths; the plugin production build and focused lint pass with the established 33 circular-dependency warnings and produce a 4,871,599-byte `dist/main.js`. Focused Obsidian validation remains the acceptance gate: leave the tray/main menu and each canvas/shape/color/font/tool popover open, switch to another tab and confirm no top-left leak, then return and confirm the same UI is still open and correctly positioned. Repeat in the main window and a popout; also verify click-outside, Escape, dynamic theme/canvas-color changes, and a narrow/mobile layout |
| 2026-09-03 | Restored compressed packaging for the single shared React runtime | Reintroduced the nested official-entrypoint React runtime build, production minification/deflation, eager bootstrap inflation/evaluation, official JSX runtime surfaces, and the production `jsxDEV` fallback. React now uses `runtimeWindow.eval.call(...)`, matching the indirect mechanism and neutral receiver shape used by the already-compressed Excalidraw artifact's error-handled evaluator, instead of emitting direct `window.eval(...)` or `new Function()` syntax that CodeScanner may separately recommend against. Eager evaluation is required because module-level icon constants consume React before `PackageManager` is constructed. The inflated source is cleared immediately after evaluation, and `PackageManager` releases its JSX bootstrap references after constructing the one shared Excalidraw package. This deliberately restores only packaging: React is not evaluated per popout, no React/ReactDOM window global is introduced, and the current shared-runtime leases, typed hosts, owner-document boundary, migration, and persistence behavior are unchanged. The change addresses both scanner-visible symptoms of bundling the locally packaged runtime: three dormant ReactDOM `createElement("script")` branches when bundled normally and direct dynamic-execution syntax when compressed | Production, development, and library builds pass under Node 22.22.2; production retains the established 33 circular warnings and development retains its established sourcemap-option warning. The emitted production runtime initializes React 19.2.8 with callable `createRoot`, `jsx`, and `jsxDEV`, immediately releases its inflated source, and leaves `window.React`/`window.ReactDOM` undefined. Bundle syntax, scoped ESLint, unused-symbol lint, dependency deduplication, and CRLF-aware diff checks pass. Full source lint retains exactly the established 123-error/0-warning backlog with no finding in a changed source file. The optional Madge command was unavailable after the dependency tree was restored; this evaluator-only follow-up adds no module edge. `dist/main.js` remains below the normally bundled build, with zero scanner-visible `createElement("script")` calls, zero direct `new Function()` calls, zero direct `eval()` calls, zero direct `window.eval` calls, and zero external React `require(...)` calls. Re-run Obsidian CodeScanner, then manually validate one cold plugin restart, ordinary main-window editing, plugin disable/re-enable, and one dirty main→popout→main round trip. Bootstrap ordering/duplicate React is the highest-impact risk; view migration and persistence logic did not change |
| 2026-09-02 | Separated Excalidraw history increments from drawing dirty state | Corrected the Phase 1B.4b assumption that every durable Excalidraw store increment represents a persistence-relevant edit. Selection is intentionally captured by Excalidraw history, but now advances the save revision only when the increment contains element changes. Added an explicit app-state dirty projection for theme, canvas background, grid size/step/mode, custom palettes/top picks, frame rendering, object snapping, the durable binding preference, midpoint snapping, and box-selection mode. Scroll and zoom participate only when **Zoom to fit on file open** is disabled. Transient selection/editor state is excluded. Effective `isBindingEnabled` is neither tracked nor serialized because Excalidraw temporarily derives it from modifier-key state; `bindingPreference` remains the persisted source of truth. Generated `gridColor` does not independently mark the drawing dirty, but remains serialized because `getSceneWithAppState()` also backs the public `getScene()` contract; removing it requires a separate compatibility decision | Production build passes under Node 22.22.2 with the established 33 circular-dependency warnings. Direct tracker assertions cover selection exclusion, equivalent nested values, grid changes, conditional viewport changes, exclusion of modifier-derived `isBindingEnabled`, and inclusion of the durable `bindingPreference`. The new tracker has no ESLint findings; `ExcalidrawView.ts` retains exactly its 18 pre-existing findings. Full source lint retains the established 123-error/0-warning backlog with no finding in the new module. Unused-symbol lint, bundle syntax, Madge, and `git diff --check` pass. Focused runtime validation is pending: selection-only and modifier-only clean state, one real element edit, each tracked app-state family, viewport behavior with zoom-to-fit both enabled and disabled, save/reopen durability, and one dirty popout round trip |
| 2026-09-01 | Made the default startup-script asset build-generated | Renamed the misspelled `starutpscript.ts` module to `startupScript.ts` and removed its hand-maintained Base64 literal and Obsidian-console conversion recipe. Every plugin build now reads `src/constants/assets/startupScript.md`, Base64-encodes it in Rollup, and embeds the payload while preserving the existing `startupScript()` runtime contract. Library builds do not read or embed the asset | Production and library builds, Rollup/bundle syntax, exact source-to-embedded-Base64 parity, scoped ESLint, unused-symbol lint, Madge, and `git diff --check` pass. Full source lint retains exactly the established 123-error/0-warning backlog with no finding in either touched TypeScript file. Focused runtime validation should delete or temporarily clear the configured startup-script path, select the settings action that creates the default script, and confirm the created file exactly includes the current lifecycle/cleanup header from the asset |
| 2026-09-01 | Synchronized the 2.27 EA lifecycle contract into `ea-script-template` and `ea-scripts` | Updated both repositories' ambient execution-source typings, added `registerCleanup()`, documented lifecycle ownership and manual-repeatability semantics, and refreshed their complete `.ai/excalidraw-automate` snapshots from the plugin's generated source. The only Slideshow source-adjacent change is its test fixture rename from the unreleased `autostart` value to `view-autostart`; the Slideshow runner and Mindmap Builder remain unchanged | Both repositories typecheck. Under Node 22, all `ea-script-template` tests pass (4/4) and all `ea-scripts` tests pass (91/91). Changed source files pass Prettier and `git diff --check`, and no stale literal `"autostart"` execution-source value remains outside excluded build/dependency artifacts. `ea-script-template` full lint passes; `ea-scripts` retains its pre-existing Slideshow lint backlog (105 findings, including seven errors) with no finding on the changed lifecycle fixture line |
| 2026-09-01 | Implemented the 2.27 EA script lifecycle and autostart execution refactor | Added compiled-file caching and concurrent compilation sharing without caching EAs or script runtime state; six explicit execution sources; per-view/path automatic-attachment deduplication with failure retry and unrestricted manual bypass; startup execution through ScriptEngine with the global EA; sidepanel restore/reload distinction; EA-owned synchronous cleanup; and a diagnostic for duplicate persistent-sidepanel creation from view autostart. Updated source API help, release notes, scripting documentation/template, and the documentation generator. Slideshow and Mindmap Builder source were inspected but intentionally not modified | `npm run build`, `npm run lib`, bundle syntax, touched-file ESLint, unused-symbol lint, `git diff --check`, and `npm run madge` pass. The established production build retains 33 circular-dependency warnings; full source lint reports 123 existing errors/0 warnings in 19 untouched files, and TypeScript reports 28 existing errors with none in touched files. `dist/main.js` is 4,975,687 bytes, 4,343 bytes above clean HEAD and 267,193 bytes below 5 MiB. Local generated documentation was refreshed and the two external script-authoring repositories were subsequently synchronized through their own `sync-refs` commands. Focused Obsidian runtime acceptance remains pending: cleanup across plugin reload/view close, `.md` and `.js` cache invalidation, the permission/view-initialization race, Slideshow mixed automatic/manual behavior, Mindmap Builder persistent-sidepanel re-entry, sidepanel restore/reload, drawing on-load, main/popout views, and failure retry |
| 2026-09-01 | Re-audited #11997 and final #12018 head `ab6f203e9` after Márk's fixes | Confirmed that the previously reported public-prop and retained-image-cache wiring gaps are resolved. The final abstraction also adds environment-scoped paths, weak cache isolation, and owner-window-aware throttling needed by concurrent main/popout Apps. Code review now supports confirming the Obsidian multi-window contract, while explicitly reserving runtime acceptance for the published-fork plugin smoke test | Verified the current GitHub heads and green checks, reviewed the final wiring and focused render-environment tests, and retained the existing risk-based adoption gate below. No plugin or fork runtime source changed; documentation-only validation uses `git diff --check` |
| 2026-09-01 | Audited upstream cross-document PR #11997 and stacked host-abstraction draft #12018 | Updated the durable architecture record from the obsolete per-window-package model to the shipped single React/Excalidraw runtime with concurrent document-owned Apps. Recorded Márk's font, tooltip/hyperlink, animation, per-instance render-environment, cache-isolation, and export work; the distinction between global detached/headless defaults and App-scoped host factories; the current fork/adoption strategy; and the risk-based acceptance gate. At #12018 head `b3e4cf963`, identified two concrete override-wiring gaps (`renderEnvironment` is not forwarded from `ExcalidrawBase`, and `App.updateImageCache()` bypasses it) plus a non-blocking fallback-test weakness. No plugin or fork runtime source changed | Reviewed both PR commit histories, changed-file lists, issue comments, line reviews, and the relevant current source/tests through GitHub. Cross-checked the local plugin/fork status and current fork commits. Documentation-only validation uses `git diff --check`; upstream remains draft and must be re-audited at its final head before any fork merge, package publish, or plugin dependency change |
| 2026-08-27 | Deferred issue #2907's full-vault link scan until `[[` is invoked | Removed `getLinkSuggestionsFiltered()` from `InlineLinkSuggester` construction and changed `getItems()` to expose only the current lazy snapshot. The first active file-wikilink context loads that snapshot once; subsequent characters and links in the same editor reuse it. Explicit refresh updates an existing snapshot but does not accidentally prime one during ordinary text editing. Specialized tag, heading, block, frame, and clipped-frame suggestions remain independent | Production build passes with the established 33 circular warnings; scoped lint and unused-symbol lint pass; bundle syntax and diff checks pass. Full source lint retains exactly the established 138-error/0-warning backlog with no finding in either changed source file. Source inspection confirms construction/focus contains no candidate scan and the only `InlineLinkSuggester` scan sites are the guarded lazy load and explicit post-load refresh. Focused runtime validation should first confirm that entering and editing ordinary text does not pause, then type `[[`, choose a file, and confirm insertion. Repeat `[[` in the same text element and test one heading or block target plus one tag. Run the ordinary-text and file-link checks once in a popout because the attached input and suggestion portal are document-owned. The highest-risk regression is an empty file-link menu caused by failing to populate the lazy snapshot; broad migration, MOC EA, save, export, and mobile testing are not required |
| 2026-08-27 | Replaced the obsolete compressed React bootstrap with normal Rollup bundling | Removed the nested `buildReactRuntime` build, its entry module, compressed/evaluated `REACT_PACKAGES` string, fragile regex insertion, and `@zsviczian/rollup-plugin-postprocess`. `PackageManager` imports the official React, ReactDOM legacy/client, and JSX runtime modules directly, preserving the production `jsxDEV` fallback and supplying the same instances to the separately evaluated Excalidraw artifact. React stays external only for the library build and the fork's own Obsidian artifact. Also removed the obsolete local `any`-dominated `ownerDocument` compatibility cast now that `@zsviczian/excalidraw` types the prop | Production, development, and library builds pass under Node 22.22.2; production retains only the established 33 circular warnings, and development retains its established sourcemap-option warning. The production bundle is 4,952,291 bytes: 114,871 bytes above the compressed-bootstrap baseline but still 290,589 bytes below 5 MiB. Bundle syntax, scoped ESLint, unused-symbol lint, dependency deduplication on React/ReactDOM 19.2.8, and temporary Madge 8 validation pass. Full source lint retains exactly the established 138-error/0-warning backlog with no finding in a changed source file. No emitted or source reference to `REACT_PACKAGES`, the deleted builder, React window globals, or external production `require("react")` remains. Focused runtime validation must prioritize one cold plugin restart and one dirty main↔popout round trip; the highest risks are bootstrap ordering/duplicate React and cross-document event ownership, not save serialization or scene-file policy |
| 2026-08-27 | Finalized the published Phase 1C.2c plugin checkpoint | Installed exact dependency `@zsviczian/excalidraw@0.18.128` after the accepted fork branch was merged to the fork's master. The package declarations expose `awaitImageFiles()`, so the plugin's bounded migration publication now rests on its committed internal protocol rather than a locally copied artifact. The dependency and lockfile contain only the expected `0.18.127`→`0.18.128` update | The maintainer ran `npm install`, a production build, and a plugin smoke test successfully. Independent final validation passed the production and library builds, bundle syntax, unused-symbol check, diagnostic-prefix absence, and Madge with no cycle. Scoped ESLint remains exactly at the established 18 `ExcalidrawView` unsafe-type findings and reports no finding in `ViewSceneFileManager` or the new migration code. The lockfile/manifest retain their intentional CRLF format |
| 2026-08-27 | Finalized the fork's cross-document delta and opened upstream Excalidraw PR [#11997](https://github.com/excalidraw/excalidraw/pull/11997) | Committed the fork-only, line-fingerprinted tooltip and image-realm completion as `c8fd88729`; the earlier empty-scene font fix remains in `8a6202cae`. Recreated the complete generic delta without fingerprints or Obsidian-only code on a clean branch from merged upstream PR #11974. No modal code changed because its owner-document portal is already correct. The only retained performance opportunity from the discarded handoff notes is to prevent the filtered disk fallback loader from overlapping progressive in-memory publication when every required file is already transferred; decoded `imageCache` transfer remains explicitly rejected because it contains document-owned images and promises | The fork cross-document suite passes 3/3, its Obsidian artifact/declaration build passes, and the plugin production bundle builds against the four refreshed local artifacts. Fork-wide typecheck retains its established unrelated test backlog. On the clean upstream branch, all six touched files pass ESLint, the focused suite passes 2/2, full `yarn test:typecheck` passes, and GitHub reports PR #11997 mergeable with lint, coverage, semantic-title, and Vercel checks passing |
| 2026-08-27 | Runtime-accepted and cleaned Phase 1C.2c | MOC EA's migration path is down from the pre-refactor 70–90 seconds to approximately 4–8 seconds. The empty editor appears immediately, the first image appears within approximately two seconds, and dirty or mid-load migration remains responsive and retains edits. Removed every `EXCALIDRAW_MIGRATION_TIMING_DIAG` source and manager hook after acceptance. Separating the plain `BinaryFiles` record from `App` would not improve this further because the exact record already crosses the handoff; the remaining decoded `imageCache` contains DOM-owned `HTMLImageElement` objects/in-flight promises and is cancelled and cleared on unmount. Making that cache transferable would require a new shared lifetime, cancellation, eviction, realm, and memory contract and is deliberately rejected as a non-targeted change | The final trace shows destination React initialization falling from 13–15 seconds to approximately 0.2–0.4 seconds and bounded publication of all 46 transferred files. One direction also started a filtered fallback loader during publication and completed more slowly; this is retained as a future narrow coalescing opportunity, not a reason to broaden the accepted checkpoint. The maintainer explicitly stress-tested edits and migration during loading in both directions without loss or slowdown. Production build, bundle syntax, targeted lint, unused-symbol lint, Madge, and diff checks pass after diagnostic removal |
| 2026-08-27 | Implemented Phase 1C.2c progressive in-memory migration-file publication | The replacement editor no longer receives all transferred files in `initialData`, which was the blocking decode point. It paints the scene/runtime first, prioritizes files intersecting the current viewport, and publishes bounded batches without rereading or rebuilding transferred assets. The fork adds only `awaitImageFiles(fileIds)`, an imperative completion boundary over its existing private image-cache promises; it does not expose or transfer the DOM-owned cache. Cancellation checks stop publication when the editor migrates or unloads, and the established loader remains the missing-file/error fallback | The fork's focused cross-document test proves that `awaitImageFiles()` remains pending until decoding started by `addFiles()` completes. That test, targeted ESLint, the Node-22 Obsidian artifact build, the plugin production build against the four locally copied artifacts, bundle syntax, unused-symbol lint, Madge, and `git diff --check` pass. The fork's repository-wide `test:typecheck` remains unusable because of its established test backlog (missing `window.h`, implicit-any fixtures, and related failures outside this change); the focused test is deliberately housed in the currently runnable cross-document suite. Runtime acceptance is one complete MOC EA main→popout→main round trip with one unsaved edit: record loading/UI/first/all-image times in both directions, pan and zoom during progressive loading, verify the edit survives, exercise undo on a second destination edit, reopen for durability, and report the filtered timing trace plus any unfiltered Excalidraw error. A separate rapid-reversal cancellation test follows only if this first comparison passes |
| 2026-08-27 | Closed Phase 1C.2b migration-stage measurement | In both directions the destination consumed the 246-element/46-file handoff in under 0.2 seconds and reached `reactRenderRequested` immediately. Excalidraw then took approximately 13.1 and 14.6 seconds to call `onInitialize`; during this interval its API changed from zero to all 46 files. The nominal zero-delay initialization callback was delayed approximately 4.46 and 4.45 seconds more, while the subsequent ordinary loader completed in approximately 3.5 and 24.6 ms without publishing a first batch. This directly attributes the long black loading and empty-editor intervals to all-at-once component image decoding/main-thread starvation | The maintainer's perceived timings matched the trace: 13–15 seconds of **Loading scene**, about 4 seconds of empty UI, then 2–3 seconds until all images appeared, with one direction briefly showing an unstyled editor. The next checkpoint therefore changes only how already-transferred files enter the new editor; it does not alter source capture, persistence, handoff identity, package loading, scene parsing, or normal non-migration loading |
| 2026-08-27 | Instrumented Phase 1C.2b migration-stage timing | Added the temporary `EXCALIDRAW_MIGRATION_TIMING_DIAG` trace to distinguish the black loading-view interval from library/readiness work, React initialization, and scene-file publication. The first test is deliberately the known worst complete-file return from a settled MOC EA popout to main; no edits or round trip are needed | Production build and bundle syntax pass on Node 22.22.2 with the established 33 circular warnings. The diagnostic helper and scene-file manager are clean under targeted ESLint; `ExcalidrawView.ts` retains exactly its 18 pre-existing findings. Unused-symbol lint, Madge, and `git diff --check` pass. Runtime acceptance is one popout→main move after all MOC EA images are already visible. Record the approximate loading-text end, empty-editor appearance, first image, and final image times; copy the complete filtered timing trace and report any unfiltered Excalidraw error. This targets the unexplained 15-second pre-editor delay without repeating dirty-save, partial-load cancellation, undo, modal, library, memory, or multi-cycle stress tests |
| 2026-08-27 | Runtime-validated and closed Phase 1C.2a drawing-state adoption | The small dirty round trip registered and adopted 13 elements main→popout and 14 elements popout→main; interaction, destination undo, both unsaved edits, and close/reopen durability passed without a freeze or console error. MOC EA migration interrupted the main loader after 2–3 seconds and adopted the 246-element scene plus its 24 currently available binary files in the popout; the retained loader completed the missing files. Returning the fully loaded scene adopted all 46 files in main. Removed the temporary `EXCALIDRAW_MIGRATION_HANDOFF_DIAG` trace after acceptance | Both directions reported registration followed by `found=true` adoption with no fallback. The partial round took roughly 17 seconds total; the complete return still showed approximately 15 seconds of loading view, 5–6 seconds of empty editor, and 3–4 seconds before images appeared. This proves the remaining latency is downstream of handoff validation and includes at least two stages: pre-editor initialization and destination image-cache decoding. The next checkpoint must measure those stages separately; merely reusing the exact `BinaryFiles` record cannot avoid decode work |
| 2026-08-26 | Implemented the inert Phase 1C.1 drawing-handoff boundary | Re-established only the safe contract/registry portion of the archived experiment after the single-runtime and upstream `ownerDocument` work succeeded. Kept the existing serialized persistence handoff separate because it is the proven Electron popout-teardown safety path. Deliberately excluded the rejected `ImageBitmap` cache transfer and made no `onWindowMigrated`, view initialization, scene-loader, or package behavior change. The future behavior checkpoint must destroy/recreate the document-bound editor tree because upstream requires `ownerDocument` to remain stable for an editor lifetime; it may transfer drawing state only after identity/freshness and settled-save validation, with ordinary disk loading as fallback | Production, development, and library builds pass on Node 22.22.2 with the established 33 Rollup circular warnings. The new registry and save-coordinator additions are clean under targeted ESLint; `main.ts` and `ExcalidrawData.ts` retain only their unrelated pre-existing findings. Unused-symbol lint, Madge, bundle syntax, and `git diff --check` pass. Madge was installed locally without changing either package manifest or lockfile. No manual runtime test is required because no production caller registers or consumes the new handoff; the next behavior checkpoint requires focused main→popout and popout→main tests before MOC EA stress testing |
| 2026-08-26 | Paused modal-observer changes and instrumented the unresolved popout path | Revisited the earlier inline-`[[` fix after an unsaved edit was lost when Restart Obsidian was selected from the command palette. Main-window modal saving and the LaTeX-duplicate `[[` regression both passed, but the popout command palette did not save. Subsequent attempts addressed batched mutation delivery, observing both documents, target-window `MutationObserver` construction, and explicit same-leaf destination-view rebinding. DevTools disproved the main-document placement hypothesis by showing both the command palette and Printable Layout Wizard modal in the popout DOM, and neither popout modal triggered saving after the latest attempt. No further behavioral hypothesis was applied without a trace. Temporary one-string diagnostics recorded view/leaf/document identity, observer lifetime, direct body additions, modal classification, dirty/unload/API guards, and save request/completion without filenames or scene data | The instrumented production build passed with the established circular-warning baseline; bundle syntax, scoped diagnostic-file ESLint, and `git diff --check` passed. Diagnostic reproduction used one small drawing without restarting Obsidian: main-window control followed by popout Printable Layout Wizard and command-palette attempts. The trace isolated the realm boundary recorded in the following action-log entry; all temporary diagnostics were later removed |
| 2026-08-26 | Isolated, fixed, and validated popout modal-node classification | The current-build trace bound generation 1 to the live popout document/view and received the modal's direct body insertion with `dirty=1`, `unload=0`, and `api=1`. The same callback contained an attribute mutation but reported no element target, and the added node was reduced to bare `div`; the cross-window element guard was therefore the boundary suppressing `.modal-container` matching. Replaced it only in this observer with a realm-independent element-node check. The observer scans every direct body addition and its current subtree for `.modal-container`, so Obsidian modals/command palette qualify while the inline suggestion portal does not. Removed the temporary `subtree`/`attributes` observation that generated an 898-record callback, then removed all diagnostic logging after acceptance | Production build passes on Node 22.22.2 with the established 33 circular warnings. The maintainer confirmed real modal saves in both main and popout documents. The popout command palette (`.modal-container.mod-dim`) and Printable Layout Wizard (`.modal-container`) each produced one successful save; the Excalidraw tray and inline `[[` suggester did not save, and the suggester remained usable. Targeted lint, unused-symbol lint, bundle syntax, diagnostic-prefix absence, and `git diff --check` pass after cleanup |
| 2026-08-26 | Coalesced concurrent stencil-library initialization during workspace restore | Traced the library host-adapter calls to the single plugin-owned `StencilLibraryManager`. Two views restored together could both observe `loaded=false`, enter `loadFromVault()`, and mutate the same `itemSource` map across awaited vault reads; sequential opens avoided the race. Added one shared in-flight promise and revision-checked snapshot publication. `invalidate()` now rejects an obsolete in-flight result, whose callers retry against current vault state. Persistence remains serialized by the existing save queue, and no runtime/package ownership changed | Production and library builds pass on Node 22.22.2; bundle syntax, scoped ESLint, unused-symbol lint, and `git diff --check` pass. No dependency/import graph changed, so the already-clean Madge result from the immediately preceding PackageManager checkpoint remains applicable. The maintainer confirmed restored main/popout startup, complete library contents, and the add/remove mutation safeguard with no new issue. No migration, MOC EA, memory, save, export, mobile, or broad performance rerun was required |
| 2026-08-26 | Permanently simplified PackageManager around the validated single runtime | Removed the feature switch and all code capable of evaluating React/Excalidraw in a popout. Replaced package and adapter-disposer maps with one runtime package and one disposer per typed host boundary. Kept only per-window lease counts and alias ownership because those represent view lifecycle, not runtime evaluation. The decompressed React and Excalidraw source strings and outer JSX-runtime references are released immediately after the one successful evaluation. `FontManager` now registers local metrics once against that runtime but continues injecting font styles into every open document. Updated `AGENTS.md` so future work preserves the distinction between shared runtime ownership and per-view document/window ownership | Production, development, and library builds pass against the locally built fork artifact with the established circular-warning baseline; bundle syntax and both worktree diff checks pass. Scoped lint reports zero findings in the changed manager/type/root files; full-source unused-symbol lint reports none. A temporary unsaved Madge 8 install processed the repository's configured roots with no circular dependency, then a normal Node 22 `npm install` restored the locked dependency tree; no audit fix was run and package manifests/lockfile are unchanged. The maintainer's two-view alias-lifetime, dirty bidirectional migration, plugin-reload cleanup, and popout local-font tests all passed without new issues. Concurrent startup exposed a separately scoped pre-existing stencil-library load race, recorded for the next checkpoint |
| 2026-08-26 | Added the empty-scene popout font checkpoint and completed the fork-only realm audit | A fresh editor had no scene font families, so the accepted owner-document path registered font faces in the correct document but never explicitly loaded Excalifont for the Welcome UI. The fork now adds Excalifont with a representative Latin glyph set only when the scene is empty. The accepted cross-document test forces the font-load path and proves it targets the supplied document. The post-merge fork delta audit also routed two fork-only delayed callbacks and the keyboard context menu's synthetic `MouseEvent` through `ownerWindow`. The generic follow-up findings were later consolidated into upstream PR #11997; fork-only paths remain locally fingerprinted | Focused common/cross-document tests pass (12 tests), targeted fork ESLint reports zero errors, and the fork Obsidian artifact/declaration build passes under explicit Node 22.22.2/Corepack Yarn. After copying only the four generated local artifacts, plugin development and production builds pass with the established circular-warning baseline. The maintainer confirmed that a fresh blank drawing opened directly in a popout renders the Welcome text in Excalifont and that the focused context-menu/owner-realm regression check passes |
| 2026-08-26 | Replaced the fork-only owner-document spike with accepted upstream Excalidraw PR #11974 | Stashed the superseded uncommitted spike, fetched upstream, and merged the two missing upstream commits into `performance-refactor-batch2` as fork merge commit `76647ecd8`. Resolved the four conflicts by taking upstream's public owner-document boundary while preserving existing fork behavior in embeds, fonts, WYSIWYG link suggestions, shape-action handling, cleanup, and Obsidian-specific canvas interactions. Added a concise `AGENTS.md` invariant requiring future browser/DOM additions to derive their document/window from the mounted editor. Auditing the fork-only `App.tsx` delta found and corrected five ownership gaps outside upstream's source: highlighter pixel ratio, the migration document query, active-element lookup, context-menu suppression, and right-click panning listeners. The earlier stashes remain recovery-only and should not be reapplied | The accepted cross-document test and common utility suite pass (12 tests). Targeted fork ESLint reports zero errors; `build:obsidian` and declaration generation pass under explicit Node 22.22.2/Corepack Yarn. Full fork typecheck retains its established disabled-`createTestHook` test backlog and reports no production build failure. After copying only the four generated local artifacts, plugin production and development builds pass with the existing circular-warning baseline. Plugin source lint remains at its established 138-error backlog |
| 2026-08-26 | Tightened fork fingerprinting, established a maintained fork test gate, and closed two remaining shared-runtime owner-document gaps | Replaced broad owner-document banners around existing upstream functions with line-local `// zsviczian -- reason` fingerprints; retained `START`/`END` only for cohesive fork-added units such as the host prop, owner-realm getter, DOM-realm helper, and empty-scene UI-font preload. Moved cross-realm utility coverage out of the upstream-owned `utils.test.ts` into clearly named fork-owned test files and added the explicit `yarn test:obsidian` command. `AGENTS.md` now requires line-local conflict fingerprints, restoration of formatter-only churn, a dedicated compatibility commit, a word-diff review, and the maintained fork gate during upstream merges. Empty scenes explicitly load Excalifont into the mounted editor's `FontFaceSet`; generic modal portal creation, dialog focus, and dialog timers now derive from the editor container's document/window, so reset and text-to-diagram dialogs no longer target the main document behind a popout. The hamburger/tray tooltip layering observation remains separately scoped because it is an existing z-index issue, not a document-ownership failure | `yarn test:obsidian` passes all 6 maintained files and 23 tests, including target-realm DOM guards, pointer/keyboard/clipboard/window-message/font listener ownership, explicit empty-scene Excalifont loading, tooltip placement, Radix portal behavior, and generic portal-container ownership. Targeted ESLint with `--quiet` reports zero errors. The fork Obsidian artifact and declaration build passes under explicit Node 22/Corepack Yarn; the four generated artifacts were refreshed locally and both plugin production and development builds pass with the established circular-warning baseline. Full fork `yarn test:typecheck` retains the documented historical test backlog and reports no changed-file diagnostic. Both worktree diff checks pass; focused manual popout validation remains required |
| 2026-08-26 | Extracted the shared-runtime owner-document boundary into a minimal upstream Excalidraw proposal | Preserved the working customized-fork spike unchanged, created `support-owner-document-runtime` from current `excalidraw/excalidraw` master in an isolated worktree, and reduced the proposal to the generic public `ownerDocument` contract plus the core input/listener, cross-realm element guard, font, and WYSIWYG paths needed to render a fresh editor root in another browsing context. The prop defaults to the runtime document and must remain stable for the mounted editor's lifetime. Unrelated Obsidian adapters, package management, migration logic, tooltip/portal cleanup, and fork-only formatting are absent. Commit `11261d7b7` is pushed to `zsviczian/excalidraw:support-owner-document-runtime`; upstream PR [#11974](https://github.com/excalidraw/excalidraw/pull/11974) is open for review | With dependencies installed from current upstream's own frozen lockfile under Node 22.22.2/Yarn 1.22.22, all 123 test files passed (1,862 passed, 47 skipped, 1 todo). The new iframe test verifies that pointer, keyboard, clipboard, window-message, and font listeners bind to the supplied document/window; common utility tests verify cross-realm input/writable/interactive/tool guards and scroll-container ownership. `yarn test:typecheck`, targeted ESLint with zero findings, `yarn build:excalidraw`, and `git diff --check` pass. The maintainer's focused Obsidian test of the fuller reference spike reported the shared-runtime popout behavior works well |
| 2026-08-26 | Added the explicit owner-document boundary required by the shared-runtime spike | The paired fork now accepts an optional per-instance `ownerDocument`; `App` derives its owner window and routes the input/history/clipboard/pointer listener lifecycle, DOM creation/lookups, cross-realm constructors, resize observer, pixel ratio, tooltip, and teardown through it. Font registration/loading and the text WYSIWYG's textarea, caret-measurement nodes, listeners, constructors, resize observer, and animation frame now belong to that document. Shared common input guards resolve constructors from the target's owner window, and scroll-container lookup returns the owning document. The plugin passes `view.ownerDocument` through its existing React root using a temporary widened local component type until the paired package is published. No migration/save/image/state-handoff logic changed | The fork Obsidian artifact/declaration build passes under explicit Node 22.22.2/Corepack Yarn 1.22.22. A new JSDOM iframe test proves input/writable/interactive/tool guards and scroll-container lookup accept nodes whose constructors differ from the main realm; all 11 focused utility tests pass. Only the four generated Obsidian artifacts were copied into the installed plugin package. The plugin production build passes with the established 33 circular warnings; bundle syntax, targeted plugin lint, unused-symbol lint, and both repositories' diff checks pass. Focused manual revalidation is required before expanding scope |
| 2026-08-26 | Minimized and fingerprinted the fork-only owner-document fallback | Removed formatter-only churn from the working fork spike while preserving all owner-realm behavior, reducing `App.tsx` from 590 to 253 changed lines and the original nine tracked source/test files from 921 to 565 changed lines after adding the required fingerprints; the new standalone regression test is 142 lines. Added cross-document coverage for listener/font ownership and tooltip placement, plus an `AGENTS.md` upstream-merge audit that requires reviewing new `document`, `window`, constructor, observer, timer, and listener usages against the stable per-instance owner realm. The complete pre-cleanup spike remains recoverable in the named fork stash `owner-document spike before minimal fingerprint pass` | The two focused test files pass (13 tests); `yarn build:obsidian` and its declaration generation pass under explicit Node 22; plugin production and development builds pass against the four refreshed local artifacts (`dist/main.js` production size 4,828,452 bytes). Repository-wide `yarn test:typecheck` and `yarn test:update` retain unrelated fork-baseline failures (`window.h` typing and missing `createTestHook` export); the latter's two generated snapshot-file edits were removed. No changed production source remains in the typecheck diagnostics, and `git diff --check` passes |
| 2026-08-26 | Started the batch-2 persistent-main-runtime feasibility spike | `PackageManager.getPackage()` now returns the already-evaluated main-window React/ReactDOM/Excalidraw package for a popout while preserving the popout as the lease's acquisition/migration window. It installs only a temporary `window.ExcalidrawLib` compatibility alias in the popout, removes that alias on the final popout lease, and leaves package-map and typed-host registration ownership with the single evaluated main runtime. The former per-window evaluation path remains intact behind one spike constant for immediate comparison or rollback. No fork source, root migration, save, scene/image loading, or drawing-state handoff changed. Static fork review found extensive lexical `window`/`document` use in `App.tsx`; therefore this checkpoint is only a feasibility probe, not evidence that PackageManager can yet be simplified | Node 22.22.2 production and library builds passed with the established 33 Rollup circular warnings; bundle syntax, targeted PackageManager/type lint, unused-symbol lint, `git diff --check`, and the repository Madge script passed. Full source lint remains exactly at the established 138-error/0-warning backlog, with no finding in either changed source/type file. Madge 8 was installed temporarily without saving it, the structural check processed its usual 8 roots with no cycle, and `npm install` restored the exact manifest dependency tree afterward; no audit fix was run and package manifests/lockfile are unchanged. The first small-drawing gate confirmed shared rendering and the owner-document Radix color picker, while pointer drawing and Cmd+Z failed and the active text editor used a fallback font until submission. Those failures match the audited lexical main-document listeners, cross-realm constructor checks, main-document WYSIWYG creation, and main-document font loading; the test correctly stopped before dirty migration, MOC EA, or memory work |
| 2026-08-25 | Fenced progressive image loading across rapid runtime teardown | A stress test moved MOC EA repeatedly without waiting for image completion and preserved every edit, but once exposed `updateImageCache()` resuming after unmount and reading the fork's nulled store. The view now clears the zero-delay initialization timer before migration/close/unload; all immediate, deferred, queued, and retry scene-file paths reject a migrating/unloaded view, a replaced/destroyed API, or a changed file; and the shared publication helper rechecks the same boundary immediately before `api.addFiles()`. Because `addFiles()` starts component-owned asynchronous decoding and returns `void`, the fork also returns an empty result if decoding resumes after `componentWillUnmount()`. Waiting for decode before unmount was rejected because it violates the proven Electron freeze invariant | The paired fork `build:obsidian` passed under a deterministic Node 22.22.2/Yarn 1.22.22 PATH. Its repository-wide typecheck retained the existing test-typing backlog and reported no error in `App.tsx`. The maintainer repeated rapid MOC EA migrations several times, editing before image completion; all edits survived and the `scheduleAction` rejection could not be reproduced. Fork `0.18.127` was then published and installed as the plugin's exact dependency; its production and development artifacts hash-identically match the local runtime used for manual acceptance. The published-artifact plugin production/library builds, unused-symbol lint, bundle syntax, scoped manager lint, and source/documentation diff checks passed; package manifests retain the repository's existing CRLF endings. Full lint remains at the established 138-error/0-warning backlog, and `ExcalidrawView.ts` retains its same 18 pre-existing unsafe-type findings. No further stress loop, memory run, SYL, export, backup, missing-file, mobile, or PDF Plus test is required |
| 2026-08-25 | Fenced null-API callbacks on the retired migration source | Moving the source React unmount before the first await eliminated the reproducible Electron freeze in both dirty popout→main and dirty main→popout tests, with edits preserved. The console then exposed two deterministic cleanup races: an already-started blur save reached autoexport after unmount, and the handoff's destination write caused `FileManager` to synchronize the still-discoverable retired source. Autoexport/dialog creation, blur post-save side effects, modify-event dispatch, and `synchronizeWithData()` now all reject a window-migrating/null-API source while leaving the replacement destination eligible. The crash invariant is also recorded in `AGENTS.md` and adjacent TSDoc so future lifecycle changes do not move unmount behind an asynchronous boundary | The final console-focused dirty round trip passed in both directions: no freeze, both edits persisted through close/reopen, destination interaction remained usable, and the `ExcalidrawView.save`/`synchronizeWithData` errors were gone. Existing PDF Plus errors were confirmed unrelated and remain out of scope |
| 2026-08-25 | Moved migration React teardown ahead of all asynchronous save work | Debugger tracing established that dirty migration invoked `forceSaveIfRequired()` three times (migration callback, `onClose()`, then `onUnloadFile()`) and that the reproducible freeze began specifically at `excalidrawRoot.unmount()`. Moving unmount outside `closeLeafView()` still froze, disproving reentrancy as the root cause and isolating the unsafe interval to the awaited synchronization/compression before teardown. The migration callback now synchronously captures one coherent save snapshot, unmounts immediately, and performs its sole flush from captured drawing-owned data; `onClose()`/`onUnloadFile()` retain only non-save cleanup for that migration. All non-migration lifecycle paths keep their original save-before-unmount behavior | Static/build validation precedes one risk-limited dirty popout→main rerun. Acceptance requires exactly the previously failing workflow: the destination appears without a freeze, the unique edit is immediately present and survives close/reopen, and no new Excalidraw console error appears. Stop after the first attempt if Obsidian still freezes |
| 2026-08-25 | Removed native file access from dirty popout→main teardown | The diagnostic-free smoke test first lost the popout edit and froze twice. Marking migration earlier and awaiting a main-realm Vault write made the edit durable but still froze twice, proving that any native write initiated by the old popout migration callback is unsafe. The source now performs serialization only and registers a bounded serialized-text handoff; after the old view closes, the replacement main view consumes and persists it before parsing. Main→popout keeps the simpler direct persistence path because the source main realm is not recycled | Production build, library build, unused-symbol lint, bundle syntax, scoped lint, and diff checking precede one focused rerun of the exact failing popout→main dirty migration. Acceptance requires no freeze, the edit to survive destination load and close/reopen, and no new Excalidraw console error. Also make one dirty main→popout move to confirm its already-working direction remains intact. No repeated cycles, memory, SYL, backup, export, missing-file, or mobile test is required |
| 2026-08-25 | Removed temporary Phase 0 diagnostics from the delivery branch | Preserved the exact validated source and instrumentation on local branch `performance-refactor-1b-instrumented`, then removed diagnostic imports, events, counters, timing callbacks, reason-only parameters, and the manual console checkpoint from production source. The backup queue, save coordinator, package leases, loader termination, Canvas-node removal, save indexes/snapshot, classification fallback, modal observer fix, and progressive image batching remain intact. Removed the locally installed Madge dependency and generated lockfile churn from the PR while keeping master’s existing script entry and the independent repository-zip script requested for delivery. The untracked handoff folder was removed at the end of batch 2 after its durable decisions and sole remaining optimization opportunity were consolidated into this plan | Production and library builds, unused-symbol lint, targeted lint, bundle syntax, diagnostic-prefix search, and scoped diff checking passed. Full lint remains exactly at its established 138-error/0-warning backlog, and the diagnostic-free production bundle is 4,821,700 bytes. The final risk-based runtime smoke test is one MOC EA main→popout→main round trip with one edit, close/reopen durability, progressive image completion, and no freeze or new console error; repeated migration, memory, SYL, backup, export, missing-file, and mobile retests are not required for this cleanup |
| 2026-08-25 | Restored bounded progressive image presentation and closed the pre-PR checkpoint | Live-view loads sort embedded-file work toward the image IDs intersecting the initial viewport, publish no more than eight files per batch, and wait for an owning-window paint opportunity before draining another immediately available batch. A 250 ms fallback prevents a hidden or destroyed window from holding loader completion. Non-view consumers do not opt in. The MOC EA viewport contained all 46 image IDs, so ordering did not distinguish them in this scene; bounded publication itself supplied the visible progress | Both MOC EA runs completed all 46 files in seven batches with `terminalState=completed`, scheduled background validation, emitted no changed files, and reported no errors. The startup-contention run took 9.16 seconds and first displayed an image at about four seconds; after settling, the first image appeared at about one second and completion took about eight seconds (diagnostic loader duration 9.84 seconds). The maximum synchronous batch fell from the earlier 37-file/628 ms publication to 346 ms, but total publication work increased and panning remained choppy. Cached SVG materialization, not hashing or save synchronization, is the remaining dominant interaction risk and stays parked until after the migration architecture decision |
| 2026-08-25 | Reverted the Phase 1C migration prototype before preparing the Phase 1A/1B PR | Preserved committed 1C.1/1C.2 on the original `performance-refactor` branch, stashed the rejected plugin 1C.3 bitmap handoff and all sibling-fork bitmap changes under explicit names, and created the delivery branch at the validated end of Phase 1B. The sibling fork source was clean and master-equivalent, and its clean Obsidian artifact replaced the experimental local runtime. The handoff folder remained untracked and outside that delivery; it was removed after batch 2 was accepted and its durable conclusions were consolidated here | This avoided carrying the prototype's 17-second destination `addFiles()` pause, approximately 2.19 GB heap peak, and source-window teardown freezes into the PR. The Phase 1A/1B commits and independent repository-zip script remain in history. Future work resumed with the persistent-main-runtime feasibility spike documented above |
| 2026-08-25 | Runtime-validated and closed Phase 1B.4b | SYL's asynchronous compression provided repeated in-flight edit windows. Each completed save advanced only its owned revision: when newer edits existed, diagnostics retained `dirty=1` and immediately consumed the single merged pending request. Continued drawing overlapped several successive 0.69–1.42 second saves, so the run produced nine trailing-queue updates and seven trailing executions rather than the single execution expected from three quick edits; this is correct one-active/one-pending behavior across multiple save generations, not an unbounded concurrent queue. Once editing stopped, revision 28 completed with `currentRevision=28`, `savedRevision=28`, and `dirty=0`. No request used the former `save.skipped reason=save-in-flight` path | The forced-save path waited through its trailing work before completing and its scene-file loaders reached `terminalState=completed`. Immediate close scheduled the established delayed view-unload write for revision 31; the same-revision overlapping request was recognized as satisfied, Canvas nodes were removed, and the reopened view accepted the delayed write update from 3,670 to 3,671 elements. The final checkpoint reports 14 actual saves, 13 completed backup writes before the checkpoint, one harmless same-revision coalescing event, and no failure/stall/timeout marker. No regression was reported while exercising the `[[` suggester and durable reopen workflow. No additional popout, MOC EA, memory, export, backup, or mobile test is required for this checkpoint |
| 2026-08-25 | Implemented Phase 1B.4b revision tracking, bounded trailing saves, and teardown flush | Traced the old dirty boolean against every save completion/early return, `clearDirty()` load/reload path, durable Excalidraw increment, external synchronization semaphore, autosave timer, force-save busy policy, and unload/migration sequence. Durable increments provide the precise low-overhead edit boundary, including changes made after a save snapshot while compression is asynchronous; no new full-scene hashing was introduced. Requests execute through one promise loop, merge into one latest trailing request while preserving forced-save priority and autoexport requirements, and carry explicit terminal results so failed/skipped work cannot advance the saved revision. Save-triggered `loadDrawing()` cannot clear the active revision. Close/navigation waits for the loop, then persists only if a newer revision remains. The pre-existing 200 ms Electron popout-unload write workaround is retained | Production build passes with the unchanged 33 Rollup circular warnings. The new coordinator remains clean under targeted ESLint; `ExcalidrawView.ts` retains its exact 18 pre-existing unsafe-type findings, and full lint remains exactly 138 errors/0 warnings. `npm run code:unused`, `npm run madge`, bundle syntax, and `git diff --check` pass. The diagnostic bundle is 4,848,203 bytes, 4,433 bytes above Phase 1B.4a and 394,677 bytes below 5 MiB. Runtime acceptance uses SYL only to provide a reliable compression window: start one manual save, create another durable element while compression is active, and require `saveCoordinator.trailingQueued` followed by exactly one `saveCoordinator.trailingStart`; the first completion must remain dirty with `currentRevision>savedRevision`, the trailing completion must equalize revisions and clear dirty, and no `save.skipped reason=save-in-flight` may occur. Add one final element and immediately close/reopen to validate `flush()` durability. As a targeted text-edit regression, type `[[` once and confirm the suggester remains open without a save interrupting active text. No MOC EA, image-loader, backup, export-output, repeated migration, memory, mobile, or broad performance rerun is required |
| 2026-08-25 | Runtime-validated and closed Phase 1B.4a | The disposable drawing produced an ordinary autosave with `reason=direct force=0 autosaving=1`, a manual titlebar force-save with `refreshSceneFiles=1`, and a window-blur force-save with `refreshSceneFiles=0`. Both migration directions rebuilt the appropriate window runtime; returning to main serialized the dirty four-element scene through the established `save.viewUnloadScheduled` path, deleted the abandoned popout package, and then accepted the delayed disk update. Final unsaved close serialized five elements through the same teardown path, and reopen parsed all five. All five scene-file loaders reached `terminalState=completed` | Public routing, timer ownership, force-save policy, teardown persistence, package ownership, and durable reopen all meet acceptance. One non-forced direct request arrived 8.4 ms after the final forced teardown save began and recorded `save.skipped reason=save-in-flight`; the winning save snapshot already contained the same five elements and reopened durably. This is the preserved pre-coordinator behavior and supplies a focused baseline for Phase 1B.4b trailing coalescing rather than blocking the mechanical checkpoint. The filtered trace contains no failure, stalled-loader, or timeout marker |
| 2026-08-25 | Implemented Phase 1B.4a mechanical `ViewSaveCoordinator` extraction | Audited public and internal `save()`, `forceSave()`, `forceSaveIfRequired()`, dirty-state, autosave, unload/close, window-blur, link-navigation, synchronization, and external timer call sites before editing. The new view-scoped coordinator owns orchestration while the view retains the `super.save()`-dependent serialization implementation and thin compatibility delegates. `FileManager` can still read, clear, and invoke `autosaveTimer`/`autosaveFunction`; all paths still share the existing view semaphores. Internal autosave and teardown requests still re-enter the public `save()` facade, preserving interception compatibility. No revision, coalescing, cache, migration, loader, export, or serialization behavior was added | Production build and bundle syntax pass with the unchanged 33 Rollup circular warnings. The new coordinator has zero targeted ESLint findings; `ExcalidrawView.ts` retains its exact 18 pre-existing unsafe-type findings, and full lint remains exactly 138 errors/0 warnings. `npm run code:unused`, the repository `npm run madge`, and `git diff --check` pass. The diagnostic bundle is 4,843,770 bytes, 1,785 bytes above the preceding scanner-cleanup checkpoint and 399,110 bytes below 5 MiB. Runtime acceptance is one small disposable drawing: validate one autosave, one manual titlebar force-save, one window-blur save, one unsaved close/reopen, and one main-to-popout-to-main migration with a dirty edit during the return. The trace must retain the expected direct/manual reasons and blur/manual scene-refresh policy; each save must reach either normal completion or the existing view-unload scheduled-write terminal path, every force-save and loader must complete, the dirty indicator must clear after ordinary completed persistence, and every edit must survive reopen. This targets coordinator routing, public facade compatibility, timer ownership, and the teardown path without repeating MOC EA/SYL performance, missing-asset, backup-queue, autoexport-output, or repeated memory-cycle tests |
| 2026-08-25 | Cleared Obsidian CodeScanner's nine `globalThis` popout warnings | Audited all four `PackageManager` and five Phase 0 diagnostic references against the per-window runtime architecture and the existing Rollup-injected `mainDocument`/`deliberateFetch` exceptions. No injection workaround was needed. Package comparison requires the plugin bundle's main realm, already represented by unqualified `window` throughout the same manager; renaming `setPackage(window, ...)` to `setPackage(win, ...)` makes that comparison unambiguous. Performance diagnostics are intentionally one main-window-owned singleton, so local-storage enablement, heap/timing reads, and the manual console checkpoint now use `window` with a narrow `PerformanceDiagnosticsWindow` extension. No package ownership, host-adapter lifetime, persistence, timing, or diagnostic payload changed | Targeted ESLint passes with zero findings in both changed files; `rg globalThis src` returns no matches. Full `npm run code` improved from 138 errors/9 warnings to the same 138-error backlog and zero warnings. Production build, bundle syntax, `npm run code:unused`, `npm run madge`, and `git diff --check` pass with the unchanged 33 Rollup circular warnings. The bundle is 4,841,985 bytes, 60 bytes smaller than commit `67352c99` and 400,895 bytes below 5 MiB. A separate manual test is not warranted for scanner-only lexical substitutions; the next popout-bearing runtime test should simply retain the existing diagnostic assertions that the main package is labelled `main`, a migrated runtime is labelled `popout`, the popout package is deleted on return, and `EXCALIDRAW_PERF_PHASE0_CHECKPOINT()` remains callable from the main DevTools console |
| 2026-08-24 | Runtime-validated and closed the inline `[[` suggester/save race | During the original reproduction, two equations and an actively edited text/link produced numerous scene changes while `saveRequest.count` remained at its earlier value of one; opening and using the body-portaled link suggester therefore caused no observer save or synchronization reload. After the text was committed and the final dirty edit was made, opening the real command-palette modal produced the expected `save.request reason=direct force=0 preventReload=1 dirty=1`. Synchronization deliberately reported `changed=1`, reloaded outside text-edit mode, serialized two equations plus one text element, completed the disk/backup writes, and the subsequent reopen parsed all four scene elements and loaded both equation files | The fix covers the reported interruption and preserves the adjacent modal durability safeguard. The modal-triggered save completed in 163.80 ms; its scene loader and the reopen loader both reached `terminalState=completed`. Teardown released the main package lease and purged Canvas nodes to zero. The filtered trace contains no failure marker. No further MOC EA, SYL, popout, export, backup, or mobile test is required before Phase 1B.4 |
| 2026-08-24 | Fixed the pre-Phase-1B.4 inline `[[` suggester/save race | Reconfirmed the exact lifecycle before editing. `SuggestionModal.open()` appends `.suggestion-container` directly to the input's document body. `ObserverManager` observed every direct body child addition and, despite its modal-specific name and comment, never checked the added node's identity; on a dirty drawing it called `save()`. After an equation duplicate made synchronization report a change, that unintended save called `loadDrawing()` and ended text editing before the suggester could be used. The observer now requires the sole added node to be a cross-window-safe `Element` matching `.modal-container`. This preserves the intended pre-modal save for Settings, command palette, and other Obsidian modals while excluding suggestion, menu, popover, and other body portals. Added a concise 2.27.0 release-note fix; no locale string or public API changed | Targeted ESLint is clean for `ObserverManager.ts` and `Messages.ts`. Production build and bundle syntax pass with the unchanged 33 Rollup circular warnings; `npm run code:unused`, `npm run madge`, and `git diff --check` pass. Full lint remains exactly 138 errors/9 warnings. The combined diagnostic bundle is 4,842,045 bytes, 243 bytes above the runtime-validated Phase 1B.3b build and 400,835 bytes below 5 MiB. Runtime acceptance must pair the original reproduction with the adjacent high-risk safeguard: create and duplicate a LaTeX formula, begin a text element, type `[[`, confirm the suggester opens without any save or loss of text editing, choose one suggestion, and continue typing; then commit the text, make one more dirty edit, immediately open the command palette, and confirm the real modal still triggers and completes a save. Close/reopen must retain the link and final edit. No MOC EA, SYL, popout, loader, export, backup, or mobile rerun is required |
| 2026-08-24 | Runtime-validated and closed Phase 1B.3b | The small SVG-autoexport drawing exercised one window-blur save and one titlebar save between the supplied checkpoints. Blur recorded `refreshSceneFiles=0 triggerAutoexport=1`, persisted two elements, scheduled/completed SVG export in 20.40 ms, and issued no `force-save:window-blur` scene-file request. Manual titlebar save recorded `refreshSceneFiles=1 triggerAutoexport=1`, persisted three elements, scheduled/completed SVG export in 17.00 ms, and completed the matching scene-file request. Closing and reopening parsed all three elements | The trace meets both policy branches and the documented autoexport contract. All three physical saves and SVG exports completed; every scene loader reached `terminalState=completed`; the main package lease released/reacquired normally; no failure marker appears. The initial setup save used the public default `reason=unspecified`, which is expected and outside the two policy assertions. The user separately confirmed the previously diagnosed inline `[[` race remained present; it is now the isolated correctness checkpoint immediately above, before Phase 1B.4 |
| 2026-08-24 | Implemented Phase 1B.3b explicit save side-effect policy | Audited every `save()`, `forceSave()`, private force-save-policy call, autoexport branch, export-manager delegate, and `onTriggerAutoexportHook` reference before editing. The first candidate was to suppress autoexport on window blur, but the README and hook TSDoc establish that autoexport is a save-time user contract. The implementation therefore separates `refreshSceneFiles` from `triggerAutoexport` without changing either public facade: ordinary/public force saves select both; window blur selects no scene-file refresh but retains autoexport. The save-owned diagnostic reason now reaches `save.request`, `autoexport.scheduled`, and `save.complete`, while force-save request/completion records both policy dimensions. A private suppression path exists for a future genuinely internal durability reason, but no existing save category is silently opted into it | Production build and `node --check dist/main.js` pass on Node 22.22.2 with the unchanged 33 Rollup circular warnings. `npm run code:unused`, `npm run madge`, and `git diff --check` pass. Full lint remains at exactly 138 errors and 9 warnings; targeted `ExcalidrawView.ts` lint retains its exact 18 pre-existing unsafe-type findings with none on a changed line. The diagnostic bundle is 4,841,802 bytes, 915 bytes above Phase 1B.3a and 401,078 bytes below 5 MiB. Runtime acceptance is deliberately one small main-window drawing with SVG autoexport enabled: establish its SVG with a manual save, edit once and blur the Obsidian window, then confirm the edit persists and the SVG updates. The trace must show `reason=window-blur refreshSceneFiles=0 triggerAutoexport=1`, `autoexport.scheduled reason=window-blur kind=svg`, and no `sceneFiles.request reason=force-save:window-blur`. Make a second edit and use the titlebar save once; confirm `reason=manual-titlebar refreshSceneFiles=1 triggerAutoexport=1`, a matching forced scene-file request, an SVG update, and durable reopen. This targets the highest-risk public autoexport regression without repeating MOC EA, SYL, popout, loader, backup, or mobile tests |
| 2026-08-24 | Runtime-validated and closed Phase 1B.3a | A manual popout titlebar save scheduled a 9,430-byte backup with `coalesced=0`; the IndexedDB transaction completed 3.50 ms after its 50 ms delay, and the drawing returned to main/reopened with all eight elements. After the file was renamed, a second main-window titlebar save scheduled 9,756 bytes and completed its backup transaction in 4.80 ms; close/reopen parsed all nine elements. The disposable drawing then deleted and closed normally. Final diagnostics reported exactly two backup schedules and two physical writes, with no `backupCoalesced` count, `ImageCache.backupWrites` failure, or other error | Runtime integration confirms that the main-window-owned queue continues after a popout save, transaction-completion callbacks fire, renamed drawings persist, and deletion does not introduce a lifecycle error. The run did not place a second payload inside the 50 ms pending window and deletion occurred after the second write completed, so runtime did not exercise `coalesced=1` or pending cancellation; the deterministic harness remains the evidence for latest-payload replacement, one-active/one-trailing ordering, maximum concurrency one, flush, and pending cancellation. All seven scene loaders reached `terminalState=completed`; the popout package was deleted on return to main; Canvas purges reached zero. No SYL/MOC timing or export retest was required |
| 2026-08-24 | Implemented Phase 1B.3a plugin-global drawing-backup queue | Audited all backup reads/writes/removals, save scheduling, file rename/delete handlers, cache clearing, plugin unload, and autoexport side effects before editing. Added a dependency-injected `BackupPersistenceQueue` keyed by vault path rather than by view, because the same drawing can be represented by multiple views or migrate between windows. Scheduling replaces the pending payload/callback, permits only one IndexedDB transaction plus one trailing latest payload, and keeps the historical 50 ms delay. `ImageCache.addBAKToCache()` now awaits transaction completion. File rename flushes the path first; deletion and backup-cache clear cancel queued data and wait for an active write; image-cache clear deliberately does not touch backups; unload clears timers without starting more persistence. The view's existing backup diagnostics now emit `coalesced=0/1` and count physical writes separately. Export behavior is unchanged | A deterministic queue harness passed latest-payload replacement, one-active/one-trailing ordering, maximum concurrency of one, callback replacement, pending cancellation, and immediate flush. Targeted ESLint passes for the new queue, `ImageCache.ts`, and `FileManager.ts`; `ExcalidrawView.ts` retains exactly its 18 pre-existing findings. Production build and bundle syntax pass with the unchanged 33 Rollup circular warnings. `npm run code:unused`, `npm run madge`, and `git diff --check` pass; full lint remains exactly 138 errors/9 warnings. The final build is 4,840,887 bytes, 2,360 bytes above Phase 1B.2c and 401,993 bytes below 5 MiB. Runtime acceptance is intentionally small: use one disposable non-empty drawing, move it to a popout, make one edit and manually save, and wait for matching `backup.scheduled coalesced=0` plus `backup.complete`; return it to main and reopen to confirm persistence. Make another edit/manual save and immediately rename the file; after 200 ms, close/reopen the renamed drawing and confirm the edit. Finally make one more edit/manual save and immediately delete the disposable drawing; there must be no unfiltered error or later backup completion for that canceled save. Share the filtered Phase 0 trace and report any unfiltered error. This covers the highest-risk main-window timer ownership, transaction completion, rename flush, and delete cancellation without repeating SYL, MOC EA, loader, export, or repeated-migration tests |
| 2026-08-24 | Runtime-validated and closed Phase 1B.2c | In a popout disposable drawing, equation creation/duplication caused the expected synchronization change, and both retained view-unload serialization calls reported `snapshotReused=1`/`snapshotMs=0`; reopening in main restored all three equations and the linked text. After deleting one equation and blur-saving, serialization reused the snapshot with one deleted element, and reopen restored the two remaining equations. A compatibility-mode blur save serialized one reused snapshot and reopened all eight elements. The Sidecar-off SYL save serialized/reopened 3,655 elements, 1,734 text entries, and 169 embedded files | SYL synchronization was 22.40 ms and metadata generation 5.40 ms: modestly above the Phase 1B.2b two-run averages but below its 37.20/52.10 ms pre-indexing acceptance reference, and respectively 87.8%/92.9% below the Phase 0 baselines. `save.serialize` reported `snapshotReused=1 snapshotMs=0`; all relevant loaders completed, the popout package was deleted, and the user reported no unfiltered errors. The user also reproduced an inline `[[` suggester interruption after duplicating an equation. Its trace shows `save.request force=0 preventReload=1 autosaving=0`, followed by `syncChanged=1` and `save.syncLoadDrawing`. Code tracing identifies the broad pre-existing `ObserverManager` body-child mutation hook: the suggester appends its `.suggestion-container` to `body`, the observer saves the dirty drawing, and equation duplicate synchronization reloads the scene, ending text editing. Snapshot reuse occurs only after that reload decision and did not cause the race; any fix belongs in a separate correctness checkpoint with modal/command-palette regression coverage |
| 2026-08-24 | Implemented Phase 1B.2c coherent save snapshot plumbing | Traced every `prepareGetViewData()`, `getScene()`, and `syncElements()` caller, the Markdown/compatibility serialization branches, synchronization-triggered `loadDrawing()`, selected-ID mutation, deleted-element concatenation, Markdown-image forced persistence, and the long-standing Electron popout-unload workaround. `save()` now obtains one app-state object, builds its scene from that object, and captures deleted elements in the same measured snapshot stage. It reuses those values for synchronization, reload, and serialization. `getSceneWithAppState()` and `prepareGetViewDataFromSnapshot()` are private; existing public facades retain their exact signatures and still capture current state when called independently. The view-unload path retains both compression calls and the 200 ms delayed write rather than removing an incompletely understood workaround | Production build and bundle syntax pass on Node 22.22.2 with the unchanged 33 Rollup circular warnings. `npm run code:unused`, `npm run madge`, and `git diff --check` pass. Full lint remains at exactly 138 errors and 9 warnings; targeted `ExcalidrawView.ts` lint retains its 18 pre-existing unsafe-type findings with none on a changed line. The diagnostic bundle is 4,838,527 bytes, 296 bytes above Phase 1B.2b and 404,353 bytes below 5 MiB. Runtime acceptance is risk-based: in a disposable Markdown drawing already moved to a popout, create one equation, ordinarily duplicate it twice, add linked text, and immediately close the popout without a deliberate save; after the delayed write, reopen in main and verify all three equations and the linked text. Delete one equation, make another visible edit, blur-save, and reopen to verify two equations plus the edit. This covers synchronization change, deleted elements, metadata, and view-unload persistence. Then make/save/reopen one edit in a disposable legacy `.excalidraw` file to guard compatibility serialization. Finally, after a plugin reload, make one Sidecar-off SYL blur save: its `save.serialize` record must show `snapshotReused=1 snapshotMs=0`, synchronization must remain near the Phase 1B.2b 15.50 ms average/19.60 ms maximum, and the drawing must reopen with the edit. In Markdown mode `save.serialize files=0` is expected because the reused sync-owned scene has already cleared transient binary payloads; embedded-file registries and reopened images must remain intact. No MOC EA, broad loader, package-lease, or repeated save test is required |
| 2026-08-24 | Runtime-validated and closed Phase 1B.2b | In a disposable drawing, one equation was ordinarily duplicated twice before the first save. Synchronization reported `changed=1` for three elements, serialization recorded `equations=3`, the synchronization reload reached `terminalState=completed` with all three binary files, and close/reopen parsed three elements and emitted all three equations. After deleting one, synchronization again reported `changed=1`, serialization recorded two active equations plus one deleted element, and the final close/reopen parsed and emitted exactly two. On SYL, two Sidecar-off blur saves at 3,655–3,656 elements/1,734 texts/169 embedded files averaged 15.50 ms in `saveSyncElements` with a 19.60 ms maximum | Duplicate split and cleanup behavior passed the mutation-sensitive regression. SYL synchronization improved 58.3% from Phase 1B.2a's 37.20 ms average and 62.4% from its 52.10 ms maximum; relative to Phase 0's 183.96 ms average, the combined 1B.2 indexing work is 91.6% lower. Metadata remained stable at 2.30 ms average. Both blur saves retained `refreshSceneFiles=0`, completed in 762.10/780.10 ms, and compression was stable at 676.40/676.20 ms. The initial 169-file loader and later 14-file synchronization loader both completed, and the filtered traces contain no failure marker |
| 2026-08-24 | Implemented Phase 1B.2b mutation-aware image grouping | Audited `syncFiles()` and all duplicate-image, equation, Mermaid, Markdown-image, pasted-image, URL/local-file, registry, loader, and explicit independent-duplicate paths before editing. One initial scene pass now constructs ordered images, the immutable original `fileIds` traversal, the membership set, and live file-ID groups. When the legacy duplicate logic assigns a new ID, it still sorts a copy of the current original-ID group with the exact prior comparator, mutates the same newest element, removes it from that group, and adds it to the new-ID group. This preserves repeated-duplicate behavior while eliminating both filter-inside-loop scene scans. A deterministic 5,000-case comparison, including equal timestamps and groups of two through nine duplicates, produced identical final element-to-file-ID assignments | Production build and bundle syntax pass on Node 22.22.2 with the unchanged 33 Rollup circular warnings. `npm run code:unused`, `npm run madge`, and `git diff --check` pass. Full lint remains at exactly 138 errors and 9 warnings; targeted `ExcalidrawData.ts` lint retains its 16 pre-existing unsafe-type findings with none on a changed line. The diagnostic bundle is 4,838,231 bytes, 145 bytes above Phase 1B.2a and 404,649 bytes below 5 MiB. Runtime acceptance is deliberately narrow: in a disposable drawing create one LaTeX equation and use ordinary Excalidraw duplication twice so three elements initially share its file ID; blur-save, close/reopen, verify all three render, delete one, blur-save, close/reopen, and verify two remain. This targets the mutation-sensitive registry split and cleanup behavior. Then run two small-edit blur saves on SYL with Sidecar off; `saveSyncElements` should not exceed the Phase 1B.2a 37.20 ms average/52.10 ms maximum and should improve if the removed file scans were material. No MOC EA, popout, general loader, linked-text, or ordinary image-deletion retest is required. Share the filtered diagnostic trace and whether any unfiltered errors appeared |
| 2026-08-24 | Runtime-validated and closed Phase 1B.2a on SYL without iPad Sidecar | Two blur saves on SYL contained 3,655–3,656 elements, 1,734 text entries, and 169 embedded files, matching the Phase 0 scale. `saveSyncElements` averaged 37.20 ms (52.10 ms maximum), down 79.8% from the 183.96 ms baseline. `serializeMetadata` averaged 2.60 ms (3.70 ms maximum), down 96.6% from 76.44 ms. Both saves persisted and completed; blur retained `refreshSceneFiles=0`; the initial 169-file load and subsequent 14-file synchronization load both reached `terminalState=completed` | The two changed hot paths comfortably beat the predefined 92/38 ms acceptance thresholds. Stringify averaged 40.55 ms versus the earlier 19.22 ms despite being untouched. Compression was 1,808.50 ms on its first worker use and 742.10 ms on the second, making total-save averages unsuitable for attributing this checkpoint; the warm second compression is near the historical 654.54 ms average. The filtered trace contains no lifecycle failure marker. Use the maintainer's drawing names going forward: MOC EA is the image-focused 245-element/46-file regression drawing; SYL is the text-heavy 3,654-element/1,734-text/169-file performance drawing |
| 2026-08-24 | Runtime-validated Phase 1B.2a correctness on MOC EA | Four completed saves on the 245–246-element/131-text MOC EA scene averaged 2.90 ms in `saveSyncElements`, 1.55 ms in `serializeMetadata`, 10.92 ms in stringify, 162.05 ms in compression, and 226.85 ms total. The first deletion save correctly reported `changed=1`, serialized 45 rather than 46 embedded files, and preserved one deleted element through its synchronization reload. After close/reopen the scene parsed with 246 elements and 45 embedded files. Three window-blur saves retained `refreshSceneFiles=0`; all seven loader runs reached `terminalState=completed`; both view teardowns removed Canvas nodes linearly to zero; the previously fixed transient classification fallback was exercised once | The changed registry-cleanup and durable-reopen paths are accepted on MOC EA, and the trace contains no lifecycle failure marker. This run is correctness evidence rather than the Phase 0 timing comparison; performance closure came from the separate same-scale SYL run |
| 2026-08-24 | Implemented Phase 1B.2a single-pass save indexes | Traced all `syncElements()`, `generateMD*()`, `prepareGetViewData()`, and scene snapshot call sites before changing the hot loops. `updateElementLinksFromScene()` and `updateTextElementsFromScene()` now share indexes built in one scene traversal; each index keeps the first eligible element for an ID, matching the former filtered-array `[0]` behavior. Metadata generation uses a fresh unique-ID index and stores `null` for duplicate IDs, preserving the prior requirement that a text-element link is serialized only when exactly one scene element has that ID. File registry and scene snapshot cleanup use sets rather than repeated array membership scans. No async boundary, save facade, output-section iteration order, duplicate-image mutation, or snapshot ownership changed | The raw Phase 0 round-2 source log establishes the comparison point on SYL at 3,654 elements/1,734 texts/169 files: five saves averaged 183.96 ms in `saveSyncElements`, 76.44 ms in `serializeMetadata`, 19.22 ms in stringify, 654.54 ms in compression, and 969.00 ms total. Production build passes on Node 22.22.2 with the unchanged 33 Rollup circular warnings; `node --check dist/main.js`, `npm run code:unused`, `npm run madge`, and `git diff --check` pass. Full lint remains at the exact 138-error/9-warning baseline with no finding on a changed line. The diagnostic bundle is 4,838,086 bytes, 260 bytes above the preceding checkpoint and 404,794 bytes below 5 MiB. Runtime acceptance deliberately splits risk coverage: MOC EA covers linked-text/image deletion and durable reopen; SYL provides the same-scale hot-path timing comparison |
| 2026-08-24 | Runtime-validated stable known-file classification and declassification | In the exact deconstruct/close/same-tab-edit/Back reproduction, the child save completed at 32,380.5 ms and parent loading began at 32,392.9 ms while metadata frontmatter was unavailable. `file.classificationFallback extension=md` fired once during parent parsing and once when the scene-file loader classified the embedded child; `knownExcalidrawFileFallback.count=2`. The loader then emitted the updated Excalidraw image normally, and the maintainer confirmed that the parent immediately displayed both circles instead of a Markdown embeddable. After removing the Excalidraw frontmatter from the disposable child and allowing metadata to refresh, it rendered as ordinary Markdown | The declassification checkpoint retained `knownExcalidrawFileFallback.count=2` with no third fallback, proving the metadata event removed the stable-set entry rather than leaving a stale Excalidraw classification. The declassified Markdown asset still loaded normally through the Markdown-rendering path. Every loader reached a terminal state and there was no `sceneFiles.loaderStalled`. The maintainer reported the issue resolved. This closes the separate correctness checkpoint without changing Phase 1B save policy |
| 2026-08-24 | Stabilized previously confirmed Excalidraw-file classification during transient metadata-cache gaps | Traced the exact deconstruct/save/back-navigation reproduction through file creation, metadata registration, same-leaf unload save, parent parsing, embedded-file classification, targeted dependency refresh, rename/delete handling, and every `isExcalidrawFile()` caller. The existing `excalidrawFiles` set already records files confirmed by metadata and removes them on a metadata `changed` event without Excalidraw frontmatter or on deletion. `isExcalidrawFile()` now consults live parsed frontmatter first; only when frontmatter is unavailable does it use that stable set. This avoids the observed Markdown misclassification without turning raw vault reads or arbitrary filename heuristics into a synchronous classification path. A temporary path-free diagnostic records fallback use | Production build passes with the unchanged 33 Rollup circular warnings; targeted `FileManager.ts` ESLint, `npm run code:unused`, `npm run madge`, bundle syntax, and `git diff --check` pass. Full lint remains at the exact 138-error/9-warning baseline. The bundle is 4,837,826 bytes, 173 bytes above Phase 1B.1a and 405,054 bytes below 5 MiB. Runtime acceptance: repeat the exact deconstruct → close child → same-tab open → add an unsaved second circle → Back sequence; the parent must immediately render the child as an Excalidraw image with both circles, and the trace should contain `file.classificationFallback extension=md` or `knownExcalidrawFileFallback.count>=1`. Then verify an ordinary Markdown embed still renders as Markdown. Finally, in a disposable drawing remove the `excalidraw-plugin` frontmatter, wait for metadata refresh, and confirm it is no longer opened/rendered as Excalidraw; this is the highest-risk stale-classification regression |
| 2026-08-24 | Runtime-validated Phase 1B.1a and isolated a pre-existing metadata-classification race | Window blur produced a forced disk write in 186.7 ms, completed with `refreshSceneFiles=0`/`loadSceneFilesMs=0`, and did not issue `sceneFiles.request reason=force-save:window-blur`. After reopen, the persisted scene contained the edit. Manual titlebar save then completed in 81.2 ms with `refreshSceneFiles=1` and a matching `force-save:manual-titlebar` loader run, preserving the compatibility path. The backing-image regression exercise uncovered a separate reproducible same-tab navigation race: the child save completed at 61,853.8 ms and parent `setViewData` began at 61,854.7 ms. The parent initially rendered the child as Markdown, then rendered it correctly after close/reopen | Phase 1B.1a acceptance passed for both the changed blur path and the preserved public/manual path. The race is not caused by Phase 1A/1B: navigation saved through the long-standing `forceSaveIfRequired()` path, while `PluginFileManager.isExcalidrawFile()` has relied solely on the live metadata cache since 2024. At the failing load, the parent parsed nine elements/one embedded file and its loader completed normally, consistent with a wrong transient file classification rather than a stalled loader or lost child save. The child was durably saved with two elements before navigation, explaining why reopening after metadata-cache convergence renders both circles correctly. Treat the classification fix as its own checkpoint rather than combining it with save-path optimization |
| 2026-08-24 | Decoupled window-blur persistence from scene-file refresh while preserving the public force-save facade (performance Phase 1B.1a) | Audited every `forceSave()`, `save()`, and `loadSceneFiles()` caller plus script/documentation references before changing behavior. Public and internal callers use `forceSave()` primarily as a disk-persistence guarantee, but some manual/recovery paths may depend on its historical refresh side effect. To avoid changing that compatibility surface, `forceSave()` still selects the original policy. A private policy method now makes the refresh decision explicit, and only the measured persistence-only window-blur callback selects `refreshSceneFiles=false`. The blur save still performs forced serialization, backup/autoexport behavior, embed-update notification, semaphore handling, and all existing active-tool guards | Production build passes with the unchanged 33 Rollup circular warnings; `node --check dist/main.js`, `npm run code:unused`, and `npm run madge` pass. Full lint retains the exact 138-error/9-warning baseline; targeted `ExcalidrawView.ts` lint retains its prior 18 unsafe-type errors with none on the new lines. The bundle is 4,837,653 bytes, 137 bytes above the Phase 1A.3 diagnostic bundle and 405,227 bytes below 5 MiB. Runtime acceptance is deliberately narrow and risk-based: edit a drawing, blur Obsidian, wait for the save, reopen it and confirm the edit persisted; the trace must contain `forceSave.request reason=window-blur refreshSceneFiles=0` and a completed forced save, with no `sceneFiles.request reason=force-save:window-blur`. Then use the manual save button once and confirm it still records `refreshSceneFiles=1` plus a matching `sceneFiles.request`, protecting the public/manual compatibility path. Finally change one already-visible backing image file and confirm the existing targeted synchronization refresh updates it; this guards the highest-impact adjacent regression without repeating broad image/popout testing |
| 2026-08-24 | Validated the Phase 1A.3 loader checkpoint on SYL and MOC EA | The first capture, despite its `large-terminal` checkpoint label, was MOC EA: it emitted all 46 files and completed normally in 9.05 seconds. Its subsequent command-save request started with no active loader and completed in 1.6 ms, demonstrating that completion released the loader and later work could advance. The later capture, despite its `normal` label, was SYL, the prior failure scene: it emitted all 169 files in five batches and completed normally in 7.51 seconds. The new diagnostic split identified zero missing vault files and three external/local entries, explaining why the missing-vault retry path was not applicable | All three `sceneFiles.runStart` records have matching `sceneFiles.runComplete terminalState=completed` records; there is no `sceneFiles.loaderStalled`, MOC EA closed cleanly to zero Canvas nodes, and the maintainer reported no unfiltered errors. This validates the normal terminal path, guards against false timeouts on both workloads, and shows SYL no longer leaves the manager wedged. Because every task settled, this run did not force the 30-second watchdog or exercise a missing-vault-file retry; those branches retain structural/build validation and should be targeted if an actual stalled or missing-vault case recurs rather than manufacturing another broad manual test now |
| 2026-08-24 | Bounded stalled scene-file loaders and isolated missing-file recovery (performance Phase 1A.3) | The raw 169-file capture published 168 files within about 16 seconds, then left one PromisePool task and `activeLoader` alive for the remainder of the run while six later requests queued. `EmbeddedFilesLoader` now resets a 30-second watchdog whenever any pool task settles; no-progress expiry marks the loader timed out, prevents late task results from being published, emits one final callback, clears PDF resources, and lets `ViewSceneFileManager` release the exact active loader and run its latest coalesced request. Every normal/failure/termination path records a terminal state. The retry loop now distinguishes missing vault files from URL/local-link entries and reloads only the missing IDs, preserving sync recovery without repeatedly touching a stalled external asset | Repeated production builds pass with the unchanged 33 Rollup circular warnings. Targeted ESLint is clean for `EmbeddedFileLoader.ts` and `ViewSceneFileManager.ts`; `npm run code:unused`, `npm run madge`, bundle syntax, and CRLF-aware `git diff --check` pass. Full `npm run code` retains the exact repository baseline of 138 errors and 9 warnings, with no finding in either changed loader file. The diagnostic bundle is 4,837,516 bytes, 405,364 bytes below 5 MiB. Runtime validation must use the same 169-file drawing: the initial request must reach `sceneFiles.runComplete terminalState=completed` or `timed-out`, `activeLoader` must be zero on a later checkpoint, a subsequent targeted/sync request must start rather than remain queued, and the 168 resolvable images must stay visible. Then make one missing vault image available and confirm its whitelisted retry loads it without a full-scene reload. The highest-risk regression is a false timeout during legitimate slow generation, so also open the fully resolvable 46-file representative drawing and confirm it completes normally without `sceneFiles.loaderStalled` |
| 2026-08-24 | Closed Phase 1A.2 and the Phase 1A.1 multi-view ownership risk after maintainer validation | Individual deletion emitted `before=7 after=6 mapEntryDeleted=1`; undo recreated node 7 and the embed remained usable. Main-window and both popout teardowns removed all seven nodes in order down to zero, after which purge remained zero. The added lifecycle markers showed unload, close request, and close completion with live file/root state. In the shared popout, acquiring the second view raised leases to 2; closing the first emitted `leases=1` with no package deletion and left the sibling usable; closing the second emitted exactly one popout deletion and `leases=0` | All requested diagnostic criteria passed and the maintainer reported no unfiltered console errors. Phase 1A.2 is complete and the explicit lease mechanism is validated for both repeated single-view migration and multiple views sharing one popout runtime. The separate retained-heap result remains open. The maintainer explicitly directed that `npm audit fix` must not be run because it previously caused runtime problems; the reported audit findings are believed to be development dependencies |
| 2026-08-24 | Fixed individual Canvas-node retention (performance Phase 1A.2) | Traced the sole `removeNode()` call from `CustomEmbeddable` plus the duplicate-ID replacement, clear, unload, migration, and destroy/purge paths. Individual cleanup now deletes the entry keyed by the Excalidraw element ID instead of incorrectly using `node.file.path`. It checks node identity before deleting that key so a stale effect cleanup cannot remove a newer replacement, and retains an identity-scan fallback for compatibility. No loader, save, package, or migration-handoff behavior was combined into this checkpoint. Added timing-only close/unload entry records because the supplied capture contained no final-tab-close marker, and installed the maintainer-authorized Madge development dependency without changing the existing script | Production builds pass with the unchanged 33 Rollup circular warnings; `node --check dist/main.js`, `npm run code:unused`, and CRLF-aware `git diff --check` pass. The diagnostic bundle is 4,835,882 bytes, 406,998 bytes below 5 MiB. Targeted lint is clean for `CanvasNodeFactory.ts`; the combined check reports only the pre-existing unsafe ref assignment at `CustomEmbeddable.tsx:1480`, outside the changed cleanup, while `ExcalidrawView.ts` retains exactly its existing 18 unsafe-type findings with none on the new diagnostic lines. The repository Madge script passes but covers only 8 root files; a supplemental TypeScript-aware run processes 229 source files and records a structural inventory of 46 cycles. Runtime acceptance requires one individual embedded Canvas/Markdown deletion to change the diagnostic map size by exactly one, undo to recreate a usable node, and final view teardown to leave zero nodes without a double-dispose error |
| 2026-08-24 | Reviewed the maintainer's Phase 1A.1 five-round-trip runtime capture | Across ten migrations the trace records five popout package creations and five deletions; `packageWindows` oscillates between 1 and 2 and every final popout lease reaches zero, validating explicit map/lease ownership for the single-view path. All ten post-baseline scene-file runs reached `runComplete`, so there is no new loader regression in this fully resolvable 46-file scene. Individual Canvas cleanup still remained `before=7 after=7 mapEntryDeleted=0`, confirming the separate Phase 1A.2 defect | The pre-test checkpoint was 841.95 MB and post-close forced GC was 1278.84 MB, a +436.89 MB delta versus the Phase 0 +435.63 MB result; retained-heap acceptance therefore did not improve. The capture has no final main-view `view.closeComplete` marker after cycle 5, so it cannot cleanly distinguish a missed final close from other retained popout/runtime references. The drawing had zero unresolved embedded files and therefore does not validate the Phase 1A.3 missing-asset path. Before closing 1A.1, run one two-view/same-popout lease test: closing the first view must leave one lease and a usable sibling; only the final release may delete the package |
| 2026-08-24 | Implemented explicit per-view ownership for window-scoped React/Excalidraw packages (performance Phase 1A.1) | Added a documented `PackageLease` contract and `PackageManager.acquirePackage()`. Each view captures its acquisition window and releases the lease after its React root and other window-bound resources are torn down. Releases are idempotent; multiple Excalidraw views in one window share a reference count; the last popout release disposes both typed host registrations and removes that window's package; the main runtime remains pinned for startup/fallback use. Removed the lifecycle decision that used the view's mutable post-migration `ownerWindow`, while retaining `getPackage()`/`deletePackage()` compatibility facades. No Canvas-node, loader, save, or migration-handoff behavior was combined into this checkpoint | The pre-change production build passed on Node 22.22.2 with the established 33 circular warnings and produced a 4,834,315-byte diagnostic bundle. Post-change production builds and `node --check dist/main.js` pass with the same warning baseline; `npm run code:unused` and `git diff --check` pass. Full `npm run code` retains the recorded repository baseline of 138 errors and 9 warnings, with no finding on a new lease/type/facade/view line. Targeted lint leaves only four Phase 0 `globalThis` diagnostic warnings in `PackageManager.ts`; `main.ts`/`ExcalidrawView.ts` retain their pre-existing no-unsafe findings. `npm run madge` remains unavailable because the dependency is not installed. The final bundle is 4,835,213 bytes (+898 bytes, 407,667 bytes below 5 MiB). Required runtime validation is five main↔popout round trips with Phase 0 diagnostics: package windows must oscillate with the active window set, every abandoned popout must emit final-lease/package deletion, sibling views in one popout must keep the runtime until the last closes, and final close plus forced GC must return heap substantially closer to the 842.00 MB baseline than the prior 1277.63 MB result. Also smoke-test cold startup, plugin reload, a restored popout, and moving a leaf in both directions; cross-window runtime deletion while a sibling view is still active is the highest-impact risk. Mobile needs only a basic open/close regression because native popout migration is desktop-specific |
| 2026-08-24 | Added Phase 0 performance diagnostics before the save/memory/popout optimization work | Added an opt-in `performanceDiagnostics` utility and instrumented the existing save, serialization/compression, image/scene-file, export, package, Canvas-node, view lifecycle, and window-migration paths. All records are emitted through the existing debug logger as one flat string prefixed `EXCALIDRAW_PERF_PHASE0`; no vault contents or file paths are logged. High-frequency `onChange`/full-scene-hash measurements are aggregated instead of logging per callback, and summaries are activity-driven rather than timer-driven to avoid introducing a diagnostic lifecycle leak | Full runtime validation requires the repository dependencies and Obsidian. In the provided VM, dependency installation remains blocked by registry DNS (`EAI_AGAIN`), so the production Rollup build cannot be completed here. Global TypeScript parsing reaches only the missing `node` type-definition blocker (`TS2688`) with no syntax diagnostics in the modified sources. Runtime capture is the next checkpoint and should cover continuous drawing/autosave, manual/blur save, image-heavy cold/warm load, main↔popout migration, and repeated open/close/migration memory behavior |
| 2026-08-24 | Extended Phase 0 diagnostics after reviewing the four baseline captures | Added stable scene-file `reason=` attribution across initial/reload, forced-save, sync, theme, ExcalidrawAutomate, retry, and active-leaf-validation paths; request records now include current API binary-file count, missing API files, unresolved embedded-file count, and explicit retry scheduling/execution. Warm cache reads now aggregate IndexedDB-read, dependency-check, cache-resolution, SVG Blob-read/parse/data-URL, raster object-URL, and total materialization durations plus cache-rejection reasons. `EXCALIDRAW_PERF_PHASE0_CHECKPOINT(label)` emits an on-demand flat-text summary/heap checkpoint for use immediately after DevTools forced GC. No save/image/migration behavior was optimized or fixed in this step | Local full build remains unavailable in the provided VM because the dependency tree cannot be completed through the blocked npm registry. Validate in the maintainer environment with `npm run dev`/`npm run build`, then rerun the focused save/reason, warm-cache, popout, and forced-GC lifecycle captures described with this checkpoint |
| 2026-08-23 | Removed duplicate native tooltips from registered element actions | Stopped assigning an HTML `title` attribute to buttons created for `registerElementActionProvider()` while retaining the action title as the button's `aria-label`. This follows the existing Excalidraw icon-button behavior: the styled tooltip remains, Chromium no longer creates a second native tooltip, and assistive technology keeps the accessible name | Targeted lint, production build, bundle syntax, and `git diff --check` are required before handoff. Highest-risk manual check: hover a registered action long enough for the browser tooltip delay and confirm exactly one styled tooltip appears; then inspect the button and confirm it has `aria-label` but no `title`. Also activate the action once to confirm pointer handling is unchanged |
| 2026-08-23 | Made declarative-settings breadcrumbs touch-accessible on Obsidian Mobile | Replaced the link-styled breadcrumb buttons with native anchors using Obsidian's `onClickEvent` convention, prevented the shared internal-hash delegate from processing the same activation, and added manipulation touch behavior plus mobile/tablet-only tap-target padding. Desktop remains visually compact, keyboard activation remains native, and failed unpublished navigation disables the anchor without leaving a live hash target. Removed the advanced underline thickness/offset styling flagged by Obsidian CodeScanner while retaining the basic underline on internal settings links | Targeted lint, production build, bundle syntax, and `git diff --check` are required before handoff. Highest-risk validation is unintended duplicate navigation or page jumps: tap a parent and the Excalidraw root breadcrumb on one physical phone, then click both once on desktop and activate one with the keyboard. Mobile emulation alone is insufficient because it did not reproduce the reported issue |
| 2026-08-23 | Finalized the 2.27.0 beta.5 release notes and declarative-settings handoff | Reordered the release notes to lead with user-visible settings improvements, followed by upstream Excalidraw features, fixes, maintenance, and Excalidraw Automate APIs. Consolidated implementation-heavy wording into a concise explanation that this is one of the plugin's largest internal maintenance releases, covering the settings and persistence architecture, lifecycle and manager boundaries, runtime packaging, React 19, and cache performance. Preserved the maintainer's `manifest-beta.json` bump to `2.27.0-beta.5` | Targeted release-note ESLint, production build, bundle syntax, and `git diff --check` pass. The leaner release notes reduce the final bundle by a further 1,722 bytes. The exact beta.5 build is 4,798,339 bytes, 73,417 bytes raw and 24,492 bytes gzip above a clean `master` build, and remains 444,541 bytes below 5 MiB |
| 2026-08-23 | Implemented declarative-settings checkpoint 7 and reviewed the complete branch against `master` | Removed the five checkpoint-numbered page factories in favor of semantic page-family names and made legacy rendering consume one `getSettingsPages()` result. Moved filename, grid, TODO, and embed/auto-export component references from tab lifetime into a state object owned by one generated settings tree, preserving live cross-control behavior without retaining detached controls after a rebuild. Removed the unused cached declaration array, the unused adapter batch method, unused action/group/file/folder/color/textarea compatibility branches, the unused `navigateToSearchResult` declaration, an unnecessary changed return type, and an unreferenced toolbar class. Deduplicated the recovery prompt's button construction. Review also found that Markdown export rebuilt declarations through the live binding adapter; separated export-only builds from live binding registration so selecting **Copy settings** cannot redirect later changes to an unmounted tree. Retained the default-enabled `useDeclarativeSettings` compatibility preference, legacy DOM Markdown export, persistence/recovery safeguards, guarded unpublished navigation, and custom integrated renderers because each remains actively required. Final source-map attribution shows that the branch's raw bundle growth is primarily `settings.ts` (about 35.6 KB), compressed/generated payloads including maintained locale additions (about 12.1 KB), English setting text (about 6.9 KB), settings recovery management (about 7.9 KB across manager/store/prompt/writer/validation), the binding and dual-render adapters (about 5.7 KB), Markdown export/navigation (about 2.2 KB), and release notes (about 0.7 KB); no new runtime dependency accounts for the increase | A clean `master` production build is 4,724,922 bytes. After final release-note cleanup, the branch build is 4,798,339 bytes: +73,417 bytes raw and +24,492 bytes gzip, while remaining 444,541 bytes below 5 MiB. Cleanup reduced the branch by 2,450 bytes from 4,800,789. Targeted ESLint and private-member/reference audits pass for every cleanup file; `npm run code:unused`, `npm run build`, `npm run lib`, bundle syntax, `git diff --check`, and unchanged Obsidian `1.8.7` pins pass. Full `npm run code` retains the established 138-error repository backlog with no finding in a cleanup file; the production build retains the established 33 circular-dependency warnings. Maintainer authorized the final commit; the most focused post-commit smoke scenarios remain copying declarative settings before mutating a dependent control, exercising auto-export/embed-option and dynamic-grid dependencies in legacy mode, and confirming filename-preview updates from both filename controls and Compatibility mode |
| 2026-08-23 | Combined declarative-settings checkpoints 5 and 6: final layout/search and activation audit | Confirmed the hierarchy already follows the approved grouping rule and retained the persisted compatibility preference as a supported debugging/user fallback rather than transitional code. The complete non-empty definition tree is returned only on Obsidian 1.13+ when that preference is enabled; otherwise the empty-array contract deliberately invokes the shared legacy renderer. Renamed the last `Converted` helpers and replaced their obsolete pre-activation TSDoc. Audited sibling page names across every shipped locale and found no collisions. Russian alone lacked four maintained page metadata strings, so Fonts, its description, Offline CJK support, and PDF Export Settings now remain localized instead of falling back to English. Audited rendered/integrated declarations for aliases and confirmed utilities, breadcrumbs, videos, descriptions, and Mastery are marked non-searchable so filtered results are not crowded | Targeted ESLint, `npm run code:unused`, production build, bundle syntax, `git diff --check`, the locale-path audit, and unchanged Obsidian `1.8.7` pins pass. `dist/main.js` is 4,800,789 bytes, only 79 bytes larger than the completed 4E build. Maintainer validation confirmed ordinary and integrated search results, deep page navigation and clickable breadcrumbs, and restart switching between searchable and legacy layouts in both directions. The final checkpoint will compare the complete branch against `master` and attribute/remediate bundle growth |
| 2026-08-23 | Implemented declarative-settings checkpoint 4E and final 4D follow-ups | Added AI as a shared page in its original position after Saving. AI enablement, session usage, verbose diagnostics, and both token limits have independent declarations for focused Obsidian search results and complete Markdown export. Provider profiles plus text/multimodal and image models remain one full-width integrated declaration because profile rename/removal/default restoration must update model references as one state machine; both layouts invoke the same editor logic and the existing settings manager remains responsible for encrypting provider keys on disk. Removed the standalone AI section renderer. Installed-script settings retain their conditional location under Excalidraw Automate, fall back safely during pre-layout indexing, and now ask a mounted settings tab to rebuild when a script saves its declarations. Replaced the unsuccessful delegated legacy hash-link handler with lifecycle-managed direct handlers bound to each rendered link and its active-tab target | Maintainer testing confirmed the AI settings, live installed-script page refresh, and the legacy PDF/Markdown cross-links. Release notes call out the moved installed-script location. Targeted settings/release-note ESLint, quiet Excalidraw Automate ESLint, `npm run code:unused`, `npm run lib`, production build, bundle syntax, `git diff --check`, and the unchanged Obsidian `1.8.7` pins pass; `main.ts` retains its four unrelated existing unpublished-API lint findings. Final review found no duplicate AI renderer, duplicate script-refresh path, stale delegated link handler, or unnecessary declaration left in this batch |
| 2026-08-23 | Closed checkpoint 4D after maintainer validation and final UI corrections | Maintainer validation confirmed Excalidraw Automate startup behavior and the rest of the 4D batch, then identified four focused presentation/dependency issues. Combined each declarative page's utility toolbar and breadcrumbs into one full-width rendered setting, centered both, and removed the separate setting-row divider and excess spacing. Fixed Taskbone search-result rendering by expressing API-key disabled state as the canonical control predicate applied after input creation, rather than relying on `capture` before the adapter's final row state. Replaced the long startup-script action text with dynamic Lucide `file-code-2`/`file-plus-2` icons and localized Open/Create tooltips. Added one lifecycle-managed legacy link delegate that opens all folded ancestor `<details>` elements and scrolls to the target, making the PDF Export/Markdown Reading Mode cross-links work in the single-page layout as well. Final review found no superseded breadcrumb definition, standalone 4D renderer, unused symbol, or duplicated behavior implementation worth retaining | Targeted ESLint, `npm run code:unused`, `npm run build`, `npm run lib`, `node --check dist/main.js`, `git diff --check`, and the unchanged `1.8.7` dependency/minimum assertion passed. `dist/main.js` is 4,797,578 bytes. The final fixes are localized to initial disabled-state evaluation, header composition/CSS, one icon-button presentation, and legacy in-page navigation; maintainer authorized committing once addressed. Lowest-cost post-commit smoke checks are opening Taskbone from search while disabled, hovering the startup file icon, and selecting PDF Export once in legacy mode |
| 2026-08-23 | Implemented declarative-settings checkpoint 4D: Fonts, Miscellaneous features, Excalidraw Automate, and Compatibility | Extended the shared page model with local-font controls, a nested Offline CJK page, miscellaneous/LaTeX/file-display controls, an integrated Taskbone page, Excalidraw Automate plus startup/autostart controls, a conditionally visible installed-script-settings page, and Compatibility. Font-picker cleanup remains owned by the existing tracker; Taskbone retains initial/toggled API-key disablement and first-enable initialization; startup-script create/open and vault-path behavior remain one shared custom row; arbitrary installed-script boolean/text/dropdown/textarea/number controls use one shared runtime renderer and are searchable by script and variable names. Removed the four superseded standalone legacy renderers. Added short group descriptions in all maintained locales, corrected the autostart-management location, and scoped internal `#...` settings links to an accent-colored underline in both layouts so PDF Export and similar links remain visible across themes | Targeted ESLint passed for settings, release notes, and all maintained locales; `npm run code:unused`, `npm run build`, `npm run lib`, `node --check dist/main.js`, `git diff --check`, static parity for all 27 prior canonical keys and four video links, and the unchanged `1.8.7` dependency/minimum assertion passed. Full `npm run code` retains its existing repository backlog, with no finding in a checkpoint-4D file. Manual validation then confirmed the batch apart from the four focused corrections recorded in the closing action above |
| 2026-08-23 | Completed checkpoint-4C cross-reference and duplication/dead-code review | Reused the guarded page navigator for every migrated internal settings link: legacy hash targets remain unchanged, while declarative descriptions intercept only the three known settings tags and resolve them through page metadata. This repairs the Markdown-reading/PDF-export pair and existing auto-export references without repetitive per-link buttons or hard-coded localized paths. Reciprocal inserted-file/auto-export buttons now use the same metadata resolver. Cached tag paths are rebuilt with each declaration tree, and the new built-in Markdown font ID map moved beside the canonical font-family list instead of duplicating those names in `settings.ts`. Confirmed that no superseded 4C renderer, duplicate target path, stale font-ID declaration, or unhandled internal hash remains | Maintainer testing confirmed the auto-export dependency, correct font faces, clickable breadcrumbs, and reciprocal navigation. Targeted ESLint for every changed source/locale, `npm run code:unused`, `npm run lib`, production build, bundle syntax, `git diff --check`, and the unchanged `1.8.7` assertion passed. Full `npm run code` still reports its existing 138-error repository backlog, with no finding in a checkpoint-4C file. The low-risk remaining smoke test is selecting the inline PDF-export/Markdown-reading cross-reference once in each direction; it uses the same now-validated navigator and declaration-derived paths |
| 2026-08-23 | Added guarded declarative page navigation after inspecting the live Obsidian 1.13 settings manager | The maintainer identified the unpublished settings-manager navigation methods. The first implementation followed an incorrect external interpretation and passed a tab ID to `navigateToPage`, causing `openTab()` to access `navEl` on a string. The supplied decompiled source and runtime capture established the actual contracts: `openPagePath(tabId, pagePath)` resolves the ID, while `navigateToPage(tabObject, pagePath)` requires the resolved `PluginSettingTab`; `navigateToSearchResult` also carries a tab object. The minimal optional surfaces are documented correctly, and one guarded helper uses `openPagePath` first with `findTabById` plus `navigateToPage` as its compatibility fallback. Declarative paths are derived recursively from the canonical localized `SettingsPageModel`. Every declarative subpage shows a breadcrumb, and reciprocal rows connect the inserted-file dropdown and auto-export page. If navigation is unavailable, context remains plain text and related rows are omitted. No synthetic clicking or public Obsidian version bump was introduced | Focused ESLint, `npm run code:unused`, `npm run lib`, production build, bundle syntax, `git diff --check`, and the unchanged `1.8.7` dependency/minimum assertion passed. Manual testing confirmed nested ancestor/root breadcrumbs and both directions of reciprocal auto-export navigation |
| 2026-08-23 | Fixed checkpoint-4C font previews and assessed cross-page navigation after manual testing | The shared picker correctly applied font-family names, but built-in Excalidraw font faces are registered by the window-scoped Excalidraw runtime. A Settings popout therefore fell back to one generic face while the sidepanel in an Excalidraw view rendered correctly. `FontPickerComponent` now accepts an optional built-in-font CSS provider; settings pickers install only their requested preview faces into the control's owning document and remove those styles during declarative page or legacy-tab cleanup. Sidepanel behavior remains unchanged. The official Obsidian 1.13 declarative-settings API supports rendered buttons and nested pages but exposes no documented arbitrary page-navigation method, breadcrumb hook, or page-header extension point, so no public-API implementation was available. This navigation assessment was superseded when the maintainer subsequently identified and requested guarded use of the unpublished settings-manager method | Targeted ESLint and `npm run code:unused` passed; the production build passed with the established 33 circular-dependency warnings. Manual testing confirmed that all built-in font previews render with their correct faces in the Settings popout |
| 2026-08-23 | Implemented declarative-settings checkpoint 4C: Embed/export, embedded files, and nonstandard features | Extended the shared page model with Previews/links/Canvas, Image caching, Export, Embed files, and nonstandard-feature pages. Export is divided into groups of at least three controls where practical: image sizing, theme/background, integrated PDF defaults, and auto-export. The auto-export SVG/PNG toggles and inserted-file dropdown retain their cross-page invariant; disabling the selected export type falls back to Excalidraw and hides the source-comment setting. PDF defaults and interactive Markdown defaults remain integrated components with aliases for their internal controls. Markdown image dimensions share the validated integer-input helper, the font picker now returns declarative cleanup, and custom-pen count retains live toolbar updates. All three superseded standalone legacy renderers were removed. The migrated interactive-Markdown component also now saves filename, properties, and locked-reading-mode toggles immediately and keeps its mutually exclusive background-source values consistent | Targeted ESLint, `npm run code:unused`, `npm run build`, `npm run lib`, `node --check dist/main.js`, `git diff --check`, parity checks for all 28 prior canonical keys, direct settings fields, and five video links, and the unchanged `1.8.7` dependency/minimum assertion passed. Highest-risk manual validation remains: auto-export/insert-type cross-page behavior; initial and toggled visibility plus persistence inside PDF and interactive-Markdown integrated components; Markdown image font/dimension reload with viewport preservation; and custom-pen count updating the toolbar. Repeat the dependency and integrated-component checks once in legacy mode before committing |
| 2026-08-23 | Completed final checkpoint-4B duplication/dead-code review | Confirmed the apparent legacy/declarative repetition around grid, laser, modifier, and transclusion controls is host-specific metadata/layout around shared control configurators, not duplicated behavior. No obsolete component, helper, import, locale key, or independent legacy implementation remains from the converted sections. Consolidated the duplicated viewport-filter calculation in `loadDrawing()` into one shared app-state value and added release-note coverage for viewport preservation and the maintainer-supplied completed-TODO default. No broader cleanup was mixed into the checkpoint | Node 22.22.2; targeted ESLint passed for settings, adapter, modifier component, release notes, and all maintained locales; `npm run code:unused`, `npm run build`, `npm run lib`, `node --check dist/main.js`, `git diff --check`, and the unchanged `1.8.7` dependency/minimum assertion passed. The build retains the established 33 circular-dependency warnings, and `ExcalidrawView.ts` retains exactly its existing 18 `no-unsafe-*` findings. User validation confirmed 4B overall and authorized commit after this review |
| 2026-08-23 | Preserved live viewports during rendering-related settings reloads | Toggling Parse TODO correctly requires open drawings to rebuild parsed scene content, but the settings queue used the general full reload path. When a view had no dirty drawing edits, its current navigation-only scroll/zoom was intentionally absent from disk, so the reload restored an older persisted viewport and visibly jumped. Added `ExcalidrawView.reloadAfterSettingsChange()` and routed only the settings action through it. It reuses the view's established multiple-leaf reload behavior by omitting `scrollX`, `scrollY`, and `zoom` from the incoming app state; Excalidraw therefore retains the live values while elements and setting-derived rendering refresh. General file-event, sync, save, and ordinary reload behavior remains unchanged | Targeted settings ESLint, `npm run code:unused`, `npm run build`, `npm run lib`, `node --check dist/main.js`, `git diff --check`, and the unchanged `1.8.7` dependency/minimum assertion passed; the production build retains the established 33 circular-dependency warnings. `ExcalidrawView.ts` retains exactly its existing 18 `no-unsafe-*` findings, with no new lint finding from this change. Focused manual retest pending: pan and zoom an otherwise-clean open drawing, toggle Parse TODO, and verify the TODO rendering changes without moving the viewport; repeat once with an actual TODO text element and once with Zoom to fit on open enabled |
| 2026-08-23 | Fixed checkpoint-4B complex-component layout and initial dependent-control state after manual testing | The declarative full-width rule was incorrectly conditional on an `.excalidraw-settings` ancestor that Obsidian's navigated 1.13 sub-pages do not retain, leaving custom renderers in the default horizontal `Setting` layout. The dedicated class is now self-sufficient, restoring full-width ownership for HotkeyEditor, modifier matrices, and every other renderer using the shared helper without affecting legacy rows. `LegacySettingsAdapter` previously called `Setting.setDisabled()` before creating its input; because the method only affects existing components, TODO/Done (and any similar predicate-driven custom control) reopened enabled. Disabled state is now evaluated once and applied after control creation for toggle, text, dropdown, number-dropdown, and slider rows in both the legacy path and declarative custom-render fallback. The maintainer's separate `done` default change remains untouched | Targeted ESLint, `npm run code:unused`, `npm run build`, `npm run lib`, `node --check dist/main.js`, `git diff --check`, and the unchanged `1.8.7` dependency/minimum assertion passed. The build retains the established 33 circular-dependency warnings. Focused manual retest pending: Hotkey overrides layout, one modifier matrix layout and persistence, and TODO/Done initial disabled state after leaving/re-entering in both modes |
| 2026-08-23 | Implemented declarative-settings checkpoint 4B: Display and Links/transclusions | Extended the shared page model to the complete appearance/behavior and links/transclusion/TODO sections without keeping the former standalone legacy renderers. Display now groups Editing and previews, device UI modes, Hotkey overrides, Theme and styling, Zoom and pan, Pen, Grid, Laser pointer, and Link click/drag-and-drop modifier keys. The modifier page contains Link-opening gestures plus third-level pages for browser drag, OS-file drag, internal Obsidian drag, and link-click pane targets; the existing toggle-matrix component can render one category without adding a second fold. Links now groups behavior, pane/tab handling, appearance, TODOs, and text transclusions. Shared custom-row helpers preserve nested grid/laser values and numeric blank/validation semantics; dynamic grid color refreshes declarative visibility without refreshing legacy mode, TODO parsing immediately updates both icon inputs, and hotkey listeners unload when navigating away. All former section text, four YouTube thumbnails, setting keys, grid/laser fields, modifier matrices, and the reading-mode legacy anchor remain represented. Markdown export rebuilds fresh declarations so DocumentFragments consumed by a previously opened page cannot disappear from the copied document | Automated validation passed: targeted ESLint on all changed source/locales, `npm run code:unused`, `npm run build`, `npm run lib`, `node --check dist/main.js`, `git diff --check`, and the unchanged `1.8.7` dependency/minimum assertion. The production build retains the established 33 circular-dependency warnings. Static parity checks found all 47 formerly canonical keys plus the six settings previously rendered by direct controls, all four grid fields, all three laser fields, the modifier configuration, HotkeyEditor, all four video IDs, and every prior locale reference. Manual validation is still required before committing. Prioritize: (1) toggle Dynamic grid color and verify the custom color row appears/disappears and an open drawing updates; (2) toggle Parse TODO and verify both icon inputs enable/disable, then edit an icon and reopen settings; (3) navigate to a third-level modifier page, change one non-default modifier, leave/re-enter, and verify persistence; (4) change a transclusion numeric field using a valid number, invalid text, and blank input; and (5) add/remove a hotkey override, navigate away, and verify it takes effect. Repeat checks 1-5 once in legacy mode after restart; one mobile smoke test should cover the mobile long-press and phone UI-mode controls, while popout coverage is only needed for hotkey capture if Settings is deliberately opened there |
| 2026-08-23 | Completed declarative-settings checkpoint 4A: shell, help/promotion, Basic, and Saving | Activated a partial declarative tree on Obsidian 1.13+ while retaining the complete legacy single-page fallback. A persisted, default-enabled layout preference can select the legacy interface after restart. One `SettingsPageModel` hierarchy supplies both renderers with Basic/Saving descriptions and the Updates and startup, Files and folders, Stencil Library, Storage and autosave, and Filename sections; Automation scripts now belongs to Files and folders in both modes. Declarative navigation repeats descriptions inside opened pages as required, while legacy folds show each description once and put a separator before every nested section. Both modes share the compact Copy settings/NotebookLM/help/support toolbar; Mastery remains root-only and legacy alone retains local search. Declarative Markdown export recursively includes unopened pages and writes `- **Title:** (type) Description`. Final review removed the unused ContentSearcher clipboard/custom-element API, a stale settings-links CSS family, an unused NotebookLM label, unnecessary public type exports and wrapper methods, and avoided recreating Markdown normalization helpers per row. Added an idempotent declarative-display preparation guard so rendering a nested utility bar cannot reset pending embed/reload actions. The user-supplied Wiki URL correction is preserved | User validation drove four UI revisions and confirmed the resulting layout before the final low-risk separator/review cleanup. Targeted ESLint passed for every changed TypeScript and maintained-locale file; `npm run code:unused`, `npm run build`, `npm run lib`, `node --check dist/main.js`, `git diff --check`, and the unchanged `1.8.7` dependency/minimum assertion passed. The production build retains the established 33 circular-dependency warnings. Highest remaining risks for follow-up smoke testing are: toggle searchable/legacy layout in each direction and restart; navigate Basic/Saving nested pages and verify descriptions, toolbar, and root-only Mastery; inspect legacy separator/description/fold ordering; export Markdown before opening nested pages; and rapidly edit the filename prefix while checking its sample and persistence. Main-window desktop covers 4A behavior; use one mobile layout smoke test, while popout-specific coverage is only needed if Settings is deliberately opened there |
| 2026-08-23 | Removed startup recovery dead ends and preserved deliberate factory reset | Split cold startup into explicit missing/corrupt and recovery/no-recovery cases. Missing `data.json` with no IndexedDB record is now treated as a normal new installation: defaults are persisted without a corruption warning. Missing `data.json` with a recovery record displays a localized modal offering **Restore backup** or **Reset to defaults**; restoring is the data-preserving close/Escape default, while resetting immediately replaces both `data.json` and the stale recovery. Existing-but-corrupt data with no recovery displays a localized modal offering **Reset to defaults** or **Wait for restored file**; waiting is the data-preserving close/Escape default and intentionally leaves the corrupt file untouched until a valid external replacement arrives. Corrupt data with recovery still restores automatically, and invalid runtime synchronization still repairs from active memory. While either startup modal is open, the normal three-second settings wait is extended so layout initialization cannot race ahead using an unresolved choice | Focused executable manager tests passed seven scenarios: silent new install, missing-with-recovery restore, missing-with-recovery factory reset replacing recovery, corrupt-without-recovery reset with subsequent saving enabled, corrupt-without-recovery wait with writes blocked, corrupt-with-recovery automatic restore, and runtime corruption repaired from memory. Targeted ESLint passed for the manager, new modal, recovery store, maintained locales, and release note. Production build passed with the unchanged 33 circular-dependency warnings and produced a 4,743,857-byte `dist/main.js`; `node --check`, `git diff --check`, and the unchanged `1.8.7` dependency/minimum assertion passed. Full `npm run code` remains at the established 138-error backlog with no finding in a new or behavior-changed module. Manual validation should prioritize: (1) rename/delete `data.json` after first establishing recovery, restart, and test both restore and reset choices on separate runs; (2) clear the recovery IndexedDB record, leave a zero-byte `data.json`, restart, and test both reset and wait/external-restore choices; (3) use a clean vault/new installation with neither file nor recovery and confirm there is no warning or question. The modal and IndexedDB path require one mobile smoke test; popouts do not need separate coverage because this is plugin-global startup state |
| 2026-08-22 | Corrected invalid settings recovery semantics before checkpoint 4 | Added a durable `SettingsRecoveryStore` backed by a vault-namespaced IndexedDB database with one atomically replaced `lastKnownGood` record; it does not use `localStorage` or a synchronized vault file. The encrypted persisted form (including unknown keys and any legacy in-data stencil library) is refreshed after every valid load, even when no setting is edited, and before every ordinary `data.json` write. A corrupt external/runtime load now leaves active settings untouched, displays a localized repair notice, and immediately serializes the active settings back through recovery and `saveData()`. A corrupt cold-start load automatically applies the last-known-good recovery, repairs `data.json`, and displays a distinct recovery notice. Valid `data.json` remains authoritative and replaces the device-local recovery, preventing stale cross-device recovery prompts. Only the cold-start case where both `data.json` and recovery are unusable retains the protective write block. The database connection is closed on plugin unload; API-key obfuscation, unknown-key retention, checkpoint-4 hold, empty declarative fallback, and Obsidian `1.8.7` compatibility are unchanged | Targeted ESLint passed with zero findings in the new store, manager, maintained locale changes, and release note. A focused executable store test passed for an empty database, a 12 MiB snapshot, an aborted transaction preserving the preceding record, close/reopen persistence, and teardown while the initial database open was pending. Production `npm run build` passed with the unchanged 33 circular-dependency warnings and produced a 4,739,807-byte `dist/main.js`; `node --check`, `git diff --check`, and the `1.8.7` dependency/minimum assertion passed. Full `npm run code` remains at the established 138-error backlog with no finding in a new or behavior-changed module. Before checkpoint 4 resumes, prioritize three manual checks: (1) with a recognizable active setting, empty `data.json` while Obsidian is running and confirm the repair notice, immediate non-empty rewrite, unchanged UI value, and persistence after restart; (2) make a valid manual `data.json` change while Obsidian is closed, start and close without editing settings, then empty the file and restart, confirming the recovery notice and restoration of that manual value; (3) after a recovery exists, synchronize/load a different valid file and then corrupt it, confirming the newer valid value—not the older recovery—is restored. The IndexedDB path is plugin-global, so popout coverage is not separate; repeat check 1 once on mobile, and use a legacy multi-megabyte stencil-in-settings profile for the highest storage-pressure validation |
| 2026-08-22 | Implemented the diagnosed settings persistence root fix before checkpoint 4 | Removed `SettingsRecoveryStore`, its local-storage journal, and automatic startup recovery authority. Added `SerializedSettingsWriter`, which captures an immutable JSON snapshot at request time and serializes every plugin-wide `saveData()` call; a rejected write does not poison later saves. The settings-tab queue retains burst coalescing, editable-focus deferral, immediate window-blur/hide flush, and latest-revision completion. Settings loads now distinguish a valid record, a genuinely missing first-installation file, and empty/malformed/failed data by inspecting the plugin `data.json` through the vault adapter before loading. Invalid runtime/external data leaves active settings untouched, suppresses stencil invalidation and all settings writes, and displays a localized warning until a valid file is synchronized or restored; an invalid cold-start file supplies defaults only in memory without writing them to disk. Excalidraw Mastery `<details>` initialization now persists only an actual state change, eliminating the diagnostic-confirmed save caused merely by displaying settings. API-key obfuscation, unknown keys, `1.8.7` compatibility, and the empty declarative fallback remain unchanged | Focused executable tests passed for immutable queued snapshots, strict write serialization, continuation after a rejected write, valid-object acceptance, genuine first-installation detection, and rejection of empty, failed, array, and runtime-missing loads. Targeted ESLint passed for every changed source and locale file except the four established unrelated `main.ts` findings. Production `npm run build` passed with the unchanged 33 circular-dependency warnings and produced a 4,734,998-byte `dist/main.js`; `node --check`, `git diff --check`, the unchanged `1.8.7` dependency/minimum assertion, and removal searches for the diagnostic prefix, recovery store, and journal key passed. Full `npm run code` retains the established 138-error repository backlog with no finding in a newly added or behavior-changed module. Before checkpoint 4 resumes, first open Excalidraw settings without touching anything and confirm `data.json` mtime does not change; then change a text setting and immediately use the reload hotkey from the main workspace, confirming persistence. Highest residual risk is the invalid-file safety gate on synchronized desktop/mobile vaults: in a backed-up test vault, replace `data.json` with an empty file while Obsidian is running, confirm the localized warning appears and active settings remain unchanged without a default rewrite, then restore the valid file and confirm external reload resumes normal saving. Popouts need the first two checks because the blur flush is window-owned; the adapter-based invalid-load check needs one mobile smoke test |
| 2026-08-21 | Paused declarative checkpoint 4 for root-cause settings persistence diagnosis | The automatic recovery design exposed unresolved multi-device and Obsidian Sync conflict semantics. Conversion batches are paused until temporary diagnostics distinguish overlapping writes, a single shutdown-interrupted `saveData()`, and an empty external reload that is merged with defaults and persisted. The target is to return to Obsidian's normal `saveData()` lifecycle with the smallest justified protections: one global serialized/coalesced writer, no shutdown-dependent save, and validation before applying externally loaded data. Temporary diagnostics use the unique `EXCALIDRAW_SETTINGS_DIAG_V1` prefix and record only timing/state/revision/serialized-size metadata. Static tracing also identified a non-user-initiated write: programmatically initializing the Excalidraw Mastery `<details>` element schedules a `toggle` event after its listener is attached, so merely displaying the settings tab calls `saveSettings()` | Three controlled shutdown traces did not reproduce corruption. The command-palette case coalesced four mutations into one 147,050-byte write that resolved in 53 ms and fully settled 68 ms after blur. The direct reload-hotkey case exercised a 96.5 ms write, which still resolved and cleared before the new process loaded the matching 147,046-byte object. Direct macOS Quit also preserved the changed setting and restarted from a valid 147,046-byte object. No trace showed overlapping writes, an external reload, or a recovery journal at startup; Reload did not emit plugin `onunload` events. The evidence points to the former unbounded/per-call persistence and cross-caller overlap—not normal termination of one isolated `saveData()`—as the original loss mechanism. Remove the automatic recovery authority and temporary diagnostics; retain one global serialized stable-snapshot writer plus tab-level coalescing, eliminate the display-time promotional save, and reject invalid external reloads without applying defaults. Checkpoint 4 remains blocked until that simpler root fix passes build and focused manual validation |
| 2026-08-21 | Hardened settings persistence against abrupt Obsidian reload before checkpoint 4 | Manual testing confirmed the coalesced queue fixed active-input disconnection, then exposed a higher-impact lifecycle case: an input could remain focused in the Obsidian 1.13 Settings window until the user clicked the main workspace and immediately invoked Reload; Obsidian does not await plugin teardown saves, so an interrupted `saveData()` could leave a zero-byte `data.json` and reset every setting. The settings tab now listens on its owning window and force-flushes synchronously on window blur, before the user can issue a main-window command. Added `SettingsRecoveryStore` at the plugin-wide persistence boundary: every encrypted stable snapshot is synchronously journaled through Obsidian's vault-scoped local-storage API before the asynchronous file write begins; all plugin settings writes are serialized; only the matching latest successful write clears the journal; and startup uses any pending journal without first parsing a possibly empty/corrupt `data.json`, then writes the recovered snapshot back. Unknown keys and API-key obfuscation remain intact, and the pinned Obsidian dependency/minimum remains `1.8.7`, where the local-storage API is already available | Focused executable tests passed for synchronous journal staging, successful clearing, serialized overlapping writes, latest-token ownership, a never-completing save followed by simulated restart/recovery, failure retention, recovery after a rejected write, and focus-loss forced flush. Targeted ESLint passed for the settings manager, recovery store, queue, binding registry, and settings tab. Production `npm run build` passed with the unchanged 33 circular-dependency warnings and produced a 4,733,983-byte `dist/main.js`; `node --check dist/main.js`, `git diff --check`, and the unchanged `1.8.7` dependency/minimum assertion passed. Full `npm run code` retains the established 138-error repository backlog with no finding in a touched file. Before checkpoint 4, edit a text setting without blurring it, click directly into the main workspace, immediately invoke **Reload app without saving**, and confirm after restart that the new value remains and `.obsidian/plugins/obsidian-excalidraw-plugin/data.json` is non-empty. Repeat once after several rapid edits and once by closing Settings normally. Highest residual risk is local-storage quota exhaustion for unusually large legacy `data.json` stencil libraries; staging failures are logged and the immediate window-blur flush still runs, while moving the library to its vault-file storage mode removes that large payload from settings |
| 2026-08-21 | Completed the checkpoint 3 persistence follow-up before conversion batches | Manual testing showed rapid typing/backspace in both sanitized and ordinary text controls could disconnect the active input, collapse the legacy nested sections, and move the settings scroll position. DevTools confirmed `isConnected === false`: Obsidian 1.13 was rebuilding the empty-definition legacy-fallback tab after persistence. Replaced the one-full-write-per-input-event promise chain with documented `SettingsPersistenceQueue`: a 250 ms trailing edge coalesces bursts; persistence remains deferred while an editable control in this tab owns focus so a save cannot replace it mid-edit; hiding the tab flushes immediately. A mutation during an in-flight write produces one final latest-snapshot write, pending view actions run only after the final successful snapshot, declarative callers retain an awaitable completion promise, and a failed write does not poison the next update. No setting key, stored value, dependency, manifest minimum, or empty-array fallback changed | Focused executable tests passed for burst coalescing, editable-focus deferral, hide-style forced flush, one follow-up write during an in-flight save, pending-action ordering, failure propagation, and recovery. Targeted ESLint passed for the queue, binding registry, and settings tab. Production `npm run build` passed with the unchanged 33 circular-dependency warnings and produced a 4,731,467-byte `dist/main.js`; `node --check`, `git diff --check`, and the unchanged `1.8.7` dependency/minimum assertion passed. Full `npm run code` retains the established 138-error repository backlog with no finding in a touched file. Before checkpoint 4, reproduce the original three text-entry cases: rapidly type a filename prefix, continuously backspace a value, and edit/click away/click back immediately/continue deleting; the section and active input must remain stable, then closing/reopening settings must show the final value. Also change one reload-on-change control and immediately close settings to validate forced flush. Highest risk is either a host path that closes the modal without `hide()` or future native declarative text controls waiting on focus-aware persistence; repeat these checks when the first non-empty definition batch activates |
| 2026-08-21 | Completed declarative-settings checkpoint 3: establish canonical specifications and dual adapters | Moved the typed toggle, text, string/numeric dropdown, and slider dialect from `settings.ts` into `settingSpecs.ts`. Added `SettingBindingRegistry` as the single read/write transformation and persistence boundary for negate, sanitize, parse, scale, before/after/afterUpdate, reload, duplicate-key rejection, and invalid-value rejection. Added `LegacySettingsAdapter` and routed all 125 existing `buildSetting()` rows through it; rich names, sanitizers, vault-path controls, and custom-width sliders can be reused from declarative `render` definitions. Added `DeclarativeSettingsAdapter` for native definitions, search metadata, visibility/disabled predicates, and custom-render fallback. `getControlValue()`/`setControlValue()` now bridge registered native controls to the existing normalization, save queue, obfuscation, and pending view actions. Legacy callbacks retain their former completion boundary after `afterUpdate`, while declarative writes await queued persistence. `getSettingDefinitions()` clears stale bindings and still returns a literal empty array, so Obsidian 1.13.x continues to use `display()` | Focused executable Node tests passed for inverted toggles, hook order, immediate post-write sanitization, declarative-versus-legacy persistence completion, numeric parsing, slider scaling, duplicate/unknown keys, invalid types, native definition conversion, aliases/options, and custom-render selection. Targeted ESLint passed for every changed source module and the compatibility shim. Production `npm run build` passed under Node 22 with the unchanged 33 circular-dependency warnings and no TypeScript diagnostics, producing a 4,729,511-byte `dist/main.js`; `node --check dist/main.js`, `git diff --check`, the literal-empty-definition assertion, and the unchanged `1.8.7` dependency/minimum assertion passed. Repository-wide `npm run code` retains its pre-existing 138-error backlog with no finding in a touched file. Highest risk is subtle legacy behavior drift now that every canonical row uses the shared registry; manually test one example of negate, sanitize plus live preview, numeric dropdown, scaled slider, vault-path suggestion/warning, afterUpdate embed refresh, reload-on-change, and rapid queued edits. Also confirm all top help/promotion/search/export utilities still render, credentials remain obfuscated after an unrelated edit, and view effects work in the main window plus a popout; use one mobile smoke test for settings interaction and reload behavior |
| 2026-08-21 | Completed declarative-settings checkpoint 2: add the Obsidian 1.13 compatibility boundary | Replaced the temporary `SettingDefinitionItem = string` escape hatch with a documented local structural definition union for the 1.13.0 controls and containers planned by this migration. Added a guarded runtime facade for `getSettingDefinitions`, `getControlValue`, `setControlValue`, `update`, and `refreshDomState`; it returns `null` unless every required method exists. The shim deliberately avoids `declare module "obsidian"`, runtime imports, list/page-class APIs, secret controls, and features marked as newer than 1.13.0. `getSettingDefinitions()` still returns `[]`, so the imperative settings UI remains the only active path | Targeted ESLint passed for `src/core/settings.ts` and the new compatibility module. Production `npm run build` passed under Node 22 with the unchanged 33 circular-dependency warnings and produced a 4,724,922-byte `dist/main.js`; `node --check dist/main.js` and `git diff --check` passed. Repository-wide `npm run code` retains its pre-existing 138-error backlog, with no finding in either touched source file. The dependency/minimum-version assertion confirmed `package.json` and `manifest.json` remain at `1.8.7`, and the facade symbols are absent from the tree-shaken runtime bundle. Highest risk is structural drift between this local 1.13.0 subset and the actual host API; the strongest available test is to open the plugin settings on 1.13.x, confirm the complete legacy tab and all top utilities still render through the empty-array fallback, and later exercise both facade branches once checkpoint 3 introduces callers. No 1.8.7 installation is available, so the recorded temporary `return []` procedure remains the legacy-path test |
| 2026-08-21 | Completed declarative-settings checkpoint 1: record the approved migration plan | Promoted the dual-support settings migration to the active refactor; recorded the unchanged Obsidian `1.8.7` dependency/minimum, temporary `return []` legacy-test method, canonical dual-adapter architecture, mandatory persistence bridge, native visibility/disabled/update rules, custom-component cleanup ownership, five conversion batches, explicit preservation of NotebookLM/Excalidraw Mastery/help/promotion/clipboard features, filtered-search UX decision, and per-checkpoint validation-and-commit gate. No runtime source, dependency, manifest, persisted setting, locale, or generated artifact was changed as source | Documentation review and `git diff --check` passed. Production `npm run build` passed under Node 22 with the unchanged 33 circular-dependency warnings and produced a 4,724,922-byte `dist/main.js`; `node --check dist/main.js` passed. No Obsidian UI test is required for this documentation-only checkpoint. Highest-risk planning omission would be a setting or top utility disappearing at the eventual non-empty-array cutover; checkpoint 6 therefore requires a complete inventory, while the strongest immediate review is to verify the recorded batches, compatibility constraints, top-surface requirements, and validation matrix before checkpoint 2 begins |
| 2026-08-16 | Completed the published Excalidraw dependency handoff | Published fork version `0.18.125` is now the plugin's exact dependency in `package.json` and `package-lock.json`. `npm install` restored the installed package from npm, including the new `addFiles` declaration and all four Obsidian artifacts. The temporary local declaration cast was removed; the plugin now calls the typed options form directly | Production `npm run build` passed against the published package with the unchanged 33 circular-dependency warnings and produced a 4,724,922-byte `dist/main.js`; `node --check dist/main.js` and targeted lint for the changed cache/loader/manager/utility files passed. The published declaration and production artifact both contain `skipSvgNormalization` |
| 2026-08-16 | Removed temporary performance observability and completed paired commit review | Removed every `[TEMP PERF]` console line, timing accumulator, diagnostic cache callback, publication-name map, and animation-frame marker. The functional fast/deferred queue, browser-task yield, stale-first validation metadata, v2 cache behavior, and trusted-SVG normalization bypass remain. The review also hardened failed IndexedDB upgrades so a closed legacy connection cannot be advertised as a ready cache. Historical diagnostic checkpoints below remain as the record of how the bottlenecks were identified; no diagnostic code or marker is present in `src` or the production bundle | Fork `yarn build:obsidian` and plugin development/production builds pass under Node 22; the four locally copied fork artifacts match their build outputs byte-for-byte. `node --check dist/main.js` and both repositories' `git diff --check` pass; the production bundle is 4,724,926 bytes and contains the new normalization option. Targeted plugin lint is clean for every changed cache/loader/manager/utility file, while `ExcalidrawView.ts` retains 18 unrelated existing findings away from the changed boundary. Full plugin `npm run code` retains its repository backlog (138 errors), and fork `yarn test:typecheck` retains its documented test-harness backlog (`window.h`, disabled `createTestHook`, and stale fixtures), with no diagnostics in the touched fork files; focused fork ESLint has no findings in either touched range. The measured warm reopen improved synchronous `addFiles()` time from 12.76 seconds to 1.43 seconds. Before release, smoke-test cache-v2 migration/backup preservation, warm reopen, a stale nested drawing, PDF scale upgrade, ordinary SVG normalization, rapid close during deferred generation, popout, and mobile |
| 2026-08-16 | Bypassed duplicate SVG normalization for trusted embedded drawings | A runtime trace showed `addFiles()` synchronously consuming 12.76 seconds while publishing 194.8 MiB of data-URL text, closely proportional to batch size. The paired fork now extends the existing one-argument API with an optional object form containing files plus a `ReadonlySet<FileId>` whose SVG payloads are already normalized. The plugin certifies only SVGs backed by an Excalidraw source file; no marker enters `BinaryFileData`, scene JSON, cache records, or component state. In the component, all legacy array callers and every ID absent from the set execute the unchanged normalization path. Fork changes are confined to the imperative API declaration and `App.addFiles()`/`addMissingFiles()` and carry exact `zsviczian` fingerprints | Fork `yarn build:obsidian` passed and generated the four consumer artifacts plus updated declarations. Repository-wide `yarn test:typecheck` remains blocked by the documented pre-existing test-harness backlog (`window.h`, disabled `createTestHook`, stale fixtures), with no diagnostic in either touched file. Focused ESLint's normal formatter is broken by an ESM/CJS mismatch; JSON output confirms no diagnostic in the touched ranges after retaining the repository's unrelated existing warnings. After copying only the four local artifacts into the installed package, plugin development and production builds passed with the unchanged 33 circular-dependency warnings; `node --check dist/main.js`, touched-range ESLint, and both repositories' `git diff --check` passed. The production bundle is 4,732,562 bytes and contains the new option/bypass path. Manual validation should repeat the unchanged warm reopen trace and compare `add-files-flush.addFilesDurationMs`: the 84.2 MiB/20-file batch previously took 5,530 ms and all publication calls totaled 12,761 ms. Also open a drawing containing an ordinary vault SVG and confirm it renders unchanged; main window and popout need coverage, plus one mobile smoke test because reduced temporary SVG strings/DOM should help memory pressure there |
| 2026-08-16 | Moved uncached Excalidraw generation behind cached and direct image loading | Added a cache-only first tier for Excalidraw scene assets. A v2 hit completes normally; a miss or deliberate bypass such as a color map emits `asset-generation-deferred` and returns before `createSVG()`. Once the first pool has also loaded direct PNG/JPEG/SVG files and other existing asset types, `loadSceneFiles()` immediately sends that fast batch to Excalidraw, yields through `setTimeout(0)` to give the browser a painting opportunity, and starts a second pool containing only the deferred Excalidraw entries in their original order. Cancellation, scene file IDs, stale-first metadata, changed-only emission, incremental 1.2-second flushing, nested loading, and finalization remain shared between both tiers. Replacing the generator's bound `this` with an explicit typed loader parameter also removed the three pre-existing PromisePool lint errors | Production `npm run build` passed under Node 22 with the unchanged 33 circular-dependency warnings and produced a 4,730,497-byte `dist/main.js`; `node --check dist/main.js`, targeted ESLint for all four cache/loader consumer files, and `git diff --check` passed. Manual validation should reopen the unchanged large drawing and confirm the color-mapped entry first logs `generationDeferred:true`/`asset-generation-deferred`, then `deferred-generation-started` appears only after the cached/direct `asset-loaded` lines. Visually, cached drawings and raw images should appear before the roughly ten-second color-map generation completes. Also test a completely cleared cache, one stale dependency, rapid close/file switch during the second tier, a theme change, and a popout; mobile needs one smoke test because the explicit browser-task yield is intended to create a paint opportunity there as well |
| 2026-08-16 | Added temporary scene-file publication diagnostics | Routed the incremental timer, explicit fast-tier handoff, deferred-tier completion, ordinary finalization, and cancellation finalization through one diagnostic wrapper around `addFiles()`. Each copyable `add-files-flush` line records the reason/tier, batch and cumulative file counts, cache-hit and filtered counts, names, elapsed time before and after the call, and synchronous call duration. A load-start line supplies the common timing origin; `post-fast-flush-yield-completed` records when the browser-task yield returns, and a non-blocking `post-fast-flush-animation-frame` marker shows when the browser next runs a frame callback without claiming that a paint necessarily occurred | Production `npm run build` passed under Node 22 with the unchanged 33 circular-dependency warnings and produced a 4,732,238-byte `dist/main.js`; targeted ESLint, `node --check dist/main.js`, and `git diff --check` passed. Reopen the large unchanged drawing and compare `add-files-flush` timestamps with the surrounding `asset-loaded`, `deferred-generation-started`, frame/yield markers, and visual appearance. The key check is whether an `interval` or `fast-tier-complete` batch containing cached/direct names is handed to Excalidraw materially before `deferred-tier-complete`; main-window desktop is sufficient for this temporary diagnostic |
| 2026-08-16 | Introduced the Blob-backed image cache v2 and native SVG cache-hit path | Changed the active stores to `imageCacheV2` and `imageCacheAccessV2`. During the IndexedDB version-change transaction the plugin creates both stores, removes the disposable `imageCache` and `imageCacheAccess` stores, and deliberately leaves `drawingBAK` intact; legacy image previews are rebuilt lazily instead of being deserialized and rewritten during startup. Every v2 payload carries schema version 2 and an explicit SVG/raster kind. SVG records now contain a Blob rather than a cloned string, and scene-generated SVGs additionally persist dimensions and bitmap-presence metadata. A valid scene hit converts that Blob to the still-required data URL with the browser `FileReader` API and returns without rebuilding an SVG DOM, querying bitmap nodes, serializing `outerHTML`, or rediscovering dimensions. Native Markdown SVG embeds retain their element-returning path, while SVG `<img>` embeds use the same data-URL path. No Node/Electron file API or direct vault read was added | Production `npm run build` passed under Node 22 with the unchanged 33 circular-dependency warnings and produced a 4,728,906-byte `dist/main.js`. Targeted ESLint reports only the same three pre-existing `PromisePool` unsafe-type findings in `EmbeddedFileLoader.ts`; `ImageCache.ts`, `coreUtils.ts`, and `MarkdownPostProcessor.ts` are clean. `git diff --check` passed. Manual validation must restart Obsidian once and verify DevTools IndexedDB contains `imageCacheV2`, `imageCacheAccessV2`, and the existing `drawingBAK`, with both legacy image stores absent. The first open after update is intentionally cold; close/reopen the same unchanged large drawing and compare `excalidraw-svg-pipeline` lines: v2 hits should show `cacheHit:true`, `cacheSvgDecodeMs`, and zero build/inspection/serialization time. Highest-risk correctness checks are nested drawings containing bitmap images in dark mode, block/section/frame embeds, native and `<img>` Markdown drawing embeds, PDF cache hits/scale upgrades, clear-cache and timed purge, then one mobile cold upgrade/reopen; popout needs a smoke test because persistence remains plugin-global |
| 2026-08-16 | Removed cache-hit payload rewrites, startup cache timeouts, and redundant scene-load sizing/hashing | Added an `imageCacheAccess` IndexedDB object store. Cache hits write only a timestamp to that disjoint store, at most once per key per plugin session, instead of cloning and rewriting the complete cached SVG/blob merely to refresh retention. Purge reads the separate timestamps, falls back to legacy `lastAccessed`/`mtime`, and removes payload/access records together; cache clear and unload cover both stores and close the database. Replaced the first-read 200 ms `Promise.race()` with one shared store-readiness probe, eliminating uncancelled reads followed by concurrent regeneration. `loadSceneFiles()` now passes its known scene `FileId` into the loader instead of hashing the complete data URL, while Excalidraw SVG dimensions come from the SVG width/height attributes and fall back to `getImageSize()` only when unavailable. Public image-loading callers retain content-derived IDs. Color-mapped embeds remain deliberately uncached | Production `npm run build` passed under Node 22 with the unchanged 33 circular-dependency warnings and produced a 4,726,867-byte `dist/main.js`; `node --check dist/main.js` and `git diff --check` passed. Targeted ESLint now reports only the three pre-existing `PromisePool` unsafe-type findings in `EmbeddedFileLoader.ts`; the previously pre-existing six cursor-value findings in the touched `ImageCache` purge were removed while restructuring it. Manual validation should restart Obsidian once to exercise the IndexedDB store upgrade, then repeat the same cold/open/close/warm trace and confirm zero cache timeouts, materially lower `cacheIndexedDbMs`, near-zero `imageSizeMs`/`fileIdMs` for Excalidraw scene assets, and unchanged image dimensions. Highest-risk checks are retention purge after the timer, clearing the image cache, block/section/frame embeds, PDFs, and nested drawings. Test main-window desktop first; run one mobile cold start because IndexedDB upgrade/performance differs there. Popouts need a smoke test but no separate persistent store because cache ownership remains plugin-global |
| 2026-08-16 | Fixed PDF cache eviction and removed unchanged SVG payload work from deferred validation | Removed the invalid `#`-separator legacy-key heuristic from cache purge: transparency and padding suffixes are optional, so the heuristic deleted every current PDF cache entry while retaining most transparent SVG entries. Existing unreachable keys remain bounded by retention. Added cache-hit metadata forwarding from `ImageCache` through `EmbeddedFilesLoader`; stale-first Excalidraw SVG candidates now carry the cache mtime into `ViewSceneFileManager`, and the deferred pass compares the root and nested Excalidraw dependency mtimes directly. An unchanged candidate returns before IndexedDB retrieval, SVG DOM parsing/base64 serialization, image measurement, hashing, or `FileData` creation. PDF scale-up candidates and public/EventManager `Set<FileId>` refreshes retain their former full-load behavior. Temporary one-line diagnostics remain for the requested runtime comparison and now report `asset-cache-validation` results | Production `npm run build` passed under Node 22 with the unchanged 33 circular-dependency warnings and produced a 4,722,395-byte `dist/main.js`. Targeted ESLint remains unchanged at the same six pre-existing unsafe IndexedDB cursor findings in `ImageCache.ts` and three pre-existing `PromisePool` findings in `EmbeddedFileLoader.ts`; `ViewSceneFileManager.ts` is clean. `git diff --check` passed. Manual validation should first open the unchanged large test drawing, wait beyond the 60-second purge, close/reopen, and confirm PDFs report cache hits; then confirm the second pass emits fast `asset-cache-validation` entries with no full `asset-loaded` entries for unchanged SVGs. Highest-risk correctness test: modify a nested Excalidraw dependency while the parent is closed, reopen the parent, and confirm stale-first paint is followed by `cacheIsValid:false` and a regenerated image. Also retain one PDF render-scale increase and one leaf-switch dependency refresh check |
| 2026-08-16 | Replaced image-cache purge vault scans with exact-path lookups | `purgeInvalidCacheFiles()` previously ran `some()` and then `find()` over every vault file for each cache entry, while `purgeInvalidBackupFiles()` ran `some()` for every backup. Both now use the synchronous file-specific `Vault.getFileByPath()` API. This preserves the same file-existence and mtime decisions while reducing vault lookup complexity from O(cache entries × vault files) to O(cache entries) | Production `npm run build` passed under Node 22 with the unchanged 33 circular-dependency warnings and produced a 4,720,142-byte `dist/main.js`. Targeted ESLint is unchanged at the same six pre-existing unsafe IndexedDB cursor-value findings before and after, with no finding on either changed lookup. Manual validation should let the scheduled main-window cache and backup purges run against retained, stale, and deleted-file entries and confirm only invalid records are removed; popout-specific coverage is unnecessary because persistent plugin IndexedDB remains owned by the main application window |
| 2026-08-15 | Closed the raw-plugin bridge removal checkpoint | Manual testing of the complete typed boundary found no issues | User confirmed the implementation works; ready for the coordinated fork package release and plugin dependency handoff |
| 2026-08-15 | Removed the raw `hostPlugin` bridge from the fork | Deleted `hostPlugin`, its lazy global-`app` discovery, initialization/destruction APIs, all legacy fallbacks, and the `App` constructor initialization. Extended `ObsidianExcalidrawHostAdapter` protocol 2 with vault-font loading, shared Mermaid loading, plugin actions, compatibility labels, and inline-link suggester attachment. Removed unused `isExcaliBrainView()`/`getOpenAIDefaultVisionModel()`; replaced `getExcalidrawContentEl()` with the component's own container ref; made both host boundaries mandatory during coordinated package loading; removed the obsolete teardown export/call | Common ESM/type build, fork Obsidian artifact/declarations, and coordinated plugin production build passed under Node 22; focused Vitest passed 18/18 without an Obsidian/plugin runtime, including all service routes, missing-host behavior, protocol rejection, and disposer safety. Targeted fork boundary lint is clean; plugin adapter and `PackageManager` lint are clean. The existing plugin/fork backlog remains outside touched logic, and the production build retains the unchanged 33 circular-dependency warnings. `dist/main.js` is 4,720,214 bytes. Manual validation should prioritize local vault fonts, Mermaid through Excalidraw Extras, the Any file/LaTeX/Card insert actions, compatibility labels, inline link suggestion in both hyperlink and text editors, frame-name editing near the right edge, and plugin reload/popout teardown; main window and popout need separate coverage |
| 2026-08-15 | Added the Excalidraw-package host boundary and migrated active settings-only helpers | Added the versioned `ObsidianExcalidrawHostAdapter` registry with semantic scalar methods for double-tap erasing, right-button panning, zoom-to-fit maximum, pen crosshair, single-finger pen panning, double-click text editing, zoom step/min/max, context-menu disabling, and element-link/text synchronization. Production helpers prefer the adapter and retain their existing defaults plus legacy fallback. `PackageManager` installs a live plugin-side adapter per window, disposes it with the corresponding package, and treats common/package registrations transactionally so a protocol failure cannot leave a partial host installed. Plugin services and active-view operations remain outside this contract | Focused Vitest passed 15/15 across the common and package registries; the new package suite exercises the actual production helpers with a structural fake and no Obsidian/plugin runtime. Both new fork files, the artifact export, the plugin adapter, and `PackageManager` pass targeted ESLint with zero diagnostics; `obsidianUtils.ts` retains exactly its ten pre-existing formatting warnings and has no findings on migrated lines. Fork Obsidian artifact/declarations and the coordinated plugin production build passed under Node 22 with the unchanged 33 circular-dependency warnings. `dist/main.js` is 4,720,214 bytes and contains the new protocol/capabilities. User confirmed the desktop, popout, pen/mobile, zoom, context-menu, and link-sync validation completed successfully with no issues |
| 2026-08-15 | Completed and validated the modern common-package host path by migrating preferred UI mode and highlight color | `getPreferredUIMode(formFactor)` now delegates phone/tablet/desktop selection to the registered host, and `getHighlightColor(background, opacity)` delegates both arguments while preserving the existing blue fallback. Together with the prior checkpoints, every configured-runtime consumer in `commonObsidianUtils.ts` now resolves through the typed adapter. No `obsidianUtils.ts`, component, app-state, or package-manager surface changed | Focused Vitest passed 10/10 with structural-fake coverage for all three form factors, explicit/default highlight opacity, and argument forwarding; targeted ESLint passed with zero diagnostics in both touched fork files; common ESM/type build, fork Obsidian artifact and declarations, and coordinated plugin production build passed under Node 22. The existing 33 circular-dependency warnings are unchanged; `dist/main.js` is 4,718,330 bytes and contains both capability routes. User confirmed main-window/popout UI modes, applicable phone/tablet layouts, and light/dark selection, hover, binding, and frame highlights all checked out successfully |
| 2026-08-15 | Migrated and validated `getDesktopUIMode()` through the typed host boundary | A configured runtime now obtains the desktop-mode candidate from `host.getDesktopUIMode()` and does not consult global `app`. The existing runtime normalization is preserved: `full`, `compact`, `tray`, and `mobile` pass through, while any unsupported value falls back to `tray`. Older artifacts with no registered host retain the legacy lookup | Focused Vitest passed 8/8, including no-plugin assertions for both a valid `compact` mode and an invalid host value normalized to `tray`; targeted ESLint passed with zero diagnostics in both touched fork files; common ESM/type build, fork Obsidian artifact and declarations, and the coordinated plugin production build passed under Node 22. The existing 33 circular-dependency warnings are unchanged; `dist/main.js` is 4,718,290 bytes. User confirmed `full`, `compact`, and `tray` behavior in the main window and popout, including close/reopen initialization |
| 2026-08-15 | Migrated and validated `getObsidianDeviceInfo()` through the typed host boundary | A configured runtime now returns `host.getDeviceInfo()` directly and does not consult or populate the legacy module cache/global `app` path. The fallback is retained only for older artifacts with no registered adapter. This changes one getter and no component, app-state, plugin, or package-manager surface | Focused Vitest passed 7/7, including a structural-fake assertion that calls the production getter with no Obsidian/plugin runtime; targeted ESLint passed with zero diagnostics in both touched fork files; common ESM/type build, fork Obsidian artifact and declarations, and coordinated plugin production build passed under Node 22. The existing 33 circular-dependency warnings are unchanged; `dist/main.js` is 4,718,306 bytes and contains the device capability route. User confirmed main-window and popout layout, desktop UI-mode changes, and applicable form-factor behavior all checked out successfully |
| 2026-08-15 | Migrated and validated the render-canvas limits through the typed host boundary | Exported the common-host registration API from the Obsidian artifact; added a plugin-side structural adapter whose getters read current configuration; registered one adapter per evaluated window runtime in `PackageManager`; and dispose it before package teardown. `getAreaLimit()` and `getWidthHeightLimit()` now prefer the adapter while retaining the legacy bridge as a coordinated-version fallback. No component prop or app-state field was added, and the adapter's plugin reference has exactly the existing package-manager lifetime. Follow-up type cleanup made Excalidraw's `StylesPanelMode` the single union definition and retained the plugin's `UIMode` name as a type-only alias | Focused Vitest passed 6/6 using an in-memory fake with no Obsidian/plugin runtime; targeted fork and plugin ESLint passed with zero diagnostics on the boundary implementation files; common ESM/type build, fork `build:obsidian` plus declarations, and the coordinated plugin production build passed under Node 22. The plugin build retains the existing 33 circular-dependency warnings and produces a 4,718,286-byte `dist/main.js` containing the protocol, registration API, and canvas capability. Full plugin `npm run code` still reports its pre-existing backlog (147 errors and one warning), with no findings in the two touched manager/adapter implementation files. User confirmed the limit values, render behavior, main/popout adapter counts, and cleanup all checked out successfully; iOS intentionally retains the default limits |
| 2026-08-15 | Established the first isolated Excalidraw/Obsidian host-boundary checkpoint | Added the fork-only `packages/common/src/commonObsidianHost.ts` contract and registry without importing Obsidian or the plugin, and without wiring any production caller. Registration is protocol-checked; cleanup is idempotent; an older disposer cannot clear a newer registration. Moved the existing `ObsidianDeviceType` definition to the new canonical module and re-exported it from the old path, preserving imports and runtime behavior. Added five tests driven by an in-memory structural fake rather than a running plugin | Fork `build:obsidian`, declaration generation, and the common-package ESM/type build passed under Node 22; the focused Vitest file passed 5/5; targeted ESLint reported zero errors/warnings in all four touched fork files; `git diff --check` passed. Baseline plugin production build passed with the existing 33 circular-dependency warnings and produced a 4,716,880-byte `dist/main.js`. Repository-wide fork typecheck remains non-blocking because its pre-existing test-harness backlog includes the disabled `createTestHook`/`window.h`, implicit-`any` cascades, and stale fixtures; the new files are clean under targeted validation. No manual runtime test is required yet because the registry has no production consumer |
| 2026-08-08 | Reviewed `AGENTS.md`, `CONTRIBUTING.md`, plugin lifecycle, view lifecycle, package loading, rendering, and Rollup packaging | Established the hybrid Obsidian-host/React-child target and incremental implementation sequence | `npm run build` passed; existing circular dependency warnings recorded |
| 2026-08-08 | Refined scope for 2.27.0 | Legacy AI migration will be retired; generic top-level settings normalization, ExcalidrawAutomate compatibility, duplicate-logic review, and TSDoc are now explicit requirements | Settings and utility reference searches completed; documentation-only build passed |
| 2026-08-08 | Assessed automatic supported-key settings sanitization | Confirmed that removing `stripLegacyAISettings()` alone would re-persist legacy defaults; a shallow replacement is viable only with a cleaned runtime schema and forward-version protection | TypeScript AST check confirmed 204 interface keys and 204 matching `DEFAULT_SETTINGS` keys; load/save, migration, encryption, and dynamic-settings writes reviewed |
| 2026-08-08 | Rejected automatic settings sanitization | Because supported settings change frequently, unknown-key removal creates unacceptable forward-version, downgrade, and mixed-device sync risk. Phase 1 is now limited to removing confirmed legacy AI code and fallback fields | Plan updated; no runtime code changed |
| 2026-08-08 | Completed Phase 1 legacy AI retirement | Removed the legacy migration and stripping helpers from `main.ts`, retired obsolete settings/default fields and the GPT one-off reset, and removed all legacy fallback reads from `AIUtils.ts`. Current provider profiles, model maps, multimodal default, and token settings remain intact. Unknown persisted keys are not sanitized and may round-trip inertly | Repository-wide residue search found no legacy AI runtime references; `ExcalidrawSettings` and `DEFAULT_SETTINGS` each contain the same 183 keys; production build passed after every code slice with the existing 34 circular dependency warnings and no new warnings; `dist/main.js` is 5,097,728 bytes (8,657 bytes smaller than baseline) |
| 2026-08-08 | Closed the Phase 1 validation checkpoint | Manual testing of the legacy AI retirement found no regressions | User confirmed testing completed with no issues |
| 2026-08-08 | Consolidated `updateFrontmatterInString()` | Kept the used implementation in `sceneDataUtils.ts` as canonical, added TSDoc describing its intentionally string-based behavior, and removed the identical unreferenced implementation from `utils.ts` | Repository search confirms one definition and one consumer import; `npm run build` passed with the existing 34 circular dependency warnings; bundle size remains 5,097,728 bytes; targeted ESLint reports the existing backlog but no diagnostics on changed lines; `git diff --check` passed |
| 2026-08-08 | Consolidated `arrayToMap()` | Extracted the identical implementations to side-effect-free `collectionUtils.ts` with TSDoc, then re-exported the same binding from `utils.ts` and `sceneDataUtils.ts` so all existing import paths and callers remain intact. Directly importing `sceneDataUtils.ts` from `utils.ts` was rejected because it would introduce a cycle through `fileUtils`, `main`, and `utils` | Repository search confirms one implementation; `npm run build` passed with the same 34 circular dependency warnings; bundle size is 5,097,611 bytes, 117 bytes smaller than the preceding step; the new module passes targeted ESLint; `npm run madge` remains unavailable because `madge` is not installed; `git diff --check` passed |
| 2026-08-08 | Consolidated `wrapTextAtCharLength()` | Extracted the identical pure wrapping logic to documented `textUtils.ts` and re-exported it from both existing modules, preserving ExcalidrawData and ExcalidrawAutomate imports and behavior | Repository search confirms one implementation; targeted ESLint and `npm run build` passed; the existing 34 circular dependency warnings are unchanged; bundle size decreased by 623 bytes to 5,096,988 bytes |
| 2026-08-08 | Consolidated `getLinkParts()` and `LinkParts` | Moved the duplicated parser and type to documented `linkUtils.ts`, preserving both existing value and type import paths through re-exports | Repository search confirms one function and one type definition; targeted ESLint and `npm run build` passed; the existing 34 circular dependency warnings are unchanged; bundle size decreased by 395 bytes to 5,096,593 bytes |
| 2026-08-08 | Consolidated `getBinaryFileFromDataURL()` | Moved the duplicated URL-fetch/base64 decoding helper into `fileUtils.ts`, its existing dependency owner, and preserved both old import paths through re-exports. Replaced the loosely typed first `matchAll()` result with equivalent typed `match()` capture handling | Repository search confirms one implementation; targeted ESLint, `npm run build`, `npm run lib`, and `git diff --check` passed; the existing 34 circular dependency warnings are unchanged; bundle size decreased by 405 bytes to 5,096,188 bytes |
| 2026-08-08 | Closed the text, link, and binary helper validation checkpoint | Manual testing found no regressions in wrapping, link parsing, or binary image handling | User confirmed the recommended checks completed successfully |
| 2026-08-08 | Consolidated `svgToBase64()` | Kept `embeddedAssetUtils.ts` as the canonical owner, added TSDoc for XML entity and UTF-8 handling, and preserved the `utils.ts` import surface through a re-export. Added explicit regex callback parameter types without changing encoding behavior | Repository search confirms one implementation; `npm run build` passed with the unchanged 34 circular dependency warnings; bundle size decreased by 206 bytes to 5,095,988 bytes; targeted ESLint has no diagnostics on the consolidated helper and retains two unrelated backlog errors in `embeddedAssetUtils.ts`; `git diff --check` passed |
| 2026-08-08 | Consolidated `getFontDataURL()` | Kept `embeddedAssetUtils.ts` as the canonical owner, added TSDoc for vault resolution, extension mapping, and empty-result behavior, and preserved the `utils.ts` export used by plugin startup | Repository search confirms one implementation; `npm run build` passed with the unchanged 34 circular dependency warnings; bundle size decreased by 609 bytes to 5,095,379 bytes; targeted ESLint has no diagnostics on the consolidated helper and retains the same two unrelated backlog errors in `embeddedAssetUtils.ts`; `git diff --check` passed |
| 2026-08-08 | Closed the font helper validation checkpoint | Manual testing found no regressions in vault font loading | User confirmed `getFontDataURL()` works |
| 2026-08-08 | Consolidated `cropCanvas()` | Kept `embeddedAssetUtils.ts` as the canonical owner, added TSDoc for source rectangles, output scaling, and intentionally unchanged browser canvas behavior, and preserved the `utils.ts` export | Repository search confirms one implementation; `npm run build` passed with the unchanged 34 circular dependency warnings; bundle size remains 5,095,379 bytes because Rollup already removed the unused duplicate; targeted ESLint has no diagnostics on the consolidated helper and retains the same two unrelated backlog errors in `embeddedAssetUtils.ts`; `git diff --check` passed |
| 2026-08-08 | Consolidated `getImageSize()` and `promiseTry()` | Kept the identical embedded-asset implementations as canonical, documented their native image-loading and promise-boundary semantics, and preserved the `utils.ts` import surface through re-exports. The former `getImageSize()` differed only in bracing and comments; both `promiseTry()` copies were textually identical. No caller used distinct behavior | Repository search confirms one implementation of each helper; `npm run build` passed after each code change; targeted ESLint passed |
| 2026-08-08 | Consolidated `isVersionNewerThanOther()` | Extracted the identical implementations to dependency-light `versionUtils.ts` and preserved both `utils.ts` and `sceneDataUtils.ts` import paths. Missing, malformed, prerelease, and numeric comparison behavior remains unchanged | Repository search confirms one implementation; `npm run build` and targeted ESLint passed |
| 2026-08-08 | Consolidated element positioning, cloning, and bound-text helpers | Extracted `estimateBounds()`, `repositionElementsToCursor()`, the internal ID-preserving `cloneElement()`, and `getBoundTextElementId()` to documented `excalidrawElementUtils.ts`, preserving exports from both former owner modules. Repositioning and cloning were identical. The only bound-text difference was a redundant optional chain after an equivalent non-null/length guard, so callers could not observe it. The public `ExcalidrawAutomate.cloneElement()` API, which assigns a new ID, was not changed | Repository search confirms one implementation of each helper; targeted ESLint, `npm run build`, `npm run lib`, and `git diff --check` passed; bundle size remains 5,095,379 bytes because Rollup had already eliminated the duplicate paths; `npm run madge` could not run because `madge` is not installed |
| 2026-08-08 | Extracted plugin settings implementation from `main.ts` | Added documented `PluginSettingsManager` with a narrow host contract to own load/save, default assembly, existing library/Markdown-image/oEmbed/preview migrations, and API-key obfuscation. At this extraction checkpoint, retained `plugin.settings`, all public plugin method signatures, startup autosave behavior, settings readiness, settings-tab timing, external-change library invalidation, persisted format, and unknown-key behavior. After delegate TSDoc, `main.ts` decreased from 1,676 to 1,563 lines | `npm run build` passed after each code change; `npm run lib` and a scoped `git diff --check` passed; the new manager and changed delegate lines have no ESLint diagnostics, while targeted lint still reports four unrelated existing `any` diagnostics in the startup-script block of `main.ts`; the initial extraction build was 5,094,122 bytes, 1,257 bytes below the preceding checkpoint. A concurrent unrelated `nanoid` dependency update changed the final workspace build to 5,094,522 bytes; `npm run madge` could not run because `madge` is not installed; manual settings validation remains pending |
| 2026-08-09 | Reviewed and retained `reEnableAutosave` | An attempted removal was reversed after confirming that this is not migration code: it resets the session-scoped temporary disable/enable autosave commands when the plugin starts. Restored `LoadSettingsOptions`, startup `{ reEnableAutosave: true }`, and the post-load in-memory assignment exactly as extracted. No autosave behavior change remains | Repository search confirms the complete option flow is restored; `npm run build`, `npm run lib`, targeted manager ESLint, and scoped `git diff --check` passed; the existing 34 circular dependency warnings are unchanged; `main.ts` is again 1,563 lines and the bundle is again 5,094,522 bytes; manual settings validation remains pending |
| 2026-08-09 | Moved temporary autosave enablement out of persisted settings | A full runtime and history review confirmed that `settings.autosave` had no settings UI and served only as the global gate for the temporary enable/disable commands. Replaced it with documented plugin-instance state initialized to enabled, updated commands and view scheduling to use that state, removed `autosave` from `ExcalidrawSettings` and `DEFAULT_SETTINGS`, and removed `LoadSettingsOptions`/`reEnableAutosave`. Desktop and mobile interval settings remain unchanged. Existing persisted `autosave` keys are intentionally left inert under the no-sanitizer policy | Repository search confirms there are no remaining supported-setting or runtime references to `settings.autosave`; the settings interface and defaults contain the same 182 keys; `npm run build`, `npm run lib`, and scoped `git diff --check` passed with the existing 34 circular dependency warnings. Broad lint reports only the existing backlog and no diagnostics on changed lines; bundle size decreased by 151 bytes to 5,094,371 bytes; manual session-command validation remains pending |
| 2026-08-09 | Extracted footer safe-area styling from `main.ts` | Added documented `FooterSafeAreaManager` with a narrow host contract to own phone/tablet CSS injection, exact device-aware open-document traversal, setting-driven removal, and unload cleanup. Kept `plugin.updateFooterSafeAreaPadding()` and its layout-ready and settings UI call sites unchanged as delegates. Font document traversal remains in `main.ts` until the separate font extraction | `npm run build`, targeted manager ESLint, and scoped `git diff --check` passed; `main.ts` decreased by 46 lines from 1,558 to 1,512; bundle size increased by 99 bytes to 5,094,470 bytes from manager/delegate overhead; `npm run madge` could not run because `madge` is not installed; phone/tablet manual validation remains pending |
| 2026-08-09 | Extracted font management from `main.ts` | Added documented `FontManager` to own the existing CJK asset cache, vault reads, CJK/custom stylesheet lifecycle, custom font metrics and package registration, readiness state, and device-aware document traversal. Preserved every plugin-facing font method as a delegate, retained `plugin.fourthFontLoaded` for view compatibility, kept the initial readiness value and 100ms timer unchanged, and injected lazy package-map access without changing `PackageManager` construction or ownership | `npm run build`, `npm run lib`, targeted manager ESLint, and scoped `git diff --check` passed; `main.ts` decreased by 130 lines from 1,512 to 1,382; bundle size increased by 379 bytes to 5,094,849 bytes from manager/facade overhead; `npm run madge` could not run because `madge` is not installed; desktop, mobile, CJK, custom-font, and popout manual validation remains pending |
| 2026-08-09 | Extracted startup timing instrumentation from `main.ts` | Added documented `StartupTimer` to own the private event list, previous-event timestamp, total/delta formatting, and debug output. Kept every timing call in its original lifecycle position, retained `logStartupEvent()` and the misspelled `printStarupBreakdown()` as plugin delegates, preserved pre-layout events across the layout-ready baseline reset, and retained `loadTimestamp` as an own public field with unchanged assignment behavior | `npm run build`, `npm run lib`, targeted manager ESLint, and scoped `git diff --check` passed; `main.ts` decreased by 6 lines from 1,382 to 1,376; the latest bundle is 5,095,747 bytes, 898 bytes above the preceding checkpoint due to the manager and compatibility facade; `npm run madge` could not run because `madge` is not installed; startup breakdown inspection remains pending |
| 2026-08-09 | Rejected a catch-all Markdown integration manager and removed proven dead code from `main.ts` | Markdown post-processing, install-codeblock handling, observer setup, and rerender behavior have different lifecycle and ownership constraints, so they will remain explicit rather than being grouped under a weak abstraction. Removed the uncalled private `registerEventListeners()`, its `MetadataCache` import, the never-assigned `main.ts` `fileExplorerObserver`, and its inert unload check. The active file-explorer observer and teardown in `ObserverManager` were not changed | Repository-wide reference searches confirmed both removed members had no callers or assignments and that `PluginFileManager.initialize()` owns the active initial cache walk; `npm run build` passed with the existing circular-dependency warnings; targeted lint reports only the same four pre-existing startup-script `any` diagnostics and none on changed lines; `git diff --check` passed; `main.ts` decreased by 29 lines from 1,376 to 1,347 and the bundle decreased by 381 bytes to 5,095,366 bytes; manual unload/reload validation remains pending |
| 2026-08-09 | Extracted the complete `ExcalidrawView` export pipeline | Added documented `ViewExportManager` to own raw `.excalidraw`, SVG, PNG, clipboard, PDF, export-option resolution, autoexport file writing, and alternate-theme embedded-file loading. Retained every existing public method on `ExcalidrawView` as a documented delegate, kept the public `exportDialog` field and its persistence/teardown lifecycle on the view, and supplied existing runtime dependencies explicitly to avoid a new import cycle. Converted seven type-only imports and pointed `exportUtils` directly at canonical `svgToBase64()` to remove runtime back-edges without changing behavior | `npm run build` passed after every code change; `npm run lib`, manager-targeted ESLint, repository reference searches, and `git diff --check` passed. Broader touched-file lint retains the existing backlog but reports no manager diagnostics. Circular dependency warnings decreased from 34 to 33; `ExcalidrawView.ts` decreased by 365 lines from 9,080 to 8,715; the bundle increased by 2,177 bytes to 5,097,543 bytes and remains below 5 MiB; manual export validation remains pending |
| 2026-08-09 | Removed inert commented-out fragments from `ExcalidrawView` | Deleted the obsolete `excalidrawRef` declaration, disabled dimensions state/effect experiment and matching width/height props, old tooltip and paste alternatives, commented debug logging, and retired `setLocalFont()` calls. Retained comments that explain active semaphore, timer, observer, and sizing workarounds | `npm run build` passed with the same 33 circular-dependency warnings; residue search found none of the targeted fragments; `git diff --check` passed; `ExcalidrawView.ts` decreased by 46 lines from 8,715 to 8,669; bundle size is unchanged at 5,097,543 bytes because comments were not emitted; no runtime testing is required beyond the export-manager checkpoint |
| 2026-08-09 | Extracted fullscreen DOM coordination from `ExcalidrawView` | Added documented `ViewFullscreenManager` with a narrow structural host to own the existing enter, state-check, and exit algorithms. Preserved the public `gotoFullscreen()`, `isFullscreen()`, and `exitFullscreen()` methods as delegates, the owner-document scoping needed by popout windows, tools-panel state updates, leaf-change timeout cancellation, CSS class names, selectors, and mobile layout restoration | `npm run build`, `npm run lib`, manager-targeted ESLint, repository call-site searches, and `git diff --check` passed. The same 33 circular-dependency warnings remain; `ExcalidrawView.ts` decreased by 105 lines from 8,669 to 8,564; the manager contains 166 documented lines; bundle size increased by 828 bytes to 5,098,371 bytes and remains below 5 MiB. Manual main-window, popout, mobile, and teardown validation remains pending, with cross-document DOM restoration the highest-risk area |
| 2026-08-09 | Extracted link navigation from `ExcalidrawView` | Added documented `ViewLinkNavigationManager` to own tooltip removal, link-source resolution, public hook dispatch, modifier handling, link prompting, new-file behavior, embedded and Markdown image links, LaTeX/Mermaid/Draw.io branches, fullscreen exit, and pane navigation. Retained `removeLinkTooltip()`, `handleLinkHookCall()`, the private selection resolver, `processLinkText()`, `linkClick()`, and `handleLinkClick()` on the view as delegates so every existing caller and hook surface remains intact. Supplied cyclic runtime dependencies and four private view operations explicitly; the manager imports the concrete view only as a type. Reused canonical `SelectedElementWithLink` and `SelectedImage` interfaces from `excalidrawViewTypes.ts` and removed their local duplicates | Final `npm run build`, `npm run lib`, manager-targeted ESLint, repository call-site searches, import-graph analysis, and `git diff --check` passed. The build retained the 33-warning circular-dependency baseline; static analysis found zero runtime import paths from the manager back to `ExcalidrawView`. The full-view lint retains its pre-existing type backlog but no new unused import. `ExcalidrawView.ts` decreased by 442 lines from 8,564 to 8,122; the manager contains 649 documented lines; bundle size increased by 2,478 bytes to 5,100,849 bytes and remains below 5 MiB. Manual link-routing validation remains pending, with modifier semantics and special image-link branches the highest-risk areas |
| 2026-08-09 | Retired Draw.io/Diagram plugin customization | Removed detection of `drawio-obsidian`, Draw.io SVG inspection, and routing to the external `diagram-edit` view from link navigation. Deleted the Create DrawIO file Automate script and icon from the maintained script library, its directory metadata and install catalog entries, and its generated script-library and AI-reference copies. Added a 2.27.0 release note. Historical release notes remain unchanged as an accurate record, and existing script files in user vaults are intentionally not deleted | `npm run build`, `npm run lib`, manager-targeted ESLint, JSON parsing, repository residue searches, and `git diff --check` passed. Runtime and maintained catalog searches find no Draw.io plugin IDs, view types, or SVG markers; only the new retirement note, this action history, and historical release notes retain the name. Circular-dependency warnings remain at 33; `ViewLinkNavigationManager.ts` decreased by 25 lines from 649 to 624; the final bundle is 5,100,535 bytes, 314 bytes below the preceding checkpoint and still below 5 MiB. Manual validation should confirm ordinary SVG links now follow normal Obsidian navigation and that the script no longer appears in the downloadable catalog |
| 2026-08-09 | Extracted Excalidraw extension rendering from `ExcalidrawView` | Added documented `ViewExcalidrawExtensionRenderer` to own `ttdDialog()`, `diagramToCode()`, `ttdDialogTrigger()`, `renderWelcomeScreen()`, `renderCustomActionsMenu()`, and `renderEmbeddable()`. Kept the six private view methods and all Excalidraw root call sites as delegates. The renderer uses `view.packages.react` and `view.packages.excalidrawLib`; back-edge-prone runtime modules and private dialog actions are constructor-injected, and the concrete view import is type-only. `renderEmbeddableMenu()`, `renderToolsPanel()`, and `renderTopRightUI()` remain in the view because they own refs, live menu instances, or view lifecycle state | Production builds passed after every code edit, `npm run lib` passed, renderer-targeted ESLint and `git diff --check` passed, and full-view lint showed only the established type backlog after extraction-specific unused imports were removed. The build retained the 33-warning circular-dependency baseline. `ExcalidrawView.ts` decreased by 358 lines from 8,122 to 7,764; the renderer contains 479 documented lines; the bundle increased by 1,746 bytes to 5,102,281 bytes and remains below 5 MiB. Manual testing should prioritize a popout window, then the main-window welcome/menu/embeddable paths, then ExcaliAI text-to-diagram and diagram-to-code; repeat core rendering on mobile, with popout React isolation the highest-risk regression |
| 2026-08-09 | Audited production `main.js` size | The fresh 5,103,913-byte bundle has 138,967 bytes of headroom below 5 MiB. The first recommended batch is packaging-only: use Pako's inflate-only build (about 25 KB gross saving) and store the per-window React payload deflated (about 78 KB gross saving). The next source-level candidate is replacing the bundled `yaml` parser used only by `mergeMarkdownFiles()` with Obsidian's external `parseYaml()`/`stringifyYaml()` APIs after compatibility tests. Larger later candidates are a focused TTF/OTF metadata reader instead of `opentype.js`, build-time compaction of CJK metadata and static help/startup payloads, and pruning release-note entries that the current ten-item display cap makes unreachable. Translation extraction and changes to the embedded Excalidraw runtime remain last-resort work | Generated a Rollup module-composition report, measured injected payloads and standalone dependency costs, searched all imports/callers, ran `npm run code:unused` with no unused-variable findings, verified that only `pako.inflate()` is called and that `pako_inflate.min.js` decodes the current payload format, and confirmed that 13 of 23 release-note entries are unreachable under the current `.slice(0, 10)` behavior. The documentation-only production build passed with the existing 33 circular-dependency warnings; no runtime source was changed |
| 2026-08-09 | Replaced full Pako with its inflate-only distribution | Changed only the Rollup build input from `pako.min.js` to `pako_inflate.min.js`. The existing CommonJS wrapper, `pako.inflate()` call, global `unpackBase64Deflate()` compatibility surface, compressed payload format, and per-window package architecture remain unchanged. Obsidian YAML replacement is the next checkpoint. React compression is deferred because a previous attempt prevented `main.js` from completing bootstrap before the inflater could run | `npm run build` passed with the existing 33 circular-dependency warnings; `node --check dist/main.js` passed; the inflate-only and full builds produced byte-for-byte identical output for all five emitted Excalidraw and locale payloads; `git diff --check` passed. `main.js` decreased exactly 25,380 bytes, from 5,103,913 to 5,078,533 bytes, leaving 164,347 bytes below 5 MiB. Manual validation should prioritize cold startup and locale switching on mobile, then a desktop popout; a decompression failure during initialization is the highest-impact risk |
| 2026-08-09 | Replaced the bundled YAML runtime with Obsidian's public YAML APIs | Updated the sole runtime consumer, `mergeMarkdownFiles()`, to use `parseYaml()` and `stringifyYaml()` from `obsidian`, added TSDoc for its precedence and array-merge contract, and removed `yaml` as a direct production dependency. Existing target frontmatter remains text-preserved. Obsidian serialization may represent nulls as empty values and keep long scalars on one line; these forms parse to the same values as the previous output | Repository search confirms no source imports from `yaml`; targeted ESLint and `npm run lib` passed; production builds before and after dependency cleanup passed with the existing 33 circular-dependency warnings; the CRLF-aware whitespace check passed. `main.js` decreased 104,707 bytes, from 5,078,533 to 4,973,826 bytes, leaving 269,054 bytes below 5 MiB. Manual validation should prioritize template/target array merging and missing keys through **Convert note to Excalidraw** and `ExcalidrawAutomate.create()`, then null, long-text, date, alias, multiline, quoted-value, desktop, and mobile cases |
| 2026-08-09 | Compressed the per-window React runtime payload | Deflated the minified React, ReactDOM, and JSX-shim source at build time. In the emitted bootstrap, inflate-only Pako and the dependency-free `unpackBase64Deflate()` helper are initialized first; only then is `REACT_PACKAGES` inflated and evaluated. The decompressed string remains alive for `PackageManager.getPackage()` to evaluate in each popout window. Removed the now-unused direct `jsesc` development dependency. This ordering specifically addresses the prior attempt that failed before React decompression could run | `npm run build` passed with the existing 33 circular-dependency warnings; `node --check dist/main.js` passed; emitted-order inspection confirms the inflater precedes React decompression; an isolated bootstrap smoke test initialized React 18.3.1 and ReactDOM, then successfully evaluated the retained package source a second time to simulate a popout. `main.js` decreased 78,540 bytes, from 4,973,826 to 4,895,286 bytes, leaving 347,594 bytes below 5 MiB. Manual validation is mandatory because the historical failure occurred during Obsidian startup: test desktop and mobile cold starts first, then main-window rendering, a new and restored popout, moving a leaf between windows, plugin disable/re-enable, and the extension-renderer paths |
| 2026-08-09 | Closed the compressed React validation checkpoint | Manual testing found no startup or runtime regressions with the bootstrap-safe compressed React payload | User confirmed the implementation works; the checkpoint is ready to commit |
| 2026-08-09 | Replaced `opentype.js` with a focused SFNT metric reader | Added documented, bounds-checked parsing of `head.unitsPerEm`, `hhea.ascender`, and `hhea.descender`, preserving exact raw values and the established line-height calculation. The already-read vault buffer is reused instead of decoding the generated data URL. Glyph outlines, shaping, rendering, and embedding remain owned by the browser and Excalidraw. Removed unused font-family-name parsing plus the `opentype.js` runtime and type dependencies. WOFF/WOFF2 continue to use the same fallback metrics as before | The new reader produced exact metric parity with `opentype.js` across all 21 installed TTF/OTF fixtures, including a CFF OTF, and safely rejected three malformed/truncated fixtures. Repository search found no remaining runtime dependency references. Targeted ESLint passed for the new reader and `FontManager`; `node --check dist/main.js` and production builds passed with the existing 33 circular-dependency warnings; `npm run madge` remains unavailable because `madge` is not installed. `main.js` decreased 186,132 bytes, from 4,895,286 to 4,709,154 bytes, leaving 533,726 bytes below 5 MiB. Manual validation should first compare existing and newly created local-font text using representative TTF and OTF files on desktop, including wrapping, baselines, bound text, reload, SVG/PNG/PDF export, and a popout; then repeat core text creation/reload on mobile and smoke-test WOFF/WOFF2. The highest-risk regression is different layout for an unusual TTF/OTF whose metrics fall back because its table structure is malformed or unsupported |
| 2026-08-09 | Closed the focused SFNT reader validation checkpoint | Manual testing found no regressions in local-font loading or behavior after removing `opentype.js` | User confirmed the implementation works well; the checkpoint is ready to commit |
| 2026-08-09 | Added and adopted the parallel Excalidraw `build:obsidian` artifact | Kept upstream `buildPackage.js` and `index.tsx` unchanged. Added documented fork-only build and entry files that bundle the current ESM source graph and runtime dependencies into one IIFE artifact, expose the same `ExcalidrawLib` window contract, externalize React/ReactDOM/official JSX runtimes, inline dynamic imports, explicitly disable unavailable worker module URLs, embed non-CJK WOFF2 imports, and retain 209 Xiaolai paths for lazy vault/network loading. Mermaid remains a dependency resolved at runtime: the bundle keeps `getSharedMermaidInstance()` delegating to the host plugin and contains no bundled `@excalidraw/mermaid-to-excalidraw` module. Switched Rollup's payload and stylesheet inputs to `dist/obsidian`; retained the existing React UMD payload and Assistant CSS URLs until this startup checkpoint is manually validated | `yarn build:obsidian` and declaration generation passed without esbuild warnings. A JSDOM/window evaluation against the current React payload found exactly 106 exports in both old and new bundles with no missing or added keys, including the Mermaid bridge. The package dry run contains only four `dist/obsidian` artifacts plus declarations and no CJK binaries or legacy UMD output. `npm run build` passed with the unchanged 33 circular-dependency baseline and an unrelated unresolved `opentype.js` warning from existing source. `dist/main.js` decreased by 209,935 bytes from 5,102,281 to 4,892,346 bytes. Manual validation is required before modernizing React; main-window startup is the first gate, then popout creation/migration, mobile startup, Mermaid through Excalidraw Extras, core editing, and export paths |
| 2026-08-09 | Integrated prerequisite size-reduction work from PR #2876 into the ESM migration branch | Fast-forwarded `migrate-to-esm-build` to the exact PR head, preserving all four reviewed commits: inflate-only Pako, Obsidian YAML, compressed per-window React, and the focused SFNT reader that removes `opentype.js`. Reapplied the in-progress ESM artifact paths and combined both action histories | Both the clean PR head and the combined ESM state passed `npm run build` with the established 33 circular-dependency warnings and no unresolved `opentype.js` warning. The integrated `dist/main.js` is 4,684,742 bytes |
| 2026-08-09 | Closed the production ESM startup checkpoint | The ESM-source-based Excalidraw payload starts successfully in Obsidian and its surface behavior works as expected. This validates the main-window production gate required before retiring the legacy build path | User confirmed successful startup and surface-level operation. Popout, mobile, Mermaid, and broader workflow coverage remain part of the risk-based manual matrix |
| 2026-08-09 | Retired the fork's legacy UMD/webpack package machinery | Restored upstream-style ESM package metadata, removed `build:umd`, the CommonJS `require` export, UMD entry/environment/public-path shims, both webpack configurations, their dedicated TypeScript configurations, size script, and webpack-only dependencies. `build:obsidian` now cleans only `dist/obsidian`, so standard ESM and Obsidian outputs coexist; standard `prepack` builds both | `yarn build:esm`, `yarn build:obsidian`, and `yarn pack` passed; the tarball contains ESM development/production entries and both single-file Obsidian runtimes, with no legacy UMD entry or webpack files. The shared lockfile dropped about 1,900 obsolete dependency lines. The plugin passed both `npm run dev` and `npm run build` with the existing 33 circular-dependency warnings; development additionally retains the existing Rollup sourcemap-option warning. `node --check dist/main.js` passed. Repository-wide `yarn test:typecheck` remains blocked by the fork's existing test-global and fixture type backlog, with no diagnostics in the modified build files |
| 2026-08-09 | Replaced the obsolete fixed Excalidraw color-picker height cap exposed by the ESM CSS order | The ESM bundle revealed contradictory fork styles: `ColorPicker.scss` intentionally removes Obsidian's global cap, while the later `obsidianStylingOverrides.css` reapplied `max-height: 10rem`. Replaced only that stale fixed value with Radix's placement-specific `--radix-popover-content-available-height`, retaining vertical scrolling solely when the actual collision boundary requires it. `ObsidianRadixPortal`, its collision boundary, and the plugin's separate 260px `ColorPicker.ts` dialog remain unchanged | Development and production Obsidian CSS now use the Radix available-height variable instead of `10rem`; the focused `ObsidianRadixPortal` test passed; `yarn build:obsidian`, plugin development build, plugin production build, and JavaScript syntax validation passed. Manual validation should open stroke/background palettes in the main window and a popout, then check a short mobile viewport; portal positioning in popouts is the highest-risk area |
| 2026-08-09 | Restored the fork's native color control to the color picker's input row | An upstream invalid-color-message change introduced a new outer wrapper around the hex input row. The fork-only native `input[type=color]` remained outside the inner grid during the merge, so it appeared on a separate line. Moved it back into the existing fork-specific fifth grid column without widening the popover or changing color/alpha behavior | `yarn build:obsidian` and both plugin build modes passed. Manual validation should confirm the native color control stays in the hex row for stroke, background, canvas, main-window, and popout palettes; narrow/mobile layouts are the highest wrapping risk |
| 2026-08-09 | Made the Assistant UI font genuinely offline in the Obsidian package | Restored upstream's relative URLs for the four locally present Assistant WOFF2 weights. The Obsidian WOFF2 data-URL loader now embeds them in the generated stylesheet instead of retaining the fork's obsolete `unpkg.com/@zsviczian/excalidraw@0.17.6-2` URLs. CJK font behavior is unchanged | Generated development and production CSS contain embedded Assistant font data and no old remote URLs; `yarn build:obsidian` and both plugin build modes passed. Manual validation should compare normal, medium, semibold, and bold UI text offline in the main window and a popout; fallback-font layout changes are the primary risk |
| 2026-08-09 | Closed the color-picker and Mermaid checkpoints and fingerprinted Assistant overrides | User validation confirmed that the palette height and native color-input alignment are fixed and that Mermaid still loads through Excalidraw Extras. Added the required `/*zsviczian*/` fingerprint to each fork-modified Assistant source rule | `yarn build:obsidian` and the plugin production build passed after fingerprinting; no generated CSS behavior changed |
| 2026-08-09 | Rejected the speculative text-to-diagram storage fallback | Manual testing showed that mirroring IndexedDB to local storage did not make chats persist and raised no storage error, so the fallback and migration code were removed rather than retaining an unnecessary second persistence backend | The plugin's original IndexedDB adapter is restored. Its silent no-op behavior and owning-window selection remain candidates for a dedicated plugin-side investigation after the ESM migration is merged |
| 2026-08-09 | Reverted the speculative Excalidraw-core text-to-diagram changes | Repository history confirmed that chat persistence has been a host-provided `TTDPersistenceAdapter` implementation since plugin version 2.20.2. The core autosave dependency and duplicate-hook changes did not fix the Obsidian failure and would increase future upstream merge friction, so all three core file edits and the added test were removed | The Excalidraw TTD sources now match the branch baseline exactly; no TTD file remains in the fork diff. Persistence diagnosis is explicitly deferred to the plugin-owned adapter and renderer integration after this ESM-focused checkpoint is merged |
| 2026-08-09 | Replaced React/ReactDOM UMD ingestion with a private official-package runtime | A documented nested Rollup build bundles installed `react`, `react-dom`, `react-dom/client`, `react/jsx-runtime`, and `react/jsx-dev-runtime` entrypoints. React 18 production's undefined `jsxDEV` retains the compatible `jsx` fallback. React, ReactDOM, and the JSX runtimes are lexical variables inside each `PackageManager` evaluation instead of `window` properties. The documented `window.ExcalidrawLib` scripting API remains available for backwards compatibility | Production build and syntax validation pass with the existing 33 circular dependencies. Two-window JSDOM evaluation initializes React 18.3.1 and all 106 Excalidraw exports with distinct package objects while sentinel `window.React` and `window.ReactDOM` values remain untouched and each window receives its own public `ExcalidrawLib`. Production `main.js` remains below 5 MiB. Manual validation must prioritize cold startup, new/restored popouts, moving a leaf between windows, plugin reload, and extension-renderer dialogs |
| 2026-08-09 | Restored debugger-grade development payloads | Development Excalidraw and React artifacts are no longer passed through the production-oriented Uglify step. The Excalidraw development build now carries an inline source map with original TS/TSX sources and a stable `sourceURL`, while production remains minified and map-free | The decompressed development payload is readable, contains original Excalidraw sources and an inline source map, and does not publish React or ReactDOM on `window`; the intentional `window.ExcalidrawLib` compatibility API remains. The larger development output is intentional and is not released; manual validation should confirm `obsidian-excalidraw-runtime.development.js` and original Excalidraw sources appear in DevTools |
| 2026-08-09 | Removed the redundant development CSS source map | The Excalidraw Obsidian build now strips only the generated development CSS inline map after compilation. Readable CSS and the JavaScript TS/TSX source map remain intact, while the plugin's cssnano pass no longer nests the original CSS map inside a second combined map | `yarn build:obsidian`, plugin production, and plugin development builds passed. Upstream development CSS decreased from 992,360 to 341,778 bytes. Combined development `styles.css` decreased from 2,123,032 to 331,366 bytes and contains no `sourceMappingURL`; development JavaScript retains its inline map, stable debugger source name, and readable original source modules |
| 2026-08-09 | Fixed the private React main-window bootstrap | Runtime testing exposed an asymmetry missed by the raw package test: the Rollup bundle still referenced its external `React` binding before the private runtime had created that lexical name, and the main-window Excalidraw evaluation could not see lexical React through a separate `window.eval`. The bootstrap now declares React, ReactDOM, and both JSX runtimes in plugin scope, and the main-window Excalidraw factory receives those exact instances as explicit parameters. Popout package creation remains independent per window, and React is still not assigned to `window` | Production and development builds pass. An emitted-bootstrap JSDOM test executes through the formerly failing React namespace initialization, loads React 18.3.1 and all 106 Excalidraw exports, confirms the package aliases use the same instances, preserves the public `window.ExcalidrawLib`, and confirms `window.React` and `window.ReactDOM` remain unset. Cold startup in Obsidian is the required manual checkpoint |
| 2026-08-09 | Upgraded the plugin-private runtime to React 19.2.8 | Updated the exact paired `react` and `react-dom` dependencies and matching React 19 declaration packages. Preserved the official-package runtime builder, lexical main-window bootstrap, independent popout evaluation, client renderer, and JSX runtime surfaces; no React global was introduced | Dependency resolution deduplicates Excalidraw, Jotai, Radix, and the plugin onto React 19.2.8. Production, development, and library builds passed; an isolated runtime evaluation reported React 19.2.8 with callable `createRoot`, `jsx`, and `jsxDEV`. Manual validation should prioritize cold startup and Excalidraw editing in the main window, then new/restored popouts and moving a leaf between windows; React runtime mismatch is the highest-impact risk |
| 2026-08-09 | Corrected the text-to-diagram persistence diagnosis | Manual inspection confirmed chats are present in the existing main-window IndexedDB store, and the history button proves `savedChats` was loaded. Reverted the view-window persistence-adapter experiment and retained the original main-window adapter | Investigate menu rendering instead: the shared dropdown is body-portaled by `ObsidianRadixPortal`, so the history content can sit behind the modal and lose styles that depended on a TTD ancestor. Validate menu visibility, restore, delete, and popout behavior after the component fix |
| 2026-08-09 | Restored the text-to-diagram history menu above its modal | `DropdownMenu.Content` already uses `ObsidianRadixPortal`; the regression was that its body-level portal escaped both the modal stacking context and the TTD header ancestor used by its styles. Added a TTD-specific class that survives the portal and moved the existing menu rules to that selector with a z-index immediately above the Excalidraw modal | `yarn build:obsidian` passed and emitted the class in JavaScript plus the portal-safe selector in both CSS builds. The plugin production build using the local component artifacts passed with the existing 33 circular dependencies. Validate opening, restoring, and deleting history in the main window first, then repeat in a popout and on mobile; stacking and click-outside behavior are the highest-risk areas |
| 2026-08-10 | Codified the refactor and ESM migration lessons in contributor guidance | Corrected stale sample-plugin details in the plugin agent guide, documented incremental refactoring and risk-based testing, separated per-window rendering from main-window persistence, and described the two-repository ESM artifact handoff. Expanded both contributor guides and added a fork-specific `AGENTS.md` covering fingerprinting, external React and Mermaid, offline assets, Radix portals, upstream mergeability, and validation | Documentation-only change. Verify links, commands, artifact names, package-manager boundaries, and Git diffs in both repositories; future component work should validate `yarn build:obsidian` before refreshing the plugin's local artifacts, and future plugin work should continue to run `npm run build` after source changes |
| 2026-08-11 | Extracted the React root without changing rendering syntax (Phase 7) | Added `src/view/components/ExcalidrawRoot.ts` exporting `createExcalidrawRootElement(view, initdata)`, a mechanical move of the former `excalidrawRootElement()` body: `React.useRef`/`useEffect` hook calls, ObsidianMenu/EmbeddableMenu/SelectedElementActionsMenu mount and teardown, the ResizeObserver wiring, and the full `Excalidraw` prop object, all with `this.` replaced by `view.` and zero logic changes. `ExcalidrawView.instantiateExcalidraw()` now calls `React.createElement(createExcalidrawRootElement.bind(null, this, initdata))` in place of the former `this.excalidrawRootElement.bind(this, initdata)` — same bound-zero-arg-function-component shape, same `excalidrawRoot`/`ReactDOM.createRoot()` ownership. Because the render tree reached ~30 previously private `ExcalidrawView` fields and methods (`dropManager`, `obsidianMenu`, `embeddableMenu`, `selectedElementActionsMenu`, and the on*/render* callback family), those were widened to `public` as a type-only part of this same checkpoint rather than inventing a narrow host-object interface, matching how `packages`/`plugin`/`excalidrawAPI`/`getViewElements()`/`openMarkdownImageEditor()` were already public for the same reason. Removed two imports (`obsidianToExcalidrawMap`, `shouldRenderMermaid`) that became unused in `ExcalidrawView.ts` after the move | `npm run build`, `npm run lib`, and `node --check dist/main.js` passed with the existing 33 circular-dependency baseline (verified: baseline `ExcalidrawView.ts`-only lint is 162 problems/155 errors/7 warnings; post-move the same 155 errors split as 146 in `ExcalidrawView.ts` + 9 in the new file, confirming the extraction relocated pre-existing findings rather than introducing new ones). `ExcalidrawView.ts` decreased by 191 lines from 7,765 to 7,574; the new module is 243 documented lines; `dist/main.js` is 4,710,938 bytes, 194 bytes below the preceding checkpoint. Manual validation should prioritize a popout window first (cross-window React mismatch is the highest-impact risk given the render tree moved files), then main-window tools-panel positioning/resize, the embeddable and selected-element context menus, welcome screen, and text-to-diagram/diagram-to-code dialogs; repeat basic editing on mobile |
| 2026-08-11 | Replaced deprecated `React.MutableRefObject` with `RefObject` | React 19's types unified `MutableRefObject` into `RefObject` (both now have a writable `current`); `MutableRefObject` survives only as a deprecated alias. Type-only rename across all 9 flagged usages in `ExcalidrawView.ts`, `CustomEmbeddable.tsx`, and `ObsidianMenu.tsx`, fallout from the earlier React 19 runtime upgrade surfaced by an Obsidian code-scanner report | `npm run build`, `npm run lib`, and `node --check dist/main.js` passed with the unchanged 33-warning baseline; bundle size unchanged (types are erased at compile). A stash/pop comparison confirmed the one remaining `CustomEmbeddable.tsx:1477` `no-unsafe-assignment` finding pre-dates this change |
| 2026-08-11 | Extracted `MarkdownImageController` from `ExcalidrawView` (Phase 6 item 6) | Added `src/view/managers/MarkdownImageController.ts` owning the Markdown-image deletion queue (`queueMarkdownImageDeletion`/`processMarkdownImageDeletionQueue` plus its 3 state fields) and the edit/convert trio (`openMarkdownImageEditor`, `convertEmbeddableToMarkdownImage`, `convertMarkdownImageToEmbeddable`), a mechanical move with `this.` replaced by `this.view.`. `ExcalidrawView` keeps all three conversion/edit methods as public delegates (external callers: `CommandManager.ts`, `ExcalidrawRoot.ts`, `EmbeddableActionsMenu.tsx`), replaced its one internal `queueMarkdownImageDeletion` call site in `onExcalidrawIncrement()` with `this.markdownImageController.queueMarkdownImageDeletion(...)`, and reads `this.markdownImageController.markdownImageDeletionPrompt` in `save()` in place of the field it read directly before (same conditional-then-await shape, unchanged). Widened `getBackOfTheNoteSections()` to `public` (shared by 3 other existing call sites plus the new controller). Cross-module functions from the existing `ExcalidrawData`/`MarkdownImage`/`MarkdownImageEditor`/`Dialogs/Prompt`/`excalidrawViewUtils` cycle (`parseMarkdownImages`, `unwrapMarkdownImageBlock`, `isMarkdownImageElement`, `getMarkdownImageCustomData`, `getEmbeddableMarkdownImageSource`, `convertEmbeddableElementToMarkdownImage`, `getMarkdownImageSource`, `convertMarkdownImageElementToEmbeddable`, `getLevelOneMarkdownHeadings`, `openMarkdownImageEditorSidepanel`, `MultiOptionConfirmationPrompt`, `GenericInputPrompt`, `insertBackOfTheNoteContent`, `errorlog`) are constructor-injected rather than imported directly in the new file, matching the `ViewLinkNavigationManager`/`ViewExcalidrawExtensionRenderer` precedent for avoiding a new circular-import edge | `npm run build`, `npm run lib`, and `node --check dist/main.js` passed with the unchanged 33-warning circular-dependency baseline (empirically confirming the dependency-injection approach added no new cycle). Targeted ESLint on `ExcalidrawView.ts` is unchanged at 149 problems/146 errors/3 warnings before and after (the moved code carried zero lint findings of its own), and the new `MarkdownImageController.ts` has zero ESLint findings; the three external caller files were re-checked and show only the 9 pre-existing findings already attributed to the prior React-root checkpoint. Repository-wide search confirmed no other file reads the three moved state fields. `ExcalidrawView.ts` decreased by 234 lines from 7,574 to 7,340; the new module is 367 documented lines; `dist/main.js` is 4,712,873 bytes, 1,935 bytes above the preceding checkpoint, still well below 5 MiB. Manual validation should prioritize the Markdown-image deletion keep/delete prompt racing a save (`save()`'s await), then the local- and external-source conversion paths in both directions, the H1-heading and section-name prompts, and the embeddable-to-Markdown-image path when the source file is dirty; the deletion-queue/save race is the highest-impact risk since it crosses persistence timing |
| 2026-08-12 | Closed the `MarkdownImageController` validation checkpoint | Manual testing found no issues | User confirmed testing completed with no issues; committed |
| 2026-08-12 | Planned and extracted `ViewSceneFileManager` from `ExcalidrawView` (Phase 6 item 5) | Entered plan mode to scope the higher-risk loader/timer/teardown surface before touching it; plan approved, then implemented. Added `src/view/managers/ViewSceneFileManager.ts` owning `activeLoader`/`nextLoader`/`deferredValidationLoader`/`deferredValidationTimer`/`deferredValidationFilePath`/`queuedLoadSceneFilesRequest`/`pendingDeferredValidationFileIDs` and the 5 methods that operate on them (`cancelDeferredSceneFileValidation`, `addDeferredValidationCandidates`, `scheduleDeferredSceneFileValidation`, `scheduleSceneFileDeferredValidation`, `loadSceneFiles`), a mechanical move with `this.` replaced by `this.view.` for view reads/writes and left as same-class `this.` for the loader's own reciprocal calls. `lastSceneLoadTime` stays on `ExcalidrawView` (read externally by `excalidrawViewUtils.ts` for leaf-switch detection) but continues to be written by the manager via `view.lastSceneLoadTime = ...`. `loadSceneFiles()` and `scheduleSceneFileDeferredValidation()` stay as public delegates so their two external callers (`ExcalidrawAutomate.ts`'s scripting surface, `EventManager.ts`'s leaf-switch handler) needed no edits. The three byte-for-byte-duplicated loader-teardown blocks in `onClose()`, `onunload()`, and `clear()` collapsed to one call each to a new `terminateActiveLoaders()` method. A production build caught a direct external read of `activeLoader` at `EventManager.ts:387` that the initial plan's call-site trace had missed (it greps for method calls, not field reads); preserved with a pass-through `get activeLoader()` getter on `ExcalidrawView` rather than editing the external caller. `EmbeddedFilesLoader` (already a confirmed cycle participant) and the shared `addFiles()` helper (kept on `ExcalidrawView` since the unrelated LaTeX-equation-editing flow also calls it) are constructor-injected rather than imported directly in the new file, matching the `ViewExportManager`/`MarkdownImageController` precedent | `npm run build`, `npm run lib`, and `node --check dist/main.js` passed with the unchanged 33-warning circular-dependency baseline. A repository-wide search after the `EventManager.ts` fix confirmed no remaining external reference to any of the 7 moved fields or 3 fully-private moved methods. Targeted ESLint across `ExcalidrawView.ts`, `EventManager.ts`, and `ExcalidrawAutomate.ts` is unchanged at 229 problems/225 errors/4 warnings before and after (the moved code carried zero lint findings of its own), and the new `ViewSceneFileManager.ts` has zero ESLint findings. `ExcalidrawView.ts` decreased by 242 lines from 7,340 to 7,098; the new module is 324 documented lines; `dist/main.js` is 4,713,231 bytes, 358 bytes above the preceding checkpoint, still well below 5 MiB. Manual validation should prioritize, in order: opening a drawing with several embedded images/PDFs (stale-first pass with no flicker from the deferred validated pass), rapid file switching (`nextLoader` queuing and `clear()`'s termination path), theme toggling with images open, editing a locally-linked image's path, a sync update changing embedded files, an ExcalidrawAutomate script calling `targetView.loadSceneFiles` plus a leaf switch to trigger `EventManager`'s deferred-validation call, and view close/plugin reload/popout close with a load in flight — the deferred-validation/save-race and lifecycle-teardown paths are the highest-impact risk since none of this is exercised by the build |
| 2026-08-12 | Closed the `ViewSceneFileManager` validation checkpoint | Manual testing found no issues | User confirmed "ViewSceneFileManager testing did not uncover any nasty surprises" in the same message that declined `ViewInteractionController` for now; committed |
| 2026-08-13 | Investigated the circular-dependency count and fixed unnecessary value imports | `npx madge --circular` reports 322 elementary cycles versus Rollup's steady 33-warning summary; confirmed this is the same underlying densely-connected core (roughly `ExcalidrawView.ts`, `main.ts`, `ExcalidrawAutomate.ts`, `ExcalidrawData.ts`, `EmbeddedFileLoader.ts`, `ImageCache.ts`, `fileUtils.ts`, `constants.ts`, `types.d.ts`, and several `Dialogs/`/`utils/` files) enumerated as many overlapping paths rather than 322 independent problems. Found 19 files importing `ExcalidrawView` or `ExcalidrawPlugin` as a *value* (e.g. `import ExcalidrawView from "..."`) purely to type a constructor parameter or field, with zero actual runtime usage (verified by grep for property/method access) — converted all 19 to `import type`, plus one unrelated `svgToExcalidraw` `Point` type import, to remove genuinely unnecessary runtime coupling | `npm run build` and a `git stash`/`pop` ESLint diff (514/514, unchanged) passed. Both the madge count (322) and the Rollup circular-dependency warning count ("and 30 more", 33 total) were **unchanged** by this fix: madge does not distinguish `import type` from value imports when building its graph, and the Rollup-reported cycles turned out to route through other, genuinely-necessary value imports in the same core cluster, not through the 19 edges fixed here. The fix is still correct and was committed (`f39db658`) as a real (if small) coupling reduction, but actually shrinking the reported cycle count would require breaking real value-level cycles inside the core cluster (e.g. `ExcalidrawData.ts` <-> `EmbeddedFileLoader.ts`), which is a larger, separate undertaking |

## Optimization checkpoints for resource lifetime

The following action log records local source tests and isolated production
builds against 11de891b. Native acceptance is tracked with the combined branch.

| Step | Change and regression evidence | Main bundle bytes | Remaining host check |
| --- | --- | ---: | --- |
| A4a | Guarded event and file manager startup after disposal. The delayed readiness tests first reproduced 11 late subscriptions, a click listener and a metadata scan. All six tests then passed, including live saves and file classification. | 4,673,975 | Reload while managers wait for readiness. |
| A4b | Captured the key listener's document at effect attachment. Enter and Escape formerly reached a retired source after adoption. Both tests now pass through 25 two-way migrations. | 4,673,965 | Exercise editing in each destination with the original window still open. |
| A5a | The drawer waiter transfers ownership to the file observer. Disable, destroy and repeat enable used to leave live observers. All five tests pass with one tag per drawing. | 4,673,954 | Toggle file tags before and after the mobile drawer opens. |
| A5b | The capability check releases its URL on failure, and the worker releases its URL on failed construction or termination. Four URL tests initially failed. All five now pass, including exact compressed chunks and reversed replies. | 4,674,079 | Reload after a compressed save and reopen the saved drawing on desktop and mobile. |
| B3 | Each reusable picker cancels pending release on restart, repeated close or destruction. The command callback can reopen its picker. Seven controls passed and eleven cases failed initially. All 18 passed afterward, plus all 96 SVG checks on both sides. | 4,674,528 | Reopen with Enter and click in the main window and a popout. |
| A4 follow-up | A queued settings notification reached a retired plugin during the native baseline reload. The host callback now checks the unload marker on entry and after awaiting the settings manager. Both timing cases failed before the change. All 43 callback, settings manager and writer checks now pass. | 4,674,581 | Notify the retired instance after replacement and verify the replacement settings bytes remain intact. |
| A4 font permissions | The detached Settings window now releases its permission listener on pagehide. Refresh, disconnect and unload release a live listener, and delayed discovery skips a closed window. Five new controls failed initially. All 18 font tests now pass, including live revocation and reconnection. | 4,674,645 | Close detached Settings after discovery, export in both drawing windows and disconnect using the original host permissions. |

## Executive recommendation

Do not convert `ExcalidrawView` wholesale into a React component.

`ExcalidrawView` must remain an Obsidian `TextFileView` because Obsidian owns
its file/view lifecycle, leaf identity, serialization hooks, window migration,
and teardown. React is a child runtime mounted inside that host. The viable
target is therefore a hybrid:

1. Keep `ExcalidrawView` as a thin Obsidian adapter and stable compatibility
   facade.
2. Move cohesive, non-rendering behavior into view-scoped controllers under
   `src/view/managers/`.
3. Move the current `excalidrawRootElement()` function component and its render
   wiring into a package-aware component module.
4. Use React state only for state that determines rendered UI.
5. Move save/reload/unload coordination toward explicit non-React
   coordinators. Do not replace these flags with React state.

Two compatibility requirements apply to every phase:

- The ExcalidrawAutomate API, hook behavior, defaults, signatures, and its
  access to `ExcalidrawView` must remain intact for scripts and companion
  plugins.
- Extracted modules, exported functions, public methods, compatibility shims,
  and non-obvious lifecycle code must receive high-signal TSDoc. TSDoc is the
  TypeScript equivalent intended by “JavaDoc-like documentation” in this plan.

For `main.ts`, keep the lifecycle ordering visible in the plugin class while
moving implementation details into focused managers. A short explicit startup
sequence is safer here than a generic dependency-injection or plugin framework.

## Current-state assessment

### Size and dependency surface

At the time of this assessment:

| File | Lines | Primary responsibilities currently mixed together |
| --- | ---: | --- |
| `src/core/main.ts` | 2,102 | Entry point, settings migration and persistence, startup choreography, teardown, fonts, styles, post processors, script startup, compatibility facades |
| `src/view/ExcalidrawView.ts` | 9,080 | Obsidian view lifecycle, persistence, sync, scene loading, exports, link handling, input handling, embeddables, menus, React root, Excalidraw callbacks |
| `src/core/managers/PackageManager.ts` | 235 | Per-window React, ReactDOM, and Excalidraw runtime creation and cleanup |
| `rollup.config.mjs` | 294 | Single-bundle construction, runtime injection, compression, CSS, locales, and build-time compatibility workarounds |

A repository search finds approximately 62 source modules importing the
concrete plugin class and 46 importing `ExcalidrawView`. These counts do not
include unknown user scripts or companion plugins. Both classes are therefore
compatibility surfaces even where TypeScript marks a member as an internal
implementation detail.

The production `dist/main.js` built during this assessment is 5,106,385 bytes.
That is only 136,495 bytes, or 2.60%, below a 5 MiB limit. Bundle size
must be checked after every refactor. Source-file splitting will improve source
architecture but will not create runtime chunks because Rollup uses
`inlineDynamicImports: true` and deliberately emits one CommonJS `main.js`.

### Bundle-size reduction audit for the 2.27.0 checkpoint

After the view extractions, a fresh production bundle is 5,103,913 bytes. The
5 MiB ceiling is 5,242,880 bytes, leaving 138,967 bytes (about 136 KiB or
2.65%) of headroom. The large injected sections explain why ordinary source
cleanup has limited impact:

The first implemented reduction, switching to inflate-only Pako, reduced the
bundle exactly 25,380 bytes to 5,078,533 bytes. Current headroom is 164,347
bytes (about 160 KiB or 3.13%). Replacing the bundled YAML runtime then reduced
the bundle another 104,707 bytes to 4,973,826 bytes. Current headroom is
269,054 bytes (about 263 KiB or 5.13%). Compressing the React package source
then reduced the bundle another 78,540 bytes to 4,895,286 bytes. Replacing
`opentype.js` with the focused SFNT reader reduced it another 186,132 bytes to
4,709,154 bytes. Current headroom is 533,726 bytes (about 521 KiB or 10.18%).

| Injected section | Approximate production characters | Share of `main.js` |
| --- | ---: | ---: |
| Deflated/base64 Excalidraw runtime | 2,786,756 | 54.6% |
| Minified Rollup application bundle | 1,941,603 | 38.1% |
| Four compressed non-English locales | 188,668 | 3.7% |
| Uncompressed per-window React/ReactDOM payload | 138,628 | 2.7% |
| Inflate-only Pako runtime | 21,479 | 0.4% |

The recent structural extractions increased the application section slightly,
but they did not duplicate React or Excalidraw. The best first savings are
therefore packaging and dependency substitutions rather than reversing the
new module boundaries.

Recommended order:

1. Completed: replaced `pako.min.js` with `pako_inflate.min.js`. Repository-wide
   search found only `pako.inflate()` at runtime, and the smaller distribution
   decodes the same zlib payloads. The source files are 46,859 and 21,479 bytes
   respectively; the production bundle decreased exactly 25,380 bytes.
2. Implemented; awaiting manual validation: replaced the `yaml` package used
   only by `mergeMarkdownFiles()` with Obsidian's external `parseYaml()` and
   `stringifyYaml()` functions. The production bundle decreased 104,707 bytes.
   Parsing remains equivalent; Obsidian's frontmatter serializer can format
   nulls and long lines differently while preserving their parsed values.
3. Implemented; awaiting manual validation: deflated the
   React/ReactDOM/JSX-shim source at build time. Unlike the prior failed
   attempt, the emitted bootstrap initializes Pako and the inflater before
   decompressing or evaluating React. The production bundle decreased 78,540
   bytes, and the decompressed package source remains available for popouts.
   This still requires real Obsidian startup testing because that is where the
   earlier approach failed.
4. Remove or archive release-note entries that cannot be rendered. The dialog
   always slices the assembled notes to ten entries; `Messages.ts` currently
   has 23 top-level entries, so `2.24.1` and the 12 older entries are
   unreachable even when the user manually requests all notes. Those entries
   occupy about 18 KB of source string data. Preserve their history outside
   the runtime import graph.
5. Implemented; awaiting manual validation: replaced `opentype.js` with a
   focused SFNT reader for the three metrics actually consumed by Excalidraw.
   English family-name parsing was removed because it had no consumer. The
   reader matched all 21 available TTF/OTF fixtures exactly and retains the
   existing fallback for invalid files and all WOFF/WOFF2 fonts. The production
   bundle decreased 186,132 bytes.

Secondary static-payload candidates, after the above checkpoints:

- `CJKLoader.ts` contains about 122 KB of generated font filenames and Unicode
  ranges. Build-time serialization plus the already available inflater can
  compact this substantially without moving the data to Excalidraw Extras.
- `SuggesterInfo.ts` contains about 80 KB of static ExcalidrawAutomate help
  metadata. Lazy inflation could reduce its stored representation, but its
  synchronous public help and suggester paths must retain the same object
  shape and timing.
- The startup-script template is stored as 18,912 base64 characters; deflating
  the decoded template produces about 5,096 base64 characters. This is a
  modest, localized later win.
- The empty-drawing placeholder is about 23 KB of static scene data and the
  embedded Excalidraw Mastery settings logo is about 20 KB. Compacting them or
  changing the image format is possible, but both are user-visible and should
  follow the non-visual reductions.
- `chroma-js` is used only for applying SVG color alpha while ColorMaster is
  already bundled. Consolidation may remove another dependency, but named
  colors and exact output syntax must be compared before assuming the two
  implementations are interchangeable.

Do not prioritize the following:

- Moving translations to Excalidraw Extras. The four compressed locales total
  about 189 KB, but the safer first two packaging changes alone should recover
  roughly 103 KB, and the dependency substitutions offer more headroom.
- Removing `polybooljs`, `lz-string`, or compatibility facades solely because
  they appear large. They participate in the public ExcalidrawAutomate or
  persisted-scene surface.
- Replacing Popper or CodeMirror CSS parsing without a dedicated behavioral
  project. Their collision handling and editor behavior carry more risk than
  their likely saving justifies.
- Changing the embedded Excalidraw runtime or its base64 codec as an early
  step. It dominates bundle size, but it is also the most startup-sensitive
  and popout-sensitive payload.

Every bundle reduction must record both gross source expectation and actual
`dist/main.js` delta. Packaging changes require startup tests in the main
window and a popout on desktop, plus a mobile cold start. Font, YAML, SVG, and
static-data changes require the feature-specific tests described above rather
than relying on build success alone.

### `main.ts`

The plugin class is doing three different jobs:

- It is the required Rollup and Obsidian entry point.
- It is the ordered composition root for plugin-wide services.
- It is a widely used facade over settings, file, event, observer, command,
  stencil, package, and view operations.

The first roughly 580 lines also contain pure or mostly pure settings
compatibility logic, especially the legacy AI-setting migration. That
compatibility has reached its retirement point and can be removed as the first
substantial reduction of the entry module.

Several existing managers already own meaningful behavior, but `main.ts`
retains delegate methods such as `openDrawing()`, `isExcalidrawFile()`,
`modifyEventHandler()`, `getPackage()`, and observer operations. Those delegates
should remain during early refactors. Removing them would turn a structural
change into a repository-wide and potentially external API change.

The ordering inside `onload()` and `onloadOnLayoutReady()` is behavioral:

- The Markdown post processor must be registered during `onload()`.
- `PluginFileManager` must exist early enough for Markdown processing.
- Settings and Excalidraw Automate are needed before layout-ready work.
- Per-window packages, observers, monkey patches, styles, scripts, fonts, and
  image cache have a deliberate sequence.
- Loading views are switched only after the required runtime is ready.
- Some work is intentionally deferred until after real Excalidraw views exist.

The refactor must preserve this sequence, including which calls are awaited,
which are launched without awaiting, and the current error isolation around
individual startup steps.

### Persisted settings and legacy AI compatibility

There is currently no generic supported-key normalization, and this refactor
will not add one. Obsidian stores the plugin's persisted settings in
`data.json`; `loadSettings()` merges all loaded top-level properties into
`plugin.settings`, and `saveSettings()` can write those properties back.

Before Phase 1, `ExcalidrawSettings` and `DEFAULT_SETTINGS` contained the same 204
top-level keys. This is useful, but an interface is erased by TypeScript and
cannot be inspected at runtime. `DEFAULT_SETTINGS` or a generated/explicit key
set must be the runtime representation of the specification.
After the targeted legacy AI removal, both contain the same 183 keys. No
runtime supported-key filter was introduced.

The legacy AI compatibility path is spread across more than the migration
function:

- migration and stripping helpers in `main.ts`;
- legacy properties in `ExcalidrawSettings` and `DEFAULT_SETTINGS`;
- fallback reads in `AIUtils.ts`;
- a one-off GPT reset during startup.

The existing `LEGACY_AI_SETTING_KEYS` list also mixes genuinely obsolete keys
with `aiDefaultMultimodalModel`, which is still used by the current settings UI
and AI model selection. The list must not simply be deleted wholesale. The
first implementation must define the current supported AI schema, preserve
current profile/model/default fields, and remove only the retired compatibility
surface.

Removing `stripLegacyAISettings()` is safe only after legacy members are also
removed from `DEFAULT_SETTINGS`. Otherwise
`Object.assign({}, DEFAULT_SETTINGS, loaded)` reintroduces every legacy default
into memory and an unfiltered `saveSettings()` persists them again.

The chosen 2.27.0 policy is deliberately non-destructive: remove confirmed
legacy AI members from the current TypeScript settings contract, defaults,
migration, and runtime fallback logic, but do not delete arbitrary persisted
keys. A stale legacy key already present in `data.json` may continue to
round-trip as an inert unknown property. This is preferable to risking deletion
of settings introduced by a newer plugin version or stored by another device.

### `ExcalidrawView`

The view class currently combines several distinct state domains:

| State domain | Examples | Appropriate owner |
| --- | --- | --- |
| Obsidian lifecycle | loaded, unloading, popout unload, window migration, leaf close | `ExcalidrawView` plus a lifecycle helper |
| Persistence and synchronization | dirty path, saving, autosaving, force-saving, prevent reload, just loaded | Plain TypeScript coordinator, not React |
| Excalidraw runtime | imperative API, scene, files, Excalidraw `AppState` | Excalidraw itself plus view adapters |
| Rendered plugin UI | tools panel visibility, theme, fullscreen indicator, preview mode | React component state or a small UI store |
| Transient interaction throttles | hover sleep, wheel timeout, text-edit resize guard, imported-image timer | Focused controller or lifecycle-owned timers |

The current `ViewSemaphores` object mixes all five domains. Its name obscures
the fact that some values are lifecycle state, some are mutex-like guards, some
are one-shot event suppression, and some are timer state.

This does not mean the flags can be removed mechanically. They coordinate
events from independent owners: Obsidian file events, React/Excalidraw
callbacks, autosave timers, sync, view unload, leaf detach monkey patches,
embeddable editors, mobile keyboards, and popout teardown. The current file has
46 `window.setTimeout()` calls, 22 `window.clearTimeout()` calls, two
`ResizeObserver` constructions, and both native and debugging mutation
observer paths. Changes to timing, scheduling, or cleanup are behavioral
changes even when the resulting code looks simpler.

The view's public identity must also remain stable. `ExcalidrawAutomate` uses
`instanceof ExcalidrawView`, stores it as `targetView`, and exposes it through
hooks. Dialogs, managers, utilities, components, scripts, and companion-plugin
behavior access many view members directly.

### Duplicate and triplicate logic

An initial exact-name scan confirmed several consolidation candidates:

- `utils.ts` and `sceneDataUtils.ts` both contain helpers including
  `wrapTextAtCharLength`, `getBinaryFileFromDataURL`, `getLinkParts`,
  `arrayToMap`, and `updateFrontmatterInString`.
- `utils.ts` and `embeddedAssetUtils.ts` both contain helpers including
  `getFontDataURL`, `svgToBase64`, export-setting helpers, and `cropCanvas`.
- `excalidrawAutomateUtils.ts` and `excalidrawViewHelpers.ts` both contain
  `cloneElement` and `getBoundTextElementId`.

Some pairs are textually identical; others have already diverged in types,
null handling, safe-frontmatter access, or naming. This is evidence for an
audit, not permission for bulk deletion. Overload declarations, intentionally
isolated build subprojects, domain-specific variants, and compatibility
re-exports must not be misclassified as accidental duplication.

### React and popout windows

The root renderer now lives in `src/view/components/ExcalidrawRoot.ts` and is
mounted by `ExcalidrawView` with `createRoot()`. It remains written with
`React.createElement()` rather than TSX.

The unusual runtime binding is essential:

- Rollup normally bundles one private React/ReactDOM runtime. The separately
  built compressed Excalidraw artifact externalizes React and is evaluated
  once against exactly that runtime.
- `PackageManager` owns one shared `Packages` instance and typed host-adapter
  registrations. View leases retain the actual acquisition window only for
  lifecycle/persistence decisions and the temporary popout `ExcalidrawLib`
  compatibility alias.
- Every root passes its view's stable `ownerDocument` into Excalidraw. The
  shared runtime may therefore host concurrent, independent Apps in several
  documents without a mutable current-window singleton.
- Window migration destroys the source React root synchronously before its
  window can be torn down, then creates a destination-document root while
  transferring drawing-owned state.

Module-level React imports are now the intended binding because there is one
private bundled runtime. Do not assign React/ReactDOM to `window`, evaluate a
second copy for popouts, or confuse the shared JavaScript runtime with shared
DOM ownership. JSX remains possible only as a separate mechanical checkpoint.

## Command optimization checkpoints

| Step | Progress | Evidence |
| --- | --- | --- |
| Asset pool preflight | Complete | 13 focused tests passed on the control and after switching CJK tests to the runtime pool. |
| A1a | Source checks passed | Five reference commands share a callback factory. The clipped-area guard remains separate. |
| A1b | Source checks passed | Crop now reads the selection once. Refresh and legacy eligibility stop at the first qualifying entry. |
| A2 | Source checks passed | Both Markdown commands resolve the same first link. Replacements, drawing and Canvas handling remain independent. |

### Action log

- 2026-12-27 — Preserved CJK selection and font bytes. The real pool limits concurrent loads, orders results, handles void, startup errors and partial rejection, and removes listeners immediately on rejection and after a timer on success. Production build unchanged at 4,673,898 bytes, 19 cycles and five bundle checks passing. Test-only change.
- 2026-12-27 — Static IDs, names, prefixes, availability and main-to-popout targeting passed on the control and after extraction. Focused Node 23/23, bundle 5/5, production 4,673,161 bytes (737 fewer). Native follow-up checks the actual reference preview and cancellation in each window.
- 2026-12-27 — Two new work bounds failed before the change. On 10,000 entries both first-match checks visited 1 instead of 10,000, with 10,000 for last or absent. Two paired probes of 100 crop checks using the real selection method gave warm medians of 112 and 104 ms before, 55 and 53 ms after (one warm-up, seven runs per probe). These are synthetic inputs. Node 23/23, bundle 5/5, production 4,673,162 bytes (+1 for this step, 736 fewer overall). Verify selected versus shared images and PDF pages in both windows.
- 2026-12-27 — Compared exact Markdown and wiki-link edits, aliases, PDF references, URL checks, size, cancellation and errors. Node 23/23, related conversion and creation 10/10, bundle 5/5, production 4,673,070 bytes (92 fewer, 828 fewer overall). Separate before/after probes reproduced three unchanged issues. Repeated identical embeds can truncate text, URL-only annotation reads a missing file’s extension, and failed crop loading skips explicit EA destruction. Check generated drawings and source notes in both windows.

## Architectural target

The intended dependency direction is:

```text
Obsidian
  |
  v
ExcalidrawPlugin (entry point and stable facade)
  |
  +--> explicitly ordered plugin managers/services
  |
  +--> PackageManager -- one shared Packages instance and host registrations
                         + per-window compatibility-alias leases
                         |
                         v
ExcalidrawView (Obsidian TextFileView and stable facade)
  |
  +--> view-scoped controllers
  |
  +--> shared-runtime React root with stable ownerDocument
           |
           v
      document-owned Excalidraw App and plugin React UI
```

The target is not a strict line-count goal. It is successful when ownership is
clear, lifecycle edges are explicit, and behavior can be changed in one
subsystem without reading 9,000 lines first.

Suggested eventual source boundaries are:

```text
src/core/
  main.ts                         Obsidian entry, ordered lifecycle, facades
  managers/
    PluginSettingsManager.ts      Load/save/encryption/default assembly
    FontManager.ts                Per-document fonts and package registration
    ViewportStyleManager.ts       Phone/tablet safe-area behavior

src/view/
  ExcalidrawView.ts               Obsidian host, public facade, composition
  components/
    ExcalidrawRoot.tsx            Package-aware render tree, eventually TSX
  managers/
    ViewExcalidrawExtensionRenderer.ts
    ViewExportManager.ts
    ViewLinkNavigationManager.ts
    ViewSceneFileManager.ts
    ViewPersistenceCoordinator.ts
    ViewInteractionController.ts
    ViewLifecycleResources.ts
```

These names are provisional. Create a module only when a specific extraction
is being implemented; do not scaffold empty abstractions in advance.

## Refactoring rules

Every step in this plan should follow these constraints:

1. One responsibility per change. Do not combine extraction, renaming, type
   tightening, timer changes, and behavior changes.
2. Keep old public methods as forwarding facades until all internal and known
   external consumers have a migration path.
3. Preserve command IDs, settings keys, frontmatter, scene serialization,
   hooks, class identity, import paths, and method signatures.
4. Preserve startup and teardown order exactly unless a separate change is
   specifically testing an order change.
5. Preserve `await`, fire-and-forget, timeout, debounce, and retry semantics
   during code moves.
6. Preserve the choice of `window`, `ownerWindow`, `mainDocument`, and
   `ownerDocument`. Do not normalize them during extraction.
7. Do not add a state-management library. It would add bundle weight and a
   second abstraction before the state domains are separated.
8. Do not upgrade React, Excalidraw, Rollup, TypeScript, or Obsidian typings in
   the same change as a structural refactor.
9. Do not change the custom Excalidraw fork as part of this source-structure
   effort unless a later, isolated requirement proves it necessary.
10. Run `npm run build` immediately after every code change. Use targeted lint
    on touched files and run `npm run code` for visibility when appropriate.
11. Preserve the complete ExcalidrawAutomate public surface. An internal move
    must retain forwarding members on `ExcalidrawView` or the plugin wherever
    scripts or plugins may rely on them.
12. Add TSDoc to every new exported class/function and public method. Add
    module-level documentation and `@remarks` for ordering constraints,
    ownership, timers, observers, undocumented Obsidian behavior, popout
    runtime binding, and compatibility decisions. Avoid comments that merely
    restate the code.
13. Search for exact and semantic duplicates before adding a helper. When
    consolidating existing duplicates, map every import and caller, select one
    canonical owner, preserve aliases where compatibility requires them, and
    validate behavior before deleting the alternatives.
14. At the end of every refactor step, provide a risk-ranked test
    recommendation. Identify the behavior most likely to break, give concrete
    checks in priority order, state whether desktop, mobile, tablet, or popout
    coverage is warranted, and call out any high-risk path that was not tested.

## Implementation sequence

Each numbered sub-step should normally be its own commit or pull request.

### Phase 0: establish a behavioral baseline

Before moving runtime code:

1. Record production `main.js` byte size and the startup breakdown emitted by
   the existing startup instrumentation.
2. Create a repeatable manual smoke-test vault or checklist covering the
   validation matrix later in this document.
3. Record which tests are possible on desktop, mobile, and popout windows in
   the current development environment.
4. Capture known warnings from `npm run build` so a later change can be judged
   on whether it introduced a new warning.
5. For synchronization work, capture debug traces for open, edit, autosave,
   external modify, reload, leaf close, last-popout-leaf close, and plugin
   unload. This becomes the characterization oracle for later coordinator work.

No production behavior should change in this phase.

### Phase 1: retire legacy AI settings and fallbacks

This is the recommended first implementation change.

1. Define and document the current supported AI settings. Keep the profile and
   model maps, current default model IDs—including
   `aiDefaultMultimodalModel`—and current token limits.
2. Remove `migrateLegacyAISettings()`, its URL/provider/capability helpers, and
   legacy-only types/constants from `main.ts`.
3. Remove retired AI properties from `ExcalidrawSettings` and
   `DEFAULT_SETTINGS`, and remove fallback reads from `AIUtils.ts`. Search the
   full repository before deciding that a field is legacy.
4. Preserve current fields even if they appear in the old legacy-key list.
   `aiDefaultMultimodalModel` is a confirmed example.
5. Remove `stripLegacyAISettings()` and `LEGACY_AI_SETTING_KEYS` only after the
   legacy defaults and runtime fallbacks are gone.
6. Retire the GPT-specific one-off startup reset if its only purpose is the old
   AI schema. Treat the unrelated compression reset separately.
7. Do not introduce generic supported-key filtering, a settings schema
   version, or unknown-key deletion. Preserve unrelated persisted properties.
8. Add fixtures covering a current profile/model configuration, encrypted
   current API keys, arbitrary script settings, and raw legacy AI fields.
   Confirm that legacy fields no longer influence resolved AI configuration
   and that unrelated properties remain untouched.
9. Verify that loading and saving current settings remains behaviorally
   identical and that current AI defaults are still persisted.
10. Add a concise 2.27.0 entry to `src/shared/Dialogs/Messages.ts` if the
    settings cleanup is observable to users. Do not add new UI copy merely to
    announce an internal refactor.

This is a deliberate retirement, not a compatibility migration: users who use
ExcalidrawAI have already migrated, and obsolete AI-only values may be dropped.
The implementation must nevertheless preserve every field in the current AI
schema.

Implementation completed on 2026-08-08. The retired keys were removed from
the TypeScript contract and defaults, and they no longer participate in AI
configuration resolution. Existing unknown properties in `data.json` are not
deleted; this intentionally preserves the no-sanitizer decision.

### Phase 2: introduce a settings implementation service

After Phase 1 is stable:

1. Create `PluginSettingsManager` to own load, default assembly, remaining
   migrations, encryption/decryption, save, and external-settings reload.
2. Keep `plugin.settings` as the canonical externally visible settings object.
3. Keep `ExcalidrawPlugin.loadSettings()`, `saveSettings()`, and
   `onExternalSettingsChange()` as delegates with their current signatures.
4. Keep the one-off startup update and settings-tab readiness in the explicit
   startup flow until their timing is separately characterized.

Do not change persisted data format in this phase.

### Phase 3: audit and consolidate duplicate logic

Perform the audit in small families rather than a repository-wide rewrite:

1. Generate an inventory of duplicate exported names and textual clone
   candidates across `.ts` and `.tsx` files.
2. For each candidate, compare implementation, types, null/falsy behavior,
   side effects, environment assumptions, and every import/call site.
3. Classify it as exact duplicate, intentional variant, overload/re-export, or
   uncertain. Record the classification in the action log.
4. Choose the canonical module using the repository placement rules. Scene
   data helpers belong in a scene-focused module; embedded asset helpers belong
   in an asset-focused module; lifecycle state does not belong in `utils`.
5. Consolidate one helper family per change. Redirect imports first, retain a
   forwarding export when an import path may be public, then delete the old
   implementation only after validation.
6. Add focused characterization tests for helpers whose copies have diverged.
7. Check bundle byte impact: consolidation should normally be neutral or
   smaller, but Rollup tree shaking and circular imports can produce surprising
   results.
8. Repeat the audit after the major file extractions so refactoring does not
   create new near-duplicates.

The initial candidates listed in the assessment are the starting queue, not a
pre-approved deletion list.

### Phase 4: extract plugin-owned window assets

Do this in separate changes:

1. Extract font discovery, CJK loading, per-document style installation,
   per-window Excalidraw font registration, and cleanup into `FontManager`.
2. Preserve plugin delegates used by settings and popout-view initialization:
   `initializeFonts()`, `loadFontFromFile()`, and related accessors.
3. Extract phone/tablet footer safe-area style management into a small
   `ViewportStyleManager` or extend `StylesManager` if its ownership and
   teardown model match.
4. Preserve the current document enumeration and deliberate style-element
   creation path.

Font initialization crosses `PackageManager`, open documents, settings, and
popout creation, so it should not be combined with package-manager changes.

### Phase 5: slim `main.ts` while retaining explicit choreography

Candidates should be extracted one at a time:

1. Keep Markdown post-processing, install-codeblock registration, observer
   setup, and rerender behavior explicit in their current owners. A proposed
   `MarkdownIntegrationManager` was rejected because these responsibilities do
   not form a cohesive lifecycle unit.
2. Move startup-script execution behind a focused runner owned by the script
   subsystem.
3. Completed: startup timing storage/formatting now belongs to `StartupTimer`,
   with the plugin methods retained as compatibility delegates.
4. Group initialization and cleanup of managers, but keep a readable ordered
   list in `onloadOnLayoutReady()` and `onunload()`.
5. Completed: after repository-wide reference searches, removed the unused
   private `registerEventListeners()` and the never-assigned
   `fileExplorerObserver` field and unload check from `main.ts`. The active
   observer owned by `ObserverManager` remains intact.

Do not hide lifecycle ordering inside a generic service container. The desired
`main.ts` is a readable composition root, not an empty forwarding shell.

### Phase 6: extract low-risk `ExcalidrawView` subsystems

Start with cohesive operations that do not own mount/unmount ordering or save
mutual exclusion. For every extraction, retain the current method on
`ExcalidrawView` as a delegate.

Recommended order:

1. Completed: `ViewExportManager` owns export preference resolution, file
   collection, SVG, PNG, PDF, clipboard, and save-to-file operations while the
   view retains compatibility delegates and dialog lifecycle.
2. Implemented: `ViewFullscreenManager` owns fullscreen DOM class and style
   coordination while the view retains compatibility delegates. Validate the
   unchanged selectors in the main window, popouts, mobile layouts, screenshot
   capture, link-driven exit, and view teardown before closing this checkpoint.
3. Implemented: `ViewLinkNavigationManager` owns link-source resolution, hook
   invocation, prompting, modifier handling, special embedded-image branches,
   and pane navigation while the view retains compatibility delegates.
4. Implemented: `ViewExcalidrawExtensionRenderer` owns the plugin-specific
   Excalidraw render slots for TTD, diagram-to-code, the welcome screen, custom
   actions, and embeddables. The view retains its render delegates and supplies
   all elements through the shared React/Excalidraw runtime while passing the
   view's stable owner document.
5. `ViewSceneFileManager`: active/next/deferred embedded-file loaders and
   deferred validation scheduling.
6. `MarkdownImageController`: deletion queue, edit handoff, conversion, and
   local-source operations.
7. `ViewInteractionController`: hover preview and pointer/key interaction only
   after the earlier controllers establish a working host-interface pattern.

Each manager should depend on the smallest host interface practical rather
than importing the concrete view if that can be done without a large rewrite.
Avoid inventing a broad `IExcalidrawView` containing most of the current class;
that merely duplicates the monolith as an interface.

### Phase 7: extract the React root without changing rendering syntax

The mechanical extraction is implemented. The runtime architecture changed
after the original plan: React/ReactDOM and Excalidraw are now shared rather
than evaluated per window. The resulting conceptual shape is:

```ts
const runtime = view.packages;
const Root = createExcalidrawRootComponent(renderHost, runtime.react);
view.excalidrawRoot = runtime.reactDOM.createRoot(view.contentEl);
view.excalidrawRoot.render(runtime.react.createElement(Root));
```

`runtime.react` and `runtime.reactDOM` are the plugin bundle's one private
module runtime, not window globals. Each invocation must still pass the view's
stable `ownerDocument`, and migration must unmount the source root before the
first await. If this parked phase is resumed, revalidate main, existing and
restored popouts, both migration directions, and closing the last popout leaf
before changing syntax or state ownership.

### Phase 8: convert the extracted root to TSX

Only after Phase 7 is stable should syntax change:

1. Rename the renderer to `.tsx` and convert a small render fragment at a time.
2. Ensure the configured JSX transform resolves to the plugin bundle's private
   React runtime and does not introduce a second copy or a window global.
3. Use module-level React imports for types only where possible.
4. Do not combine JSX conversion with callback, prop, state, or menu changes.
5. Compare behavior and bundle size after each fragment conversion.

TSX will improve readability, but it is not itself a state-management
architecture. The package-runtime constraint matters more than the file
extension.

### Phase 9: separate UI state from operational state

Introduce React state only where it eliminates imperative UI synchronization.

1. Define a small `ViewUiSnapshot` for values actually rendered by plugin UI,
   such as dirty indicator, fullscreen, preview mode, view mode, theme, and
   selected UI mode.
2. If multiple components need the snapshot, implement a tiny plain
   TypeScript observable store owned by the view.
3. Subscribe with the shared private React instance, potentially through
   `useSyncExternalStore()` after verifying availability in every loaded
   runtime.
4. Migrate one existing imperative `ToolsPanel.setState()` pathway at a time.
5. Avoid copying Excalidraw `AppState` into another store. Read it from the API
   or consume the relevant callback value.

Do not put the following in React state:

- saving, autosaving, or force-saving;
- reload suppression;
- dirty file identity used during file switching;
- unload or popout-unload state;
- timers, observers, or loader ownership;
- data needed after the React root has started unmounting.

React updates are asynchronous and the component can disappear while Obsidian
still requires a final save. Those concerns must remain available independently
of the mounted tree.

### Phase 10: replace `ViewSemaphores` incrementally

Do not replace the entire object in one change. First classify and encapsulate
one cluster while preserving the existing storage and timing.

Suggested clusters:

| Coordinator | Initial fields/behavior |
| --- | --- |
| `ViewPersistenceCoordinator` | `saving`, `autosaving`, `forceSaving`, `dirty`, save wait behavior |
| `ViewReloadGuard` | expected-own-write matching, `embeddableIsEditingSelf`, their cleanup/grace timers |
| `ViewLoadState` | `justLoaded`, `preventAutozoom`, initial `onChange` suppression |
| `ViewLifecycleState` | `viewloaded`, `viewunload`, `popoutUnload`, `scriptsReady` |
| `ViewInteractionThrottle` | `hoverSleep`, `wheelTimeout`, `isEditingText`, imported-image guard |

For each cluster:

1. Add named query and transition methods while still using the current fields.
2. Replace direct writes in one call path at a time.
3. Add debug assertions for impossible transitions without changing production
   recovery behavior.
4. Compare characterization traces.
5. Only then move storage into the coordinator.
6. Keep compatibility accessors for known external reads or writes until their
   consumers are migrated.

Potential future improvements such as a single-flight save promise, abortable
waits, or replacing polling loops are behavioral projects. They should follow,
not accompany, the structural extraction. Existing watchdogs and sleeps must
remain until device and Obsidian behavior has been tested against a replacement.

### Phase 11: narrow dependencies and clean up compatibility facades

After the major boundaries are stable:

1. Replace concrete plugin/view imports with small type-only capability
   contracts in newly extracted modules where this materially reduces cycles.
2. Move repeated shared shapes to `src/types/`; do not create duplicate local
   aliases.
3. Use deprecation comments and forwarding accessors before removing a facade
   used by scripts or companion plugins.
4. Run `npm run madge` once its tooling is available and address new cycles
   introduced by the refactor. The command was not available in the installed
   dependencies during this assessment.
5. Perform naming cleanup only in a dedicated compatibility-aware pass.

## Validation matrix

`npm run build` is mandatory after every code modification. In addition, each
phase should select the relevant manual cases below. Every step's handoff must
turn that selection into a risk-ranked test recommendation: lead with the
highest-probability or highest-impact failure, name the required platforms and
window modes, and distinguish automated validation from untested manual risk.

### Build and static checks

- Production build completes with no new errors or warnings.
- Touched files pass targeted ESLint diagnostics.
- `npm run code` is reviewed for newly introduced findings despite the existing
  repository backlog.
- `npm run lib` is run when the public/library API is touched.
- When a change can affect ExcalidrawAutomate, compare the generated library
  declarations/API docs with the baseline and run `npm run doc` as applicable.
- `npm run madge` is run after structural import changes once available.
- `dist/main.js` stays below 5 MiB and its byte delta is recorded.
- No generated `dist/` or `lib/` file is edited manually.

### Startup and lifecycle

- Fresh plugin enable with no open drawing.
- Restored workspace with one or multiple drawings.
- Main-window view creation before and after plugin readiness.
- Existing popout, restored popout, and leaf moved between windows.
- Close normal leaf, close last popout leaf, close popout window, disable
  plugin, and reload plugin.
- Confirm package cleanup does not break another leaf in the same window.
- Confirm startup breakdown has no material regression.

### Persistence and synchronization

- Manual save and command-triggered force save.
- Desktop and mobile autosave intervals.
- Close while clean, dirty, already saving, and editing text.
- External file modification and sync-style reload.
- Same drawing open as Excalidraw and Markdown.
- Same drawing open in multiple leaves/windows.
- Embeddable or Markdown-image editor updates its owning drawing.
- Initial `onChange` does not cause a false save or sync ping-pong.
- Container-size update after load does not mark the scene incorrectly.

### Interaction and UI

- Desktop, phone, and tablet layouts.
- Mobile on-screen keyboard open/close during text editing.
- Resize, sliding panes, hover editor, canvas node, fullscreen, and popout.
- Hover preview while scrolling/zooming.
- Link click modifier combinations and view mode.
- Tools panel, selected-element actions, embeddable menu, welcome screen,
  context menu, and custom actions.
- Theme, canvas color, grid, handedness, UI mode, pinch zoom, and wheel zoom.

### Data and integrations

- Large drawing and many embedded files.
- SVG, PNG, clipboard, PDF, and `.excalidraw` export.
- Local images, Markdown images, PDFs, LaTeX, Mermaid, web embeds, and YouTube.
- Excalidraw Automate calls and all view hooks.
- Existing ExcalidrawAutomate function/property names, signatures, defaults,
  return values, hook timing, `targetView` behavior, and
  `instanceof ExcalidrawView` behavior remain unchanged.
- Script engine startup, pinned scripts, and install-codeblock flow.
- ExcaliBrain or another companion integration if available.

## EA script lifecycle and autostart execution refactor — 2.27.0

The central invariant is: **compiled JavaScript may be shared; EA ownership
and script runtime semantics are not shared.** Low-level source loading and
compilation are consolidated without merging the four existing ownership
models.

| Trigger | `utils.executionSource` | EA ownership | Lifetime and behavior |
| --- | --- | --- | --- |
| Toolbar, command, hotkey, or other ordinary invocation | `manual` | fresh view EA | repeatable without limit; may re-enter and redirect existing script-owned UI |
| Configured plugin Startup Script | `plugin-startup` | plugin-global EA | once per plugin load; external resources can be released at plugin teardown |
| `ea.registerAutostart()` attachment | `view-autostart` | fresh view-local EA | one successful automatic attachment per script path and view; manual runs bypass attachment deduplication |
| Persisted sidepanel reconstruction | `sidepanel-restore` | sidepanel host EA | restored lazily with the sidepanel; host lives with its tab |
| Explicit backing-script reload | `sidepanel-reload` | replacement sidepanel host EA | previous tab/host is destroyed before re-execution |
| `excalidraw-onload-script` | `drawing-onload` | view-local EA | drawing-specific source and established view-load timing |

`ScriptEngine` caches a promise for the compiled `AsyncFunction` of each
unchanged script file, keyed by full vault path. It checks `mtime` and size,
invalidates on modify, rename, delete, script-folder changes and ScriptEngine
teardown, and removes rejected promises so a corrected script can compile on
the next request. Concurrent requests share compilation, then execute the
result independently with their own EA and utilities. Raw drawing-onload code
remains uncached because it is embedded source rather than the contents of its
associated drawing `TFile`.

The view-open and fresh-permission paths share one automatic-attachment
coordinator. It stores its promise before awaiting execution, keeps successful
entries for that `ExcalidrawView`, and removes failed entries for retry. It is
never consulted by `manual` execution. Existing autostart permissions,
failure-state reporting, per-view element-action providers, and duplicate
provider-ID protection remain unchanged.

Every `ExcalidrawAutomate` instance now provides
`registerCleanup(cleanup: () => void): () => void`. Remaining callbacks run
synchronously in reverse registration order with error isolation when that EA
is destroyed; the returned function only unregisters its callback. EA destroy
is idempotent. The cleanup lifetime follows the owning EA: plugin-global,
view-local/drawing-local, or sidepanel-host.

No `runOnce` or scope parameter was added to `registerAutostart()`. No global
mutable EA is reused across view attachments, no script runtime/closure is
cached, and persistent-sidepanel policy remains separate from view autostart.
A managed `EAScript` abstraction is explicitly deferred: scripts such as
Mindmap Builder demonstrate a possible future need, but `onLoad`, `onInvoke`,
`onViewOpen`, `onViewClose`, `onUnload`, and their EA ownership must be designed
as one complete contract before introducing such a class.

### Multi-repository script-contract synchronization

The coordinated working trees now expose the same lifecycle contract:

- **`ea-script-template`:** its ambient `ScriptExecutionSource` union uses the
  six values above, `ExcalidrawAutomate` exposes `registerCleanup()`, and the
  README, authoring guide, agent guidance, and generated `.ai` snapshot explain
  lifecycle ownership and unrestricted manual invocation.
- **`ea-scripts`:** its ambient utilities and EA surface match the same
  contract, its guidance and generated snapshot are synchronized, and the
  Slideshow test fixture uses `view-autostart`. Slideshow behavior remains
  unchanged because its runner intentionally branches only on
  `executionSource !== "manual"`; Mindmap Builder was not modified.
- **Cross-check:** repository searches found no stale literal `"autostart"`
  execution-source value in maintained source/reference files. Continue using
  each repository's `sync-refs` command after future generated API changes, and
  do not introduce a managed script runtime without designing its complete
  ownership contract.

### Risk-based acceptance gate

1. Confirm `registerCleanup()` releases a startup-script listener/timer across
   repeated plugin disable/re-enable and releases a view-autostart resource
   when its drawing closes and reopens.
2. Restore several views with several allowed scripts, then edit both a `.md`
   and enabled `.js` script and invoke/open again. Each view must execute with
   an independent EA, unchanged source should compile once, and edits must be
   visible without restarting Obsidian.
3. Grant permission while a view is initializing; the same script must attach
   automatically only once to that view. A failing attachment must not block
   other scripts and must be retryable after correction.
4. Use Slideshow as the mixed-lifecycle canary: view autostart registers
   **Edit slideshow** without starting a presentation, repeated manual runs
   still start/advance it, and its non-persistent sidepanel follows the right
   main/popout view.
5. Use Mindmap Builder unchanged: repeated manual invocation must execute its
   discovery branch, reuse the persistent tab/host EA, redirect it to the new
   view, preserve event rebinding, and survive sidepanel/view migration.
6. Confirm persisted sidepanel reconstruction reports `sidepanel-restore`,
   explicit backing-script reload reports `sidepanel-reload`, drawing
   frontmatter receives `drawing-onload`, and ordinary invocations receive
   `manual`.

## Per-change review checklist

Before merging any refactor step, answer all of the following:

- What ownership boundary became clearer?
- Which public methods and fields were preserved as facades?
- Were all repository references searched before and after the change?
- Did any `await`, timer, retry count, observer target, event target, or cleanup
  order change?
- Did any use of `window`/`ownerWindow` or `mainDocument`/`ownerDocument`
  change?
- Which manual lifecycle cases were exercised?
- Did the production build pass, and what was the `main.js` byte delta?
- Were any new warnings or circular dependencies introduced?
- Were duplicate-name and semantic-clone searches performed before adding a
  new helper, and were intentional variants kept distinct?
- Do all new modules, exports, public methods, compatibility shims, and
  non-obvious lifecycle constraints have useful TSDoc?
- If the view or plugin facade moved, was ExcalidrawAutomate API and hook
  compatibility verified with library declarations and representative scripts?
- What is the highest-risk regression, which concrete tests are recommended in
  priority order, and which devices, platforms, or popout configurations are
  necessary for this particular change?
- Is the change independently reversible?

## Recommended first three implementation changes

1. Retire the complete legacy AI migration, fields, defaults, reset, and
   `AIUtils` fallback path without sanitizing unrelated persisted keys. This is
   the first 2.27.0 implementation target.
2. Complete the duplicate inventory, classify the confirmed utility
   candidates, and consolidate one exact, low-risk family after mapping all
   callers. Record the decision and validation in the action log.
3. Completed: extracted `ViewExportManager` while keeping all current
   `ExcalidrawView` export methods as delegates. This establishes the
   view-controller pattern away from lifecycle and synchronization.

`MarkdownImageController` and `ViewSceneFileManager` are both closed (manual
testing found no issues in either). This plan is now parked — see "Parked:
next steps if resumed" immediately below for exactly where to pick it back
up.

## Parked: next steps if resumed

As of 2026-08-13 this plan is paused in favor of `src/core/settings.ts` and
declarative-settings-readiness work (tracked separately, not in this
document). Nothing here is abandoned — the sequence below is exactly where
to resume.

**Learnings worth carrying forward:**

- The `ExcalidrawView`-typed-host + constructor-injected-dependencies pattern
  (used by every manager extracted so far) has held up across five
  extractions with zero functional regressions found in manual testing. Keep
  using it unchanged for `ViewInteractionController` if that's picked up.
- A production build has twice caught an external reference the plan's
  initial call-site trace missed (`activeLoader` read directly from
  `EventManager.ts`, found only because `tsc` failed to compile after the
  field went private) — grep-based call-site tracing during planning finds
  method calls reliably but can miss direct field reads. Always let the
  build be the final authority, not the trace.
- `git stash`/`pop` before/after ESLint diffing has been a reliable,
  cheap way to prove an extraction introduced zero new lint findings — keep
  using it for any future extraction or fix in this codebase.
- Circular-dependency counts from `npx madge --circular` and from Rollup's
  own build warning are **not directly comparable**: madge enumerates every
  elementary cycle (so one small strongly-connected core produces hundreds
  of overlapping paths), while Rollup reports something closer to the
  distinct problem count. Don't use the madge number as a target to drive
  toward zero; use Rollup's steady warning count (currently 33) as the
  tracked baseline instead.
- `import type` fixes for value-imports-that-are-really-just-types are safe
  and worth doing opportunistically (see the 2026-08-13 action-log entry),
  but they only remove *unnecessary* runtime coupling — they will not move
  the reported cycle count if a real value-level cycle still connects the
  same two files through another path. Actually reducing the core cluster's
  cycle count needs a deliberate pass at the genuine value-level cycles
  (starting candidates: `ExcalidrawData.ts` <-> `EmbeddedFileLoader.ts`,
  `constants.ts` -> `types.d.ts` -> `ExcalidrawAutomate.ts` -> `constants.ts`),
  which is real dependency-inversion work, not a quick follow-up.

**If resumed, in order:**

1. Re-validate the Phase 7 React-root extraction
   (`src/view/components/ExcalidrawRoot.ts`) manually — it was implemented
   and the checkpoint text was written, but no explicit user confirmation of
   manual testing was ever logged for it the way `MarkdownImageController`
   and `ViewSceneFileManager` were. Prioritize a popout window first (cross-
   window React mismatch is the highest-impact risk), then tools-panel
   positioning/resize, the embeddable and selected-element context menus,
   the welcome screen, custom menu actions, web/Obsidian embeddables, and
   text-to-diagram/diagram-to-code in the main window; repeat basic
   rendering and embeddables on mobile.
2. Decide on `ViewInteractionController` (hover preview + pointer/key
   handling). The user explicitly declined it for now ("I am not sure I
   want to implement `ViewInteractionController` at this time") rather than
   ruling it out permanently — it remains the last unclaimed Phase 6
   controller candidate, deliberately sequenced last for its hover-editor
   interop and mobile-keyboard timing risk.
3. Phase 8 (converting the extracted React root to TSX) should follow only
   after the React-root checkpoint above is explicitly confirmed closed, and
   must not be combined with any state or callback-wiring change.
4. After those steps, reassess coupling, bundle size, and manual-test
   coverage before committing to the next phase. This plan is deliberately a
   sequence of checkpoints rather than a promise to execute every proposed
   module unchanged.

## Active effort: declarative settings migration

Started 2026-08-13 and promoted to the active refactor on 2026-08-21. This
effort is independent of the parked `ExcalidrawView`/`main.ts` plan above.

### Issue #2935 follow-up action log

| Date | Action | Outcome | Validation |
| --- | --- | --- | --- |
| 2026-09-15 | Prevent repeat page navigation from consuming rich descriptions | The definition tree now supplies fresh clones of rich descriptions at each read, while the shared custom-row adapter clones fragments before handing them to `Setting#setName`/`setDesc`. The original fragments remain available for later navigation and Markdown export; the native declarative and legacy control paths remain intact | Focused lint and production build pass with established Rollup circular warnings. Manual gate: search for “Scripts,” select **Excalidraw Automate script folder**, select another result, then select the folder again; verify all folder descriptions and the embedding toggle description remain visible. Repeat with a different settings page, confirm formatted links still work, export settings to Markdown after navigation, and switch to the legacy layout after restart. Main-window desktop is the highest-risk environment; a popout settings window and one mobile settings-page return need separate smoke checks if available. |
| 2026-09-15 | Closed the repeat-navigation description checkpoint | The maintainer confirmed the reported search navigation no longer removes descriptions; commit `f5503b95` was pushed and issue #2935 was closed | Runtime reproduction passed in the maintainer's Obsidian installation. |
| 2026-09-15 | Corrected incoherent path warnings (#2934) | The drawing-folder specification explicitly permits empty vault-root selection. Template validation now checks the same folder, file, and metadata-cache linkpath cases as `getListOfTemplateFiles()`, and its completion includes folders as well as `.md`/`.excalidraw` files. No locale text or release note changed | Focused lint and production build pass with established Rollup circular warnings. Manual gate: clear **Excalidraw folder** and confirm no warning; select an existing template folder, a full-path template file, and an extensionless `.md` template link and confirm no warning for each. Enter missing paths and confirm the warning remains, then repeat one valid and one missing case in the legacy layout after restart. Main-window desktop carries the primary risk; popout and mobile need one path-input smoke check if available. |

### Objective and fixed compatibility decisions

Migrate `ExcalidrawSettingTab` to Obsidian's declarative settings API while
retaining the imperative `display()` path for compatibility:

- Keep both `package.json`'s Obsidian dependency and `manifest.json`'s
  `minAppVersion` at `1.8.7`. Do not create a misleading type/runtime gap by
  bumping only the development dependency.
- Follow Obsidian's Path B dual-support model. On Obsidian 1.13+, a non-empty
  `getSettingDefinitions()` activates declarative rendering and bypasses
  `display()`; returning an empty array retains the legacy path.
- An Obsidian 1.8.7 test installation is not available. Validate the legacy
  path on the available 1.13.x installation by temporarily returning `[]`
  from `getSettingDefinitions()`. This is a local test-only edit and must be
  reverted before committing a declarative checkpoint.
- Add a documented local type compatibility layer for only the Obsidian
  1.13.0 definition/method subset the plugin uses. Do not import runtime
  classes that are absent from 1.8.7, and do not use API additions introduced
  after 1.13.0 without an explicit compatibility decision.
- Keep one canonical source of setting definitions. The legacy renderer and
  the declarative adapter must consume the same specifications so Path B does
  not become two manually synchronized settings implementations.
- Preserve current observable behavior, setting keys, persistence, migrations,
  side-effect ordering, localization, and mobile support.

### Current implementation baseline

The preparatory work already completed is substantial:

- `ExcalidrawSettings`, `DEFAULT_SETTINGS`, and AI configuration constants are
  in `src/core/settingsDefaults.ts`.
- `display()` is split into 14 section methods.
- 125 fixed rows use the local `buildSetting()` interpreter.
- The local model covers toggle, text, dropdown, numeric-dropdown, and slider
  controls, including existing before/after/afterUpdate hooks, inverted
  booleans, sanitization, scaling, vault-path support, component capture, and
  drawing-reload flags.
- 29 direct `new Setting()` sites remain outside `buildSetting()` (some create
  a dynamic number of rows), plus custom components and three nested legacy
  slider calls.
- `getSettingDefinitions()` still returns an empty array, so no released path
  is declarative yet.

The local definition dialect is intentionally not returned directly to
Obsidian. Official controls have different option shapes and do not understand
the plugin's hook, scaling, sanitization, capture, or numeric-dropdown fields.

### Non-negotiable persistence boundary

Obsidian's default declarative control path writes `this.plugin.settings` and
calls `saveData()` automatically. That default must not be used here because it
would bypass:

- `normalizeSettingsBeforeSave()`;
- the serialized `settingsPersistenceChain`;
- pending pen, dynamic-style, drawing-reload, and embed-update actions;
- `PluginSettingsManager.saveSettings()` and API-key obfuscation.

`ExcalidrawSettingTab` must override `getControlValue()` and
`setControlValue()`. A typed binding registry will read/write flat, nested, and
derived values; preserve negate/parse/scale/sanitize behavior; run the existing
hooks in their current order; and route persistence through
`applySettingsUpdate()`/`plugin.saveSettings()`. The bridge must also expose an
awaitable completion to the declarative host without silently reordering the
current before/after/afterUpdate semantics.

### Dependency and component strategy

Do not turn every cross-linked setting into one opaque custom row. Prefer a
component or factory that returns a declarative group containing separately
indexed child definitions. Use a single imperative `render` item only where
the children genuinely cannot be described independently.

- Use `visible` for AI content, the embed-comment row, and the fixed grid-color
  row. Declarative controls refresh these predicates automatically; imperative
  callbacks call `refreshDomState()`.
- Use `disabled` for the library path/file rows, TODO/done prefix inputs, and
  the Taskbone API-key input.
- Use `update()` only when the definition structure or options change, such as
  the library migration action, autoexport-dependent embed-type options,
  provider/model collections, or dynamic script settings.
- Replace declarative-path calls to `display()` with a compatibility refresh
  helper: `update()` for declarative definitions and `display()` for the legacy
  test/fallback path.
- Put `aliases` on searchable child definitions. Groups and pages do not carry
  aliases themselves. An opaque rendered component must list all relevant
  search terms on its containing definition.
- Keep multi-control or behavior-heavy rows imperative where needed, including
  grid direction, startup script, custom vault-path creation/validation,
  password behavior, and numeric inputs whose blank/invalid semantics do not
  exactly match Obsidian's native number control.
- Declarative `render` callbacks own teardown. Hotkey editors must unload and
  font pickers must destroy themselves when a row/page is rebuilt, navigated
  away from, or closed; tab-level `hide()` must tolerate either rendering path.

### Top help, navigation, and promotional surface

The migration must not silently remove or degrade the non-setting features at
the top of the current tab:

- the local settings search and settings-to-Markdown clipboard export;
- the NotebookLM self-help database link;
- the Excalidraw Mastery expandable help/promotion;
- coffee, issue tracker, wiki, YouTube, community, social, and book links.

Native Obsidian search replaces only part of `ContentSearcher`; it does not
replace clipboard export or these help surfaces. The normal, unfiltered
Excalidraw settings view must retain them. Before declarative cutover, perform a
dedicated UX checkpoint to determine how they behave while a global setting
search is active:

1. first investigate whether declarative settings exposes a supported
   persistent/header surface during filtered results;
2. if not, compare a compact help/promotion result with carefully chosen
   aliases against showing links only in the normal tab;
3. reject a solution that repeats a large promotional block for every matched
   setting or crowds out the setting the user searched for;
4. retain clipboard export through either a declarative action backed by the
   canonical specifications or a deliberately rendered utility component.

No help, self-service, navigation, promotion, or export feature is approved for
removal as part of this refactor.

### Checkpoint tracking

| Checkpoint | Status | Scope and completion condition |
| --- | --- | --- |
| 1. Record the approved migration plan | Complete | Compatibility decisions, architecture, persistence boundary, component strategy, top content requirements, batches, validation, and commit protocol are recorded here |
| 2. Add Obsidian 1.13 compatibility types | Complete | Added the minimal documented 1.13.0 structural type shim and capability-checked runtime-method facade without changing dependencies, manifests, declarative activation, or runtime behavior |
| 3. Establish canonical specifications and dual adapters | Complete | Extracted the local definition model and legacy interpreter, added declarative conversion plus typed get/set binding and persistence routing, and kept `getSettingDefinitions()` explicitly empty until full coverage is ready |
| 4A. Convert shell, help/promotion, General, and Saving | Complete | Added the staged declarative shell, separately indexed General/Saving controls, custom library storage/migration rows, filename preview, full top help/promotion/link surface, and shared canonical specs. Four manual revisions corrected custom-row layout, mount ownership, filename initialization, duplicate keys, flat groups, recursive Markdown export, descriptions, toolbar placement, the remaining structural fork through one shared page model, duplicate legacy descriptions, and legacy separator placement. The hard-coded activation constant was replaced by `useDeclarativeSettings`, a default-enabled persisted top-level toggle shown only on Obsidian 1.13+. The setting tab snapshots that choice when it is constructed, so changing it persists immediately but intentionally takes effect only after restarting Obsidian. Older versions remain on legacy without showing the toggle. Both modes retain the same hierarchy and compact toolbar; legacy nested and sub-nested sections render a separator immediately before their description and fold. Declarative Markdown bullets use `- **Title:** (type) Description`. Final duplication/dead-code review and automated validation passed; checkpoint 4A is ready for its commit |
| 4B. Convert Display and Links/transclusions | Complete | Migrated display modes, theme/zoom, grid/laser, three-level modifier navigation, link behavior, TODO dependencies, and validated transclusion inputs through the shared declarative/legacy page model. Manual validation drove shared fixes for full-width components, initial dependent-control state, and live viewport preservation during settings reloads. Final duplication/dead-code review and automated validation passed; committed as one independently testable batch |
| 4C. Convert Embed/export, Embedding, and nonstandard features | Complete | Migrated image cache actions, embed/autoexport dependency cluster, PDF/export custom UI, Markdown embeds, and custom pens through the shared declarative/legacy page model. Manual validation drove window-scoped font previews, guarded breadcrumbs, reciprocal navigation, and generic internal cross-reference routing. Final duplication/dead-code review and automated validation passed |
| 4D. Convert Fonts, Experimental, Excalidraw Automate, and Compatibility | Complete | Migrated local/CJK fonts, miscellaneous features and Taskbone, Excalidraw Automate startup/autostart controls, conditionally visible installed-script settings, and Compatibility through the shared page model. Removed the superseded legacy renderers; final validation corrected Taskbone's initial search state, compacted the page header, converted the startup action to an icon, and enabled legacy folded-section cross-link navigation |
| 4E. Convert AI | Complete | Migrated AI enablement, session usage, verbose logging, provider/model management, and token-limit inputs. The independent controls have individual search/Markdown declarations; the provider/profile/model cluster remains one integrated component shared with legacy because its add/edit/delete/restore operations update each other's references. Manual testing confirmed the AI settings, live installed-script refresh, and revised legacy cross-links |
| 5. Finalize declarative layout and search UX | Complete with checkpoint 6 | Retained the validated hierarchy, audited all shipped locales for unique sibling paths, completed Russian page metadata, confirmed aliases for integrated components, and kept utility/promotion definitions out of filtered search results. Manual validation confirmed both ordinary and integrated search results and deep breadcrumb navigation |
| 6. Activate Path B declarative rendering | Complete with checkpoint 5 | The complete tree is returned on Obsidian 1.13+ when `useDeclarativeSettings` is enabled. The persisted default-enabled preference remains supported so users and maintainers can select the legacy single-page renderer after restart; older versions always receive the empty-array fallback. Manual validation confirmed restart switching in both directions |
| 7. Remove transitional DOM coupling | Complete | Scoped dependent-control references to one generated settings tree, removed obsolete caches/methods/types and checkpoint naming, prevented Markdown export from replacing live bindings, reviewed the full branch against `master`, and recorded exact bundle attribution. The legacy compatibility preference remains intentionally supported |

Batch boundaries may be adjusted before implementation if call-site tracing
shows a stronger dependency boundary, but a batch must remain independently
buildable, manually testable, and reversible. Do not combine unrelated cleanup
or naming changes with a migration batch.

### Mandatory checkpoint workflow

Checkpoint 1, checkpoints 2-3 and 5-7, and every individual checkpoint-4 batch
follow the same completion gate:

1. implement only the recorded scope;
2. update the progress row and append an action-log entry in this document;
3. run `npm run build` and relevant targeted diagnostics; run `npm run lib` only
   if the public/library surface is touched;
4. run the applicable manual Obsidian validation before committing;
5. list the highest-risk regressions and the best concrete test scenarios for
   user validation, including whether main-window, popout, desktop, and mobile
   need distinct coverage;
6. commit the independently validated checkpoint before starting the next one.

For implementation checkpoints, test both modes where applicable: the normal
declarative return and a temporary local `return []` legacy fallback. Revert
the test-only empty-array edit before reviewing and committing the checkpoint.

### Persistent high-risk validation matrix

- **Persistence and secrets:** change an unrelated setting while AI and
  Taskbone credentials exist, then confirm persisted values remain obfuscated;
  also test rapid consecutive edits and queued saves.
- **Early lifecycle/indexing:** `getSettingDefinitions()` runs when the tab is
  registered, before layout-ready managers such as the stencil-library manager
  and script engine exist. Definition generation must stay cheap and must not
  touch those managers; defer such work to `render` or guarded update paths.
- **Cross-setting behavior:** test AI visibility, library field enablement and
  migration prompts, TODO/done enablement, grid dynamic color, Taskbone
  enablement/initialization, embed-comment visibility, and autoexport option
  addition/removal with selected-value fallback.
- **Search and navigation:** test names and aliases, hidden-item exclusion,
  nested page navigation, maintained-locales, duplicate localized sibling page
  names, and the top help/promotion experience during normal and filtered use.
- **Custom UI cleanup:** close/navigate/update while hotkey capture, a font
  picker menu, dynamic AI UI, or a custom component is active; test plugin
  reload and settings-modal close.
- **View side effects:** change reload/embed/style settings while drawings are
  open in both the main window and a popout; cover desktop and mobile when
  layout or multi-control rows differ.
- **Legacy fallback:** temporarily return `[]` on 1.13.x and walk the same
  changed batch through imperative `display()`; this is the available proxy
  for an Obsidian 1.8.7 installation.
- **Structural completeness:** before checkpoint 6, inventory every current
  setting, custom component, action, YouTube thumbnail, help/promotion item,
  and utility so a non-empty array cannot make an unconverted feature vanish.

## Related, separate effort: no-unsafe-* lint cleanup — parked 2026-08-13

Started while looking for the next refactoring target after the settings.ts
work above. Independent of both plans on this page; not blocked by them and
doesn't block them.

**Context:** a survey across the codebase found it already disciplined about
the usual cruft — only 2 explicit `any` annotations and 0 `as any` casts in
all of `src/`, `npm run code:unused` (the project's own dead-code check)
found nothing, and only 3 TODO/FIXME markers exist. The one real remaining
backlog is 470 `@typescript-eslint/no-unsafe-*` findings (was 514 before the
fix below), concentrated in `ExcalidrawView.ts` (145), `ExcalidrawData.ts`
(64, was 108), `ExcalidrawAutomate.ts` (77), and `AIUtils.ts` (42).

**Risk policy for this effort:** the general rule for *all* `any`-replacement
work in this repo — not restated here, read it there — is `AGENTS.md`'s
"CRITICAL: Behavioral Change Detection When Replacing `any`" section. It
covers falsy/truthy checks, existence checks, and optional-chaining
fallbacks changing meaning once a real type replaces `any`, with a mandatory
pre-change verification checklist. Every fix logged below was screened
against that checklist before being applied.

**Done:** fixed `ExcalidrawData.ts`'s cluster at its root cause. Traced it to
8 `let parts;` / `let res;` declarations with no initializer and no type
annotation (`getDecompressedScene`, `getJSON`, the text-element/element-link
parsing loop, and both `quickParse`/`hasTransclusion` link-parsing loops) —
each later assigned via `someIterator.next()`. With no annotation and no
initializer, TypeScript infers these as implicit `any` forever, cascading
into every downstream `.value`/`.length`/`.index` access. The correct type,
`RegExpMatchIteratorResult = IteratorResult<RegExpMatchArray, undefined>`,
already existed in the same file (line 102) and was already used correctly
by half a dozen other methods (`REGEX_TAGS`/`REGEX_LINK`'s `getResList`,
`getTag`, `getLink`, etc.) — and was already *implied* by the exact
functions these bare variables got passed into. Applying it to the 8
un-annotated declarations was a pure type-annotation change (8 one-line
edits, nothing else touched) — TypeScript was just made aware of a type the
code was already behaving as. Reduced `ExcalidrawData.ts` from 108 to 64
findings (44 fewer, matched exactly by the whole-codebase count dropping
514 → 470). `npm run build`, `tsc --noEmit`, and `node --check dist/main.js`
all passed; the existing 33-warning circular-dependency baseline is
unchanged. Committed (`c78cfcc1`).

**Investigated and deliberately not pursued: `AIUtils.ts`'s cluster (42
findings).** This is a *qualitatively different* kind of `any`, not a
same-shape follow-up to the fix above:

- The root is Obsidian's own `RequestUrlResponse.json: any`
  (`node_modules/obsidian/obsidian.d.ts:3585`) — a genuine external
  boundary (arbitrary third-party HTTP JSON), not a local missing
  annotation. Any type added here is an *assumption* about what
  OpenAI/Anthropic/Google/xAI/OpenAI-compatible providers return, not a
  fact already provable from existing code the way `RegExpMatchIteratorResult`
  was.
  - The largest sub-cluster, `buildGenerateAIImageResult` (~35 of the 42
  findings), parses `json.data` behind an `Array.isArray(json?.data)`
  runtime guard — i.e. a runtime check is already standing in for a type.
  Adding a fixed interface wouldn't break that guard, but it creates
  exactly the risk flagged as a hard constraint for this codebase: future
  edits could be tempted to skip the guard because "the type says it's
  there."
  - `response.json.error` is directly **mutated** in one spot (line ~2065,
  `response.json.error.imageRequest = {...}`) — a plugin-specific field no
  provider ever sends. A correct interface has to account for that, which
  turns this into real interface-design work across 5 provider shapes, not
  a mechanical fix.
- Conclusion: doesn't meet the same low-risk bar. Left entirely untouched.

**Done (2026-08-14): fixed the `ExcalidrawDataScene.elements`/`appState`
intersection-collapse root cause.** Triaged the remaining 64 findings across
`ExcalidrawData.ts` (63) and the newly-extracted `EmbeddedDataRegistries.ts`
(1) into three buckets before touching anything:

1. **A real bug, not a typing artifact.** `EmbeddedDataRegistries.getFiles()`
   did `Object.values(this.host.files)` where `files` is a `Map`.
   `Object.values()` on a `Map` instance always returns `[]` (verified with
   a plain Node check — this is standard JS, not a TS quirk: a `Map`'s data
   lives in internal slots, not enumerable own properties). The only real
   caller, `ViewSceneFileManager.ts`'s stale-image retry loop ("in case one
   or more files have not loaded retry later"), has therefore likely never
   actually retried anything since it was written. Fixed with
   `Array.from(this.host.files.values())` — a genuine, intentional runtime
   behavior change (the point of the fix), not a type-only edit. Searched
   every `Map`-typed field in `src/` (`files`/`filesMaster`/`equations`/
   `equationsMaster`/`markdownImages`/`markdownImagesMaster`/`mermaids`/
   `mermaidsMaster`/`elementLinks`/`buttons`/`colorsCache`/`packageMap`/
   `pageDimensionsByPage`/`pdfDocsMap`) against every `Object.keys/values/
   entries` call site in the codebase — this was the only instance of the
   pattern; every other `files`-named argument passed to `Object.values`
   elsewhere is genuinely `BinaryFiles` (Excalidraw's own `Record` type),
   confirmed per call site, not a `Map`.
2. **One dominant root cause behind most of the rest — type-definition-only,
   no runtime behavior change.** `ExcalidrawDataScene` was declared as
   `SceneDataWithFiles & { elements: Mutable<ExcalidrawElement>[]; appState:
   ...; ... }`. `SceneDataWithFiles` (via the upstream `SceneData` type)
   *already* declares `elements` and `appState`. TypeScript doesn't let the
   second declaration override the first inside an intersection — it
   intersects both property types. Verified empirically with a throwaway
   `@ts-expect-error`-shaped probe (added and reverted): the real type of
   `this.scene.elements` was `readonly ExcalidrawElement[] & Mutable<ExcalidrawElement>[]`.
   Calling `.filter()`/similar directly on that (no `?.`, no trailing `as`)
   made TypeScript's overload resolution collapse the call to `any`,
   cascading into every downstream property access. Fixed by wrapping the
   base type in `Omit<SceneDataWithFiles, "elements" | "appState">` so the
   local, stricter declarations actually replace instead of intersect.
   Sampled `ExcalidrawView.ts`/`ExcalidrawAutomate.ts` beforehand and found
   only one non-`.filter()` touch point (`excalidrawData.scene.elements.length`),
   so the blast radius looked contained to `ExcalidrawData.ts` itself before
   attempting the fix — confirmed after the fact via a clean `npm run build`
   (zero new hard type errors anywhere in the dependency graph) plus a
   `git stash`/`pop` full-repo ESLint diff showing zero new findings in any
   file. Two genuine (and expected) knock-on compile errors surfaced in
   `ExcalidrawData.ts` itself — `updateTextElementsFromScene()` and
   `generateMDBase()` both filter `scene.elements` down to elements assumed
   (by the surrounding logic, not the type) to always be text elements, then
   read `.rawText`/`.originalText`/`.text`, which don't exist on the general
   `ExcalidrawElement` union. These were previously invisible because the
   filter result was silently `any`; fixed with the same
   `as Mutable<ExcalidrawTextElement>[]` cast idiom the file already uses in
   `updateSceneTextElements()` and `syncFiles()` for the identical situation
   — no behavior change, just making the existing runtime assumption
   type-visible. Also removed one `as Mutable<ExcalidrawElement>[]` cast in
   `loadData()` that the fix made genuinely redundant
   (`no-unnecessary-type-assertion`).
3. **Genuine external boundary — confirmed, left untouched.**
   `fileCache.frontmatter[key]` accesses (`getOnLoadScript`/`setLinkPrefix`/
   `setUrlPrefix`/`setAutoexportPreferences`/`setembeddableThemePreference`/
   `getLinkOpacity`, ~13 findings) and `JSON.parse(data)` in
   `loadLegacyData()` (1 finding). Obsidian's own published type is
   `FrontMatterCache { [key: string]: any }` — arbitrary user-authored YAML;
   same category as the `AIUtils.ts` cluster already declined above.

**Outcome:** `ExcalidrawData.ts` findings dropped from 63 to 17;
`EmbeddedDataRegistries.ts` from 1 to 0. The type-definition fix also had
beneficial ripple effects with zero negative side effects, confirmed via a
`git stash`/`pop` per-file ESLint diff: `excalidrawAutomateUtils.ts` dropped
21 → 12 and `ExcalidrawView.ts` dropped 145 → 144, both previously relying
on the same `any` leak through call sites this session didn't touch
directly. Whole-repo count: 470 → 413 (57 fewer), matching the sum of all
per-file deltas exactly — confirming zero new findings anywhere. `npm run
build`, `npm run lib`, `node --check dist/main.js`, and `git diff --check`
all passed; the 33-warning circular-dependency baseline is unchanged;
`dist/main.js` is 4,716,860 bytes (6 bytes above the structural-extraction
checkpoint, noise). Manual testing pending, prioritizing the two intentional
behavior changes: the stale-image retry loop (open a drawing with an image
still mid-sync and confirm it eventually loads without a manual reopen) and
general text-element/link/back-of-card parsing sanity (the two
`as Mutable<ExcalidrawTextElement>[]` sites).

**Correction:** an earlier note in this log mislabeled
`src/utils/excalidrawAutomateUtils.ts` (which benefited from the
`ExcalidrawDataScene` fix, 21 → 12) as `src/shared/ExcalidrawAutomate.ts`
(a different, similarly-named file that was untouched and still has ~79
findings). Accurate counts as of this correction: `ExcalidrawView.ts` 144,
`ExcalidrawAutomate.ts` 79 (unchanged), `AIUtils.ts` 46 (declined, drifted
slightly from 42), `ExcalidrawData.ts` 17, `excalidrawAutomateUtils.ts` 12.

**Done (2026-08-14, session 2): triaged `excalidrawAutomateUtils.ts`'s
remaining 12 findings, fixed one, and surfaced a much bigger separate
issue.**

1. **Fixed:** `getTextElementsMatchingQueryFromString()`'s
   `let parts;` (no annotation, assigned via `res.next()` where
   `res = text.matchAll(...)`) — the exact same un-annotated-iterator-result
   shape as the original `RegExpMatchIteratorResult` fix in `ExcalidrawData.ts`.
   Annotated it `IteratorResult<RegExpMatchArray, undefined>` inline (this
   file doesn't import the private alias of the same name from
   `ExcalidrawData.ts`). Fixed 2 of the 12 findings, confirmed zero new
   findings anywhere via a `git stash`/`pop` full-repo ESLint diff (413 → 411).
2. **Left alone, confirmed genuine boundary:** `el.customData?.text2Path?.text`
   (2 findings) — `customData?: Record<string, any>` is Excalidraw's own
   intentional extensible-metadata mechanism, documented in this repo's own
   `AGENTS.md` ("Custom Element Metadata"). Not a bug, same category as the
   `frontmatter`/`AIUtils.ts` cases already declined.
3. **Flagged, NOT fixed — a new, much bigger, separate structural issue.**
   The remaining 8 findings (`getTemplate()`'s `excalidrawData.scene.files[f.id]`
   computed assignment; `Object.values(scene.files).filter((f: BinaryFileData)
   => fileIDWhiteList.has(f.id))`; three separate `template?.appState?.theme`
   sites in `createPNG()`/`createSVG()`; one `newElement.link = link` in
   `updateElementLinksToObsidianLinks()`) all trace to the same root cause,
   confirmed empirically with the same throwaway-probe technique used for the
   `ExcalidrawDataScene` fix (added and reverted each time): `BinaryFileData["id"]`
   and `AppState["theme"]` (and by extension pieces of `ExcalidrawElement`)
   resolve to `any`/`error`, even though the standalone types they're built
   from (`FileId`, `Theme`) resolve cleanly on their own. Traced to
   `@zsviczian/excalidraw`'s own bundled `.d.ts` files
   (`element/src/types.d.ts` etc.) containing bare-specifier imports like
   `import type {...} from "@excalidraw/common"` and
   `import type {...} from "@excalidraw/common/utility-types"` — a package
   this plugin's `package.json` never depends on and that isn't in
   `package-lock.json`. This looks like an artifact of the upstream
   Excalidraw monorepo's `packages/common` workspace split leaking into the
   fork's published type declarations without the dependency being declared.
   Two things ruled this out as a quick fix, both tested and reverted:
   - Installing `@excalidraw/common@0.18.0-f0063e113` (npm's `latest` dist-tag)
     with `--no-save` did **not** fix any of the 8 findings — simple package
     presence isn't sufficient.
   - This project's `tsconfig.json` uses `"moduleResolution": "node"`
     (classic/legacy resolution), which does not consult `package.json`
     `exports` maps for **subpath** imports at all (only unscoped/bare
     imports use the top-level `types` field) — `@excalidraw/common/utility-types`
     specifically cannot resolve under this setting regardless of what's
     installed. Testing `"moduleResolution": "bundler"` (which does support
     `exports` subpaths) did fix this pattern, but broke hundreds of other,
     previously-clean type checks elsewhere in the project — global
     resolution-mode changes are not a safe or scoped fix.
   - Also discovered while testing: merely having `@excalidraw/common`
     physically present under `node_modules/@excalidraw/` (even completely
     unreferenced by `package.json`/`package-lock.json`) changed
     `src/utils/excalidrawViewUtils.ts`'s type resolution enough to produce a
     **new real compile error** (`ColorPaletteCustom` not assignable to
     `string | string[]`) that disappeared the moment the untracked package
     was removed. This means even the "just add the dependency" option needs
     careful, isolated verification before being treated as safe — it is not
     guaranteed side-effect-free.
   - This is very likely the dominant root cause behind large portions of
     the still-untriaged `ExcalidrawView.ts` (144) and `ExcalidrawAutomate.ts`
     (79) clusters too, given how much of `ExcalidrawElement`/`AppState`
     transitively depends on the same upstream types. Needs its own dedicated
     investigation (candidates: a scoped `tsconfig` `paths` remapping instead
     of a global `moduleResolution` change; fixing the dts generation in the
     sibling `zsviczian/excalidraw` fork repo per the two-repository
     workflow; or a local ambient `.d.ts` shim) rather than being bundled
     into routine lint-cleanup work.

`npm run build`, `npm run lib`, `node --check dist/main.js`, and
`git diff --check` all passed for the one applied fix; the 33-warning
circular-dependency baseline is unchanged; `dist/main.js` is 4,716,860 bytes
(unchanged from the previous checkpoint, as expected for a single local type
annotation). `excalidrawAutomateUtils.ts`: 12 → 10 findings (2 genuine
boundary, 8 flagged under the `@excalidraw/common` issue above). Manual
testing pending for the one behavior-adjacent area touched (search-by-quoted-
text element selection, `getTextElementsMatchingQueryFromString()` — though
this was a pure type-annotation change with no logic touched).

**Closed the 2026-08-14 (session 1) validation checkpoint:** user confirmed
both targeted manual tests — the stale-image retry loop and general text-
element/link/back-of-card parsing — succeeded with no issues; committed.

## Related, separate effort: `@excalidraw/common` type-resolution fix

Started 2026-08-14 (session 3), on branch `excalidraw-type-import-fix`.
Directly grew out of the `excalidrawAutomateUtils.ts` triage above, whose
"flagged, needs its own investigation" finding turned out to be the single
largest lint win of the whole `no-unsafe-*` effort by a wide margin.

**Root cause (confirmed against both this repo and upstream, no fork changes
needed):** `@zsviczian/excalidraw`'s bundled `.d.ts` files import bare-specifier
`@excalidraw/common`, `@excalidraw/common/utility-types`, `@excalidraw/element`,
`@excalidraw/math`, `@excalidraw/utils`, and self-referencing `@excalidraw/excalidraw/*`
— packages this plugin's `package.json` never lists as dependencies. Confirmed
this is not fork-specific: the same gap exists in upstream's own published
`@excalidraw/excalidraw@0.18.1` (`npm view @excalidraw/excalidraw dependencies`
lists neither `@excalidraw/common` nor `@excalidraw/element`/`math`/`utils`
either, and its own shipped `.d.ts` files contain the identical bare imports).
It's an inherent characteristic of how the Excalidraw monorepo publishes
per-package types, not a bug introduced by the fork. Every value that
transitively touched one of those unresolvable imports (`Theme`,
`BinaryFileData["id"]`, most of `AppState`, large parts of the
`ExcalidrawElement` union) silently collapsed to `any`, which is what the
`no-unsafe-*` backlog had actually been measuring all along.

**The fix, and how it evolved (read this before touching it again):**

1. First attempt: added `@excalidraw/element@0.18.0-f0063e113` (npm's
   `latest` tag) as a `devDependency` and mapped all four `@excalidraw/*`
   specifiers to it via `tsconfig.json` `paths`. This worked for simple
   leaf types (`Theme`, `FileId`) but **introduced genuine false-positive
   type errors** for complex types: the externally-installed package's own
   `ExcalidrawElement` (e.g. `ExcalidrawArrowElement.lastCommittedPoint:
   LocalPoint | null`) structurally disagreed with `@zsviczian/excalidraw`'s
   own bundled `ExcalidrawElement` (no such optional field) — two
   same-named-but-different types competing, caught via
   `InsertPDFModal.ts`'s `selectElements()`/`zoomToFit()` calls suddenly
   failing with a real structural mismatch that hadn't existed before.
   **Reverted** (`npm uninstall @excalidraw/element`) once this was
   understood — an independently-versioned external package is fundamentally
   the wrong source of truth here, no matter which version is pinned.
2. **Correct fix:** `node_modules/@zsviczian/excalidraw/types/` already
   vendors its own exact-match copies of `common/`, `element/`, `math/`,
   `utils/`, and `excalidraw/` (it has to, to be self-contained) — so
   `tsconfig.json` `paths` redirects `@excalidraw/common|element|math|utils`
   (bare and `/*` subpaths) straight into that same already-installed
   package's own `types/` tree instead of an external one. Zero version-drift
   risk by construction (literally the same files), and **no new
   dependency at all** — `package.json` ended up completely untouched.
   Also explains why the first attempt's `devDependency` alone (before
   the `paths` redirect existed) did nothing: this project's
   `"moduleResolution": "node"` (classic/legacy) never consults
   `package.json` `exports` maps for **subpath** imports at all, only
   bare ones via the top-level `types` field — `@excalidraw/common/utility-types`
   could not have resolved through package installation alone regardless
   of version. A global `"moduleResolution": "bundler"` switch (which does
   support subpath `exports`) was tested and immediately reverted: it fixed
   this pattern but broke hundreds of other, previously-clean type checks
   elsewhere in the project — `paths` remapping is the correctly scoped
   tool here, a global resolution-mode change is not.

**Fallout, fixed file by file, small-to-large, each verified with a fresh
`npm run build` before moving on:** turning the fix on project-wide surfaced
117 real, previously-masked compile errors across 18 files (the same
narrowing-gap shape as the two `ExcalidrawData.ts`
`as Mutable<ExcalidrawTextElement>[]` fixes in the prior session, now at
project scale). Fixed via the same idioms throughout — casting to the
narrower literal/branded type at the exact site where the code already
behaved as if it had that type (`as Theme` / `as "dark" | "light"` for
theme strings, `as FileId` for branded IDs, `as NonDeletedExcalidrawElement`
/ `as unknown as NonDeletedExcalidrawElement` for the `isDeleted: boolean`
vs `isDeleted: false` narrowing gap, matching the user's explicit "readonly
complaints are deliberate, fix as mutable" guidance generalized to this
whole family of narrowing gaps), or widening an explicit type annotation at
a `let`/`const` declaration when the array was later reassigned to a
narrower produced type. Files fully cleared: `LaTeX.ts`, `dynamicStyling.ts`,
`screenshot.ts`, `ExcalidrawData.ts`, `excalidrawAutomateUtils.ts`,
`ExcalidrawAutomate.ts`, `ExcalidrawRoot.ts`, `InsertPDFModal.ts`,
`ExcalidrawView.ts`, `ViewExcalidrawExtensionRenderer.ts`,
`ViewExportManager.ts`, `ObsidianMenu.tsx`, `EmbeddableActionsMenu.tsx`,
`CustomEmbeddable.tsx`. A final `eslint --fix` pass (scoped — confirmed
beforehand that every "potentially fixable" finding at that point was
`no-unnecessary-type-assertion`, i.e. removing a now-redundant cast this
same fix made unnecessary, never a behavior-changing rule) mechanically
cleaned up a further cascade of now-redundant `as X`/`as unknown as X`
casts across files this session hadn't touched directly (`DropManager.ts`,
`EmbeddedFileLoader.ts`, `ExportDialog.ts`), each confirmed zero-risk by
definition (an assertion ESLint proved changes nothing about the expression's
type cannot change its runtime value either). One resulting unused import
(`ExtendedFillStyle` in `ObsidianMenu.tsx`, superseded by the real `FillStyle`
cast) was removed by hand.

**Two real bugs found and fixed along the way (not type-only — flagged and
confirmed before fixing, per the user's explicit instruction):**

- `ExcalidrawView.ts`'s `addFiles()`: `isDark = s.scene.appState.theme;`
  assigned the literal string `"light"`/`"dark"` directly to a `boolean`
  parameter. Proof this was live and wrong, not just a type nag: three lines
  later the code did `isDark: !!isDark` — `!!` on any non-empty string is
  always `true`, so every call through this fallback path (whenever the
  caller didn't pass `isDark` explicitly) had unconditionally treated the
  scene as dark-themed regardless of the actual theme, since the very first
  version of this code. User caught this by inspection and supplied the
  fix directly; applied as `isDark = s.scene.appState.theme === "dark"`,
  matching the already-correct sibling usage at the same file's line ~4088
  (`isDark: st.theme === "dark"`).
- `ExcalidrawView.ts`'s `getSelectedTextElement()`: the "selected element is
  part of a group containing a text element" branch returned
  `{id: selectedElement[0].id, text: (selectedElement[0] as
  ExcalidrawTextElement).text}` — casting the *originally selected* element
  (proven only to be grouped with a text element, never proven to be text
  itself) instead of `textElement[0]`, the group's actual text element the
  same branch had just found two lines above via `.filter(type === "text")`
  and then never used. Silently wrong whenever the selected element itself
  wasn't literally text (e.g. a shape grouped with a caption): `.text` would
  read `undefined` off a non-text element at runtime, previously invisible
  because the cast was `any`-permissive. The sibling "bound text elements"
  branch immediately above already does this correctly (`id`/`text` both
  from its own found `textElement[0]`). Asked the user whether `id` should
  also switch to `textElement[0].id` (this method is exposed via the public
  `ExcalidrawAutomate` scripting API, so changing which `id` a script
  receives needed explicit confirmation, not an assumption) — confirmed yes;
  both `id` and `text` now come from `textElement[0]`, matching the sibling
  branch exactly.

**One found, initially flagged as a suspected logic bug — corrected by the
user, then fixed as type-only after all.** `excalidrawViewUtils.ts`'s
`getViewColorPalette()`: `AppState["colorPalette"][palette]`'s *declared*
type is `ColorPaletteCustom = {[key: string]: ColorTuple | string}` (a
config-shaped record), which made the function's `Array.isArray(basePalette)`
check look like dead code guarding a shape the value could never have. Wrong
— the user tested it directly and confirmed `getViewColorPalette()` already
returns correct values, then pointed at the authoritative fork-side type
(`packages/excalidraw/types.ts`, marked `//zsviczian`) to settle it. The real
runtime shape is a flat list of single colors and/or grouped 5-color tuples,
not a record — confirmed independently by the function's own pre-existing
`flattenPalette()` helper a few lines below, whose parameter was *already*
explicitly typed `readonly (string | string[])[]`. So `ColorPaletteCustom`
describes the record-shaped *settings/config* input, but the fork
transforms it into this flat list by the time it lands in `AppState` — a
type-declaration imprecision in the fork's own upstream-facing type, not a
logic bug in the plugin. Fixed as a documented bridge cast at the one read
site (`as unknown as string | readonly (string | string[])[]`, matching the
shape `flattenPalette()` already assumed) plus one follow-on cast the first
one's `Array.isArray` narrowing didn't propagate through
(`readonly (string|string[])[]`'s negative-array branch doesn't narrow
cleanly to `string` in this TS version — cast directly instead of relying on
control-flow narrowing). Zero logic touched; build now fully clean.

**Outcome:** `npm run build`, `npm run lib`, `node --check dist/main.js` all
pass (exit 0) with **zero remaining diagnostics** — every one of the
originally-surfaced 117 build errors is now fixed; the 33-warning
circular-dependency baseline is unchanged;
`dist/main.js` is 4,716,853 bytes, effectively unchanged (this was
exclusively a `tsconfig.json`/source type-annotation effort, nothing
touched the runtime bundle). Confirmed via a `git stash -u`/`pop` full-repo
ESLint diff against the pre-session-3 commit (`b7472cb8`): **411 → 229
findings (182 fewer, 44%), with zero files regressing** — every file with a
changed count went down, none went up. `ExcalidrawView.ts` alone dropped
144 → 18 (87%). Several files neither this session nor the prior one
touched directly also improved as pure beneficiaries of the project-wide
type-resolution fix: `CropImage.ts`, `InsertImageDialog.ts`, `carveout.ts`,
and `utils.ts`. `ExcalidrawRoot.ts`, `getElementAtPointer.ts`,
`screenshot.ts`, and `carveout.ts` are now fully clean (0 findings).
`ExcalidrawAutomate.ts` (still the largest remaining cluster at 57, down
from 79) and `excalidrawViewUtils.ts` (20, down from 23) have not been
individually re-triaged since this fix landed — worth a fresh look before
assuming their remaining findings are all external-boundary cases, since
this session found real bugs by just reading the surfaced errors in
context. Manual testing pending, prioritizing the two real bug fixes above
(dark/light theme detection when embedding freshly-pasted images/PDFs
without an explicit theme argument; selecting a non-text element that's
grouped with a text element, e.g. via a script calling
`getSelectedTextElement`/its public API surface) over the purely type-level
changes elsewhere, including `getViewColorPalette()` since its logic itself
was already confirmed correct and unchanged.

**Done (2026-08-14, session 4): `ExcalidrawAutomate.ts` fully triaged, 57 → 0.**
On `master` after the `excalidraw-type-import-fix` was merged (now at
`2.27.0-beta.2`). Same methodology, three
clusters:

1. **Safe, fixed (49 of 57).** `cloneElement()`/`cloneElements()`'s inner
   map both do `JSON.parse(JSON.stringify(el))` to deep-clone an already-known
   `ExcalidrawElement` — cast to `Mutable<ExcalidrawElement>` (`cloneElement`)
   and a small local `ClonedElementDraft = Mutable<ExcalidrawElement> &
   {containerId?; startBinding?; endBinding?}` (`cloneElements`, since the
   remap logic generically probes text/arrow-only relationship fields across
   whatever element variant it receives — matches the union's actual base
   fields plus the two Excalidraw-typed cross-cutting ones, not an invented
   shape). One follow-on: `newEl.boundElements.map((bound: {id: string; type:
   string}) => ...)` had a same-shape-but-looser-than-necessary inline
   annotation; swapped for the real imported `BoundElement` type. Also a
   `new Promise((resolve) => ...)` with no generic, resolved with `string |
   null` in different branches — TS had defaulted the whole chain to
   `unknown`; added the explicit `Promise<string | null>`.
2. **Initially suppressed as external-boundary (8), then genuinely fixed
   once the actual sources became available — 0 suppressions remain.** Two
   distinct sources, both traced to their exact origin before touching
   anything: `addMermaid()`'s `result.files` traced to the upstream
   `mermaidToExcalidraw()` function's own declared return type (`{
   elements?: ExcalidrawElement[]; files?: any; error?: string } | undefined`
   in `@zsviczian/excalidraw`'s `MermaidToExcalidrawLib.d.ts`) — `files?:
   any` was the *library's own* declared type, not something the earlier
   `@excalidraw/common` fix masked or could improve from this side. First
   pass suppressed both with `eslint-disable-next-line` plus a one-line
   justification per site, matching this repo's documented suppression
   format. The user then fixed it at the actual source: updated
   `mermaidToExcalidraw`'s declaration in the fork
   (`packages/excalidraw/components/TTDDialog/MermaidToExcalidrawLib.ts`)
   to `files?: BinaryFiles`, rebuilt, and refreshed this repo's installed
   `node_modules` copy — both suppressions simply deleted, no cast needed,
   the value is now genuinely typed. For `cloneElements()`'s
   `JSON.parse(elementsOrClipboard)`, the user pointed at the authoritative
   source instead of accepting the suppression: `actionCopy`/
   `serializeAsClipboardJSON()` in the fork's own
   `packages/excalidraw/clipboard.ts` show the real envelope Excalidraw's
   own copy action produces (`{type: "excalidraw/clipboard", elements,
   files}`, `EXPORT_DATA_TYPES.excalidrawClipboard === "excalidraw/clipboard"`
   confirmed against `packages/common/src/constants.ts`, matching the
   plugin's own runtime check exactly). Replaced the suppressions with a real
   union type (`{type: string; elements: ExcalidrawElement[]} |
   ExcalidrawElement[]`, the second arm being this method's own added
   convenience for a bare JSON-stringified array, not an Excalidraw-produced
   format) and one added `!Array.isArray(parsed)` guard ahead of the
   `.type` check purely to let the union narrow before that property access
   — logically a no-op versus the original runtime behavior, since a bare
   array was already implicitly guaranteed to fail the `.type ===
   "excalidraw/clipboard"` comparison (arrays have no `.type`).

`npm run build`/`npm run lib`/`node --check dist/main.js` all pass clean
with **zero `eslint-disable` suppressions anywhere in this file**;
33-warning circular-dependency baseline unchanged; `dist/main.js` is
4,716,872 bytes (+19 bytes from the prior checkpoint, from the fork's own
rebuild — this repo's change is compile-time only). Confirmed via
`git stash`/pop full-repo ESLint diff: 229 → 172 (57 fewer), zero
regressions, the entire delta contained to this one file. Committed
(`efb00d1d`) on branch `excalidraw-automate-cleanup`, pushed; PR not yet
opened (`gh` unavailable in this environment — no token/CLI to author it
directly, link and prepared title/body handed to the user instead).

**Done (2026-08-14, session 5): `excalidrawViewUtils.ts` fully triaged,
20 → 0.** On branch `excalidraw-automate-cleanup` (continued rather than
starting a new branch). Two clusters:

1. **The exact `RegExpMatchIteratorResult`-shaped bug again (16 of 20).**
   `isTextImageTransclusion()`'s `const match = text.trim().matchAll(...).next();`
   — a bare `let`/`const` with no annotation, assigned via `.next()` on a
   `matchAll()` iterator, collapsing to implicit `any` and cascading through
   16 downstream accesses. Same exact shape as the very first fix in this
   whole `no-unsafe-*` effort (`ExcalidrawData.ts`, session predating this
   page's start) — annotated `IteratorResult<RegExpMatchArray, undefined>`.
   The plan's own "if resumed" note several sections up predicted exactly
   this: "look for more `ExcalidrawData.ts`-shaped cases... a local variable
   whose real type is already known... just missing on one declaration."
2. **`Function.prototype.bind()` degrading a real signature to `any` (4).**
   `getViewColorPalette()`'s `cmFactory = view.hookServer?.getCM?.bind(...) ??
   view.plugin.ea.getCM.bind(...)`. Probed each side independently
   (throwaway type-probes, added and reverted): `view.hookServer?.getCM` and
   `view.plugin.ea.getCM` both resolve cleanly to their real declared
   signature, `(color: TInput) => ColorMaster` — the `any` is introduced
   exclusively by `.bind()`'s own type declaration failing to preserve it.
   A plain variable type annotation on `cmFactory` satisfied `tsc` but
   *not* `eslint`'s `no-unsafe-assignment` (which still flags assigning a
   provably-`any`-typed expression regardless of the target annotation);
   switched to an explicit `as (color: TInput) => ColorMaster` cast instead,
   which both tools accept. Imported the real `TInput`/`ColorMaster` types
   from `@zsviczian/colormaster` — the file's own pre-existing local
   `ColorMasterLike` structural type and `isColorMasterLike()` guard (used
   for everything *after* the `cmFactory(...)` call) were left untouched,
   since only the call signature itself needed fixing.

`npm run build`/`npm run lib`/`node --check dist/main.js` all pass clean;
33-warning circular-dependency baseline and `dist/main.js` byte size both
unchanged (4,716,872 bytes — compile-time only). Confirmed via `git
stash`/pop full-repo ESLint diff: 172 → 152 (20 fewer), zero regressions,
entire delta contained to this one file.

**If resumed:** `AIUtils.ts` (46, previously declined as external-boundary)
is the natural next target — worth confirming that conclusion still holds
given how many things in this effort turned out to have a real fix hiding
behind what first looked like a boundary, rather than assuming. After that,
a final full-repo sweep once the remaining clusters are gone. Realistic
floor is still not 0 — `AIUtils.ts`'s provider-JSON boundary and Obsidian's
own `FrontMatterCache: {[key: string]: any}` remain genuine, unavoidable
external boundaries by their own nature, not by insufficient effort.

## Related, separate effort: `ExcalidrawData.ts` structural extraction

Started 2026-08-14. Independent of the other work on this page; not blocked
by the parked `ExcalidrawView`/`main.ts` plan and doesn't block it. Motivated
by the same "split large files" guidance in `AGENTS.md` already applied to
`main.ts` and `ExcalidrawView.ts`, applied here to `ExcalidrawData.ts`
(2,845 lines). Two mechanical, same-sitting extractions, both validated by
build before moving to the next.

**1. Extracted Markdown/frontmatter parsing to `excalidrawMarkdownParsing.ts`.**
Moved the module-level (non-class) functions and their private helpers intact:
`changeThemeOfExcalidrawMD`, `getJSON`, `getMarkdownDrawingSection(Async)`,
`parseMarkdownImages`, `unwrapMarkdownImageBlock`, `syncMarkdownImagesInHeader`,
`getExcalidrawMarkdownHeader`, `getExcalidrawMarkdownHeaderSection`, plus their
supporting regexes and private helpers (`isCompressedMD`, `getDecompressedScene`,
`getMarkdownImageBlocks`, `serializeMarkdownImageBlock`, the `RE_*` section-
boundary regexes). `ExcalidrawData.ts` re-imports the four of these its own
class methods still call (`getJSON`, `getMarkdownDrawingSection(Async)`,
`parseMarkdownImages`) and re-exports all ten previously-exported names so
every existing external import path (`FileManager.ts`, `ExcalidrawAutomate.ts`,
`ExcalidrawView.ts`, `MarkdownImageController.ts`, `excalidrawViewUtils.ts`,
`excalidrawAutomateUtils.ts`) keeps working unchanged. One planning miss
caught by the build, not by the initial call-site trace: four of the
section-boundary regexes (`RE_EXCALIDRAWDATA_NOSECTION_OK`,
`RE_EXCALIDRAWDATA_FALLBACK_2`, `RE_TEXTELEMENTS_NOSECTION_OK`,
`RE_TEXTELEMENTS_FALLBACK_2`) turned out to be used a second time, directly,
by the class's own text-element-section detection in `loadData()`, not only
inside the moved `getExcalidrawMarkdownHeader()` — exported those four from
the new file and imported them back rather than duplicating the regexes.
REGEX_TAGS/REGEX_LINK/REG_LINKINDEX_HYPERLINK and the `AutoexportPreference`
enum were deliberately left in `ExcalidrawData.ts` since the class body uses
them extensively; they're a different concern (inline link/tag parsing, not
header/drawing-section parsing).

**2. Extracted the four embedded-data registries to `EmbeddedDataRegistries.ts`.**
Moved the Files/Equations/Local-Markdown-images/Mermaids `Map`-based
get/set/has/delete method families (~20 methods) intact into a new
`EmbeddedDataRegistries` class, constructor-injected with `host: ExcalidrawData`
(type-only import), matching the `ViewSceneFileManager`/`MarkdownImageController`
precedent. `ExcalidrawData` keeps every method as a one-line public delegate
(`this.embeddedDataRegistries.setFile(fileId, data)`, etc.) so no external
caller needed to change. The four registries are structurally similar but
**not identical** (Files has hyperlink/local-link branching Equations/Mermaids
don't; Markdown-images has a `clearMaster` flag the others don't), so they
were moved as four distinct method groups rather than collapsed into one
generic registry — collapsing them would have been exactly the kind of
behavior-risking consolidation `AGENTS.md` warns against ("marginal behavior
differences must be shown unused"). Required widening `app`, `plugin`,
`equations`, and `mermaids` from `private` to `public` on `ExcalidrawData`
(`files`/`markdownImages`/`file` were already public) — a type-only visibility
change with the same precedent as the ~30 fields widened during the Phase 7
React-root extraction. A first pass value-imported `EmbeddedFile` from
`EmbeddedFileLoader.ts` into the new file for its two `new EmbeddedFile(...)`
call sites; the production build caught that this added a new circular-
dependency edge (33 → 34 Rollup warnings, a genuinely new edge through the
new file, not just another path through the pre-existing `ExcalidrawData.ts`
↔ `EmbeddedFileLoader.ts` cycle already on the "starting candidates" list
above). Fixed by constructor-injecting the `EmbeddedFile` class itself
(`embeddedFileCtor: typeof EmbeddedFile`, passed as
`new EmbeddedDataRegistries(this, EmbeddedFile)` from `ExcalidrawData`'s
constructor, which already value-imports `EmbeddedFile`) and switching the
new file's own import to `import type` — restoring the 33-warning baseline.
This is the same constructor-injection-to-avoid-a-new-cycle-edge pattern the
`no-unsafe-*` and Phase-6 sections above already established.

**Outcome:** `ExcalidrawData.ts` decreased from 2,845 to 2,285 lines (560
fewer, ~20%); `excalidrawMarkdownParsing.ts` is 474 documented lines and
`EmbeddedDataRegistries.ts` is 285 documented lines. `npm run build`,
`npm run lib`, and `node --check dist/main.js` passed; the circular-
dependency baseline is unchanged at 33 warnings. Targeted ESLint on all three
files plus a full `src/` run confirm **zero new findings**: the pre-existing
64 `no-unsafe-*` findings in `ExcalidrawData.ts` split as 63 remaining +
1 relocated into `EmbeddedDataRegistries.ts` (the `getFiles()` `Object.values()`
`any[]` return, which already existed at the old location), and the
`excalidrawMarkdownParsing.ts` extraction carried zero findings of its own;
the full-repo count is unchanged at 470. `dist/main.js` is 4,716,854 bytes,
comfortably below the 5 MiB release limit. `git diff --check` passed (no
whitespace issues). Manual testing pending — see the plan file for whether
to prioritize this over the `no-unsafe-*` continuation noted just above,
since it touches the same file.

### Action log

| Date | Action | Outcome | Validation |
| --- | --- | --- | --- |
| 2026-08-14 | Extracted Markdown/frontmatter parsing and the four embedded-data registries out of `ExcalidrawData.ts` (see the two numbered items above) | `ExcalidrawData.ts` reduced from 2,845 to 2,285 lines via two new files, `excalidrawMarkdownParsing.ts` (474 lines) and `EmbeddedDataRegistries.ts` (285 lines); all existing external import paths preserved via re-exports/delegates | `npm run build`, `npm run lib`, `node --check dist/main.js` all passed; circular-dependency baseline unchanged at 33 (after fixing one transient new edge caught by the first build, via constructor-injecting `EmbeddedFile` instead of value-importing it in the new registries file); targeted ESLint on the three touched/new files and a full `src/` run both confirm zero new findings (64 pre-existing `ExcalidrawData.ts` findings now split 63+1 across the two files; full-repo count unchanged at 470); `dist/main.js` is 4,716,854 bytes; `git diff --check` passed. Manual testing pending: embedding/pasting images, equations, local Markdown images, and Mermaid diagrams across drawings (registry extraction); opening drawings with unusual header structures, theme-switching a Markdown file, and back-of-card text-element parsing (parsing extraction). |
| 2026-08-14 | Closed the `ExcalidrawData.ts` structural-extraction validation checkpoint | Manual testing of both extractions found no issues | User confirmed testing completed with no issues; committed |

## Related, separate effort: script-registered element actions + autostart permissions

Started 2026-08-14. Independent of the other work on this page. Full design
(context, API shapes, sequencing, AGENTS.md/CONTRIBUTING.md compliance
notes, verification plan) is in the approved plan at
`/Users/zsviczian/.claude/plans/proud-wandering-tulip.md` — this section
tracks execution against that plan; see the plan file for the "why."

Two features, shipped as 5 sequential checkpoints: (1) let scripts register
buttons in the selected-element context menu
(`ExcalidrawAutomate.registerElementActionProvider()`), and (2) let a
script ask to be automatically re-run whenever a new `ExcalidrawView`
opens, gated by a per-script user confirmation (Allow/Deny/Ask-later) that
persists and is manageable later from Settings and a Command Palette
action reusing the same rendering component (matching how
`EmbeddalbeMDFileCustomDataSettingsComponent` is reused across contexts).

### Progress

| Step | Status | Outcome |
| --- | --- | --- |
| 1. Type move | Complete | Moved `SelectedElementMenuAction`/`SelectedElementMenuProvider` from `SelectedElementActionsMenu.ts` to new `src/types/elementActionTypes.ts`. Pure mechanical move, no other file referenced the old location yet, so no compatibility re-export was needed. |
| 2. `registerElementActionProvider` | Implemented; user-tested, two fixes applied | Added the public method on `ExcalidrawAutomate` (delegates to the existing `view.selectedElementActionsMenu.registerProvider()`, id defaults to `this.activeScript ?? nanoid()`, matching `createSidepanelTab`'s precedent). Added `ScriptEngine.trackElementActionProvider()`/cleanup in `unloadScript()` (`src/shared/Scripts.ts`) for the one gap the existing mechanism didn't already cover: a script's file being deleted while a view using its registered action is still open (ordinary view-close cleanup was already handled by `SelectedElementActionsMenu.destroy()`). Added the `SuggesterInfo.ts` entry and a `## New` bullet in `Messages.ts` under `2.27.0` per the ExcalidrawAutomate Change Checklist. No new locale keys needed — this API produces no plugin-authored user-visible strings (button text/icon come from the registering script). User tested registering multiple menus and clearing them independently — both worked. Fix 1: `registerProvider()` primes the menu to recompute on its *next* `update()` call (by resetting `selectedElementId`), but nothing was triggering `update()` immediately — if an eligible element was already selected when a script registered (e.g. run via command palette), the button didn't appear until the user deselected and reselected. Fixed by having `registerElementActionProvider()` immediately call `selectedElementActionsMenu.update(view.getViewElements(), appState)` right after registering, mirroring the exact call `ExcalidrawRoot.ts`'s mount effect already makes at view-open time. Fix 2 (found later, during step 3/4 testing): running the same script a second time in the same view registered a second provider under the same id, producing a duplicate button, since `SelectedElementActionsMenu`'s `providers` array had no id-uniqueness enforcement. Fixed via new `SelectedElementActionsMenu.hasProvider(id)` + a guard in `registerElementActionProvider()` that logs via `errorMessage()` and returns `null` instead of double-registering. |
| 3. Autostart data + prompt flow | Implemented; pending user testing | Added `autostartScripts: { [scriptName: string]: "allow" \| "deny" \| "unknown" }` (default `{}`) to `ExcalidrawSettings`/`DEFAULT_SETTINGS` (`src/core/settingsDefaults.ts`) — deliberately a sibling of `scriptEngineSettings`, not reused, since this is plugin/user-trusted permission state a script must not silently flip. Added `ExcalidrawAutomate.registerAutostart(message?: string): Promise<"allow"\|"deny"\|"pending">` reusing the existing `MultiOptionConfirmationPrompt<T>` (`src/shared/Dialogs/Prompt.ts`, same class `MarkdownImageController.ts` already uses for its keep/delete prompt): no active script → `errorMessage()` + `"pending"`; missing entry → created as `"unknown"` and persisted immediately (visible in the future management UI right after the first run, before any button is clicked); `"allow"`/`"deny"` short-circuit with no prompt; `"unknown"` (including a dismissed-without-choosing prompt, which the class resolves as `null`) shows the Allow/Deny/Ask-me-later prompt, persists Allow/Deny, and leaves `"unknown"`+returns `"pending"` for Ask-me-later or dismissal. The optional message is rendered as the second prompt paragraph between the permission question and the management hint. Added `SuggesterInfo.ts` entry, a `## New` bullet in `Messages.ts` under `2.27.0`, and new locale keys (`AUTOSTART_SCRIPT_PROMPT`/`_ALLOW`/`_DENY`/`_ASK_LATER`) in `en.ts` + `ru`/`es`/`zh-cn`/`zh-tw` — this step's prompt text and button labels are genuinely new plugin-authored user-visible strings, unlike step 2. Two scope additions made after initial user testing, both confirmed via `AskUserQuestion` before implementing: (a) a fresh "allow" now also immediately re-runs the script in every other currently-open Excalidraw view via new `ScriptEngine.attachAutostartScriptToOpenViews()` (enumerates `getExcalidrawViews(app, true)`, reuses `executeScript()` per view, per-view try/catch so one failure doesn't affect others) — otherwise approval only ever affected views opened afterward; (b) deleting or renaming a script's file now purges its `autostartScripts` entry via new `ScriptEngine.purgeAutostartPermission()`, called from the existing `deleteEventHandler`/`renameEventHandler` (not from `unloadScript()` itself, since that method is also called for non-identity-changing cases like a script-folder-path change or plugin unload, where purging would be wrong) — a renamed script now starts fresh under its new name instead of leaving a stale orphaned entry under the old one forever. No autostart-on-view-open execution/UI wiring yet (steps 4-5). |
| 4. Autostart execution | Implemented, user-tested, one addition applied | Added `ScriptEngine.runAutostartScripts(view: ExcalidrawView): void` (`src/shared/Scripts.ts`): reads `settings.autostartScripts`, filters `"allow"`, resolves each via the existing `getScriptFileByName()`, and runs it against the given view. Shares a new private `runAutostartScriptInView(scriptName, file, view, where)` helper with step 3's `attachAutostartScriptToOpenViews()` (read file → strip frontmatter → `executeScript()`, with its own try/catch so one bad script doesn't affect the others or block the view) — refactored out to avoid duplicating that logic between the two entry points. Wired into `ExcalidrawRoot.ts`'s mount effect with a single line, `view.plugin.scriptEngine.runAutostartScripts(view);`, placed right after the existing `selectedElementActionsMenu` setup/first `update()` call so registered element actions are ready before any autostart script runs against the new view. Fire-and-forget (not awaited), matching "keep startup light." Deliberately independent of the sidepanel autostart feature — different persisted field (`autostartScripts` vs `sidepanelTabs`), different trigger, different execution owner; `Sidepanel.ts` untouched. User confirmed manual testing passed. Addition from follow-up user feedback: `runAutostartScriptInView()` now records whether each autostart run succeeded or failed in a new sibling setting, `autostartScriptFailures: { [scriptName]: boolean }` (`settingsDefaults.ts`), via a new `recordAutostartResult(scriptName, failed)` helper — writes `settings` (and calls `saveSettings()`) only when the flag actually *changes* (clears on the first success after a failure, sets on the first failure after a success/never-run), not on every autostart run, to avoid a disk write every time an allow-listed script runs cleanly. Purely informational: never touches `autostartScripts` itself, so a failing script is never auto-removed from the allow list — surfacing the warning and any removal decision is left to the future settings/modal UI (step 5) and the user, respectively. `purgeAutostartPermission()` (rename/delete cleanup, from step 3) now also purges the failure flag alongside the permission entry. |
| 5. Autostart UI | Implemented; pending user testing (design revised four times before any testing occurred — see Action log) | Added `AutostartScriptsSettingsComponent` (`src/shared/Dialogs/AutostartScriptsSettingsComponent.ts`, new file): a plain class taking `(contentEl, plugin)`, matching the `EmbeddalbeMDFileCustomDataSettingsComponent` reuse pattern. `render()` renders as a bordered table (header row + one row per script), reusing the AI provider table's existing `.excalidraw-ai-provider-table`/`__header`/`__row` CSS as-is (no new `styles.css` rules), each script row a 3-option dropdown — Autostart / Manual start only / Ask every time (`allow`/`deny`/`unknown`) — writing straight to `autostartScripts[name]` + `saveSettings()`, reusing the exact same locale keys as the permission prompt's buttons so both surfaces speak one vocabulary. Shows a `var(--text-error)`-colored warning under any script whose `settings.autostartScriptFailures[name]` is set. Empty state (`AUTOSTART_SCRIPTS_EMPTY`) rendered as its own table row when no script has ever registered. Same file also has `AutostartScriptsModal extends Modal`, whose `onOpen()` mounts the component into `this.contentEl` (its own header row supplies the heading/description; the modal's native `titleEl` gets `AUTOSTART_SCRIPTS_HEAD` separately for the window chrome) and adds an explicit `PROMPT_BUTTON_CLOSE` button below it (in addition to Obsidian's built-in header close icon, per user request). Wired into Settings inside `renderExcalidrawAutomateSection()` (`src/core/settings.ts`), directly under the Startup script setting, in a child `createDiv()` of that section's own `<details>` — not its own foldable section. New command `view-autostart-scripts` (`src/core/managers/CommandManager.ts`), unconditional `callback` (not gated on an active Excalidraw view, since this manages global settings) opening `AutostartScriptsModal`. New locale keys `AUTOSTART_SCRIPTS_HEAD`/`_DESC`/`_EMPTY`/`AUTOSTART_SCRIPT_FAILED_WARNING` plus a new generic `PROMPT_BUTTON_CLOSE` in `en.ts` + `ru`/`es`/`zh-cn`/`zh-tw`; `AUTOSTART_SCRIPTS_HEAD` is reused as both the command name and the table/modal heading. No SuggesterInfo/Messages.ts entry needed — no new `ExcalidrawAutomate` API, and the command/settings-UI mention was already added to the `2.27.0` `## New` bullet back in step 3. This is UI/settings-only code (not part of the plugin's public API surface), so `npm run lib` was run as a matter of course but wasn't expected to be affected. |

### Action log

| Date | Action | Outcome | Validation |
| --- | --- | --- | --- |
| 2026-08-14 | Completed steps 1-2 | See Progress table above | `npm run build`, `tsc --noEmit`, `npm run lib` (public API surface touched) all passed; `node --check dist/main.js` passed; ESLint unchanged at 470/0 across the whole repo (same baseline before and after via `git stash` comparison); the existing 33-warning circular-dependency baseline is unchanged. Manual validation pending: register an action from a throwaway script, confirm it appears/disappears correctly across selection changes, and confirm deleting the script file while its view is open removes the button with no error on the next selection change. |
| 2026-08-14 | Completed step 3 (including two scope additions from user testing feedback — see Progress table) | See Progress table above | `npm run build`, `tsc --noEmit` (no new errors in touched files; remaining errors are pre-existing environment/`node_modules` typing issues), `npm run lib` (public API surface touched) all passed; `node --check dist/main.js` passed; ESLint on touched files plus full-repo run both unchanged at the 470-problem baseline (0 new errors — one transient `no-unsafe-assignment` on an untyped `catch (e)` was introduced and fixed immediately by typing it `catch (error: unknown)`, matching the existing pattern already used elsewhere in `Scripts.ts`). User confirmed manual testing worked; committed as `dbb9a7dc`. |
| 2026-08-14 | Completed step 4 | See Progress table above | `npm run build`, `tsc --noEmit`, `npm run lib` all passed; `node --check dist/main.js` passed; ESLint on touched files plus full-repo run both unchanged at the 470-problem baseline (0 new errors). User confirmed manual testing (cold startup, registered action available immediately, broken script isolation) passed as expected. |
| 2026-08-14 | Added autostart failure tracking (`autostartScriptFailures`) to step 4, per follow-up user feedback | See step 4 row in Progress table above | `npm run build`, `tsc --noEmit`, `npm run lib` all passed; `node --check dist/main.js` passed; ESLint unchanged at the 470-problem baseline. Manual validation pending: put a script that throws on autostart on the allow list, confirm `settings.autostartScriptFailures[scriptName]` becomes `true` after the failing run and the script stays on the allow list; fix the script and reopen a view, confirm the flag clears; confirm `saveSettings()` is not called on ordinary successful autostart runs (no flag to clear). |
| 2026-08-14 | Completed step 5 (requested early, ahead of steps 3-4 being tested, specifically to make manual testing of the failure-flag addition easier) | See Progress table above | `npm run build`, `npm run lib` all passed; `node --check dist/main.js` passed; `tsc --noEmit` error count unchanged (526 before and after, verified via `git stash -u`/`pop` — a plain `git stash` without `-u` was tried first and misleadingly showed a *higher* before-count, because it left the new untracked component file on disk while stashing away the `settingsDefaults.ts` fields it depends on; `-u` gives the correct apples-to-apples comparison); ESLint on the new file plus touched files plus full-repo run all unchanged at the 470-problem baseline. Manual UI testing pending — this is Obsidian-plugin UI with no CLI-testable dev server, so it needs to be exercised in a real vault: open Settings → Compatibility → "Autostart scripts" and the `view-autostart-scripts` command's modal, confirm both show the same live state, confirm the empty state before any script has registered, and confirm the failed-run warning (step 4's addition) is visible and clears correctly. |
| 2026-08-14 | Revised step 5 per user feedback before any testing had occurred: replaced the Allow/Deny/Ask-later dropdown with a remove-only trash button, added an explicit Close button to the modal | See step 5 row in Progress table above | `npm run build`, `npm run lib` all passed; `node --check dist/main.js` passed; `tsc --noEmit` error count unchanged (526/526, `git stash -u`/`pop`); ESLint unchanged at the 470-problem baseline. Manual testing still pending (same checklist as above, plus: confirm removing a script clears both its permission and its failure-flag entry, and confirm the new modal Close button and Obsidian's own header close icon both work). |
| 2026-08-14 | Two fixes from user manual testing of step 2/3: (a) running an already-registered script a second time in the same view created a duplicate action button; (b) the Allow/Deny/Ask-me-later prompt gave no hint of where to manage the decision afterward | Fixed both, no schema/settings changes | (a) Added `SelectedElementActionsMenu.hasProvider(id): boolean` (`src/view/components/menu/SelectedElementActionsMenu.ts`) and a check at the top of `ExcalidrawAutomate.registerElementActionProvider()`: if this script's id is already registered in the target view, it logs a message via the existing `errorMessage()` helper and returns `null` instead of pushing a second provider (previously `SelectedElementActionsMenu`'s `providers` array had no id-uniqueness enforcement, so re-running the same script produced two entries whose `getActions()` calls were both concatenated into the rendered button list). Updated the method's TSDoc and its `SuggesterInfo.ts` entry to document the new no-op-on-duplicate behavior. (b) Added `AUTOSTART_SCRIPT_PROMPT_MANAGE_HINT` (new locale key, `en`/`ru`/`es`/`zh-cn`/`zh-tw`) and appended it to the prompt message in `registerAutostart()` as a muted, smaller-font second line pointing at the `view-autostart-scripts` command and the Settings → Compatibility → Autostart scripts section built in step 5 - only possible to write accurately once step 5's UI existed. | `npm run build`, `npm run lib`, `node --check dist/main.js` all passed; `tsc --noEmit` unchanged (526/526); ESLint on touched files plus full-repo run unchanged at the 470-problem baseline. Manual validation pending: run the same script twice in one view and confirm only one button appears (and a message is logged, not a thrown error); trigger the autostart prompt and confirm the hint line renders and reads correctly under both the Compatibility-section and command-palette-modal paths it references. |
| 2026-08-14 | Reverted step 5's remove-only trash button back to a dropdown, per user catching a design flaw before testing: a "Manual start only" (deny) decision was a dead end, since removing the entry only let a script re-decide by being *re-run*, with no way to flip it back to Autostart directly from Settings | Restored the dropdown in `AutostartScriptsSettingsComponent`, reworded all three option/button labels for clarity | The three `autostartScripts` values keep their internal names (`allow`/`deny`/`unknown`) but their *displayed* text changed everywhere at once, since the settings dropdown and the permission prompt's buttons share the same three locale keys (`AUTOSTART_SCRIPT_ALLOW`/`_DENY`/`_ASK_LATER`) - updating the strings fixed both surfaces' wording and their mutual ambiguity in one edit, and keeps them permanently in sync (one vocabulary, not two). New wording: "Allow"/"Deny"/"Ask me later" → "Autostart"/"Manual start only"/"Ask every time" (mirrored in `ru`/`es`/`zh-cn`/`zh-tw`). Dropped `AUTOSTART_SCRIPT_REMOVE` (tooltip for the now-removed trash button) and reworded `AUTOSTART_SCRIPTS_DESC` to no longer describe removal. `AutostartScriptsSettingsComponent.render()`'s row is back to `addDropdown()` (same code shape as the very first draft of this component, before the trash-button detour), writing straight to `autostartScripts[scriptName]` + `saveSettings()` - deliberately does *not* touch `autostartScriptFailures` on a dropdown change, since a permission change doesn't retroactively affect whether the last actual run failed. | `npm run build`, `npm run lib`, `node --check dist/main.js` all passed; `tsc --noEmit` unchanged (526/526); ESLint on touched files plus full-repo run unchanged at the 470-problem baseline. Manual validation pending: set a script to "Manual start only," confirm it's immediately switchable back to "Autostart" or "Ask every time" from both the Settings section and the command-palette modal without re-running the script; confirm the prompt dialog now shows the reworded button labels. |
| 2026-08-14 | Third step-5 revision, per user direction: relocate the Settings placement (out of its own top-level `<details>`/`Compatibility` area, into the ExcalidrawAutomate section, directly under the Startup script setting) and restyle as a bordered table instead of a foldable list | Moved and restyled, no behavior change to the underlying data/permission logic | Removed the standalone `<details>`/`<summary>` block this component used to sit in at the end of `renderCompatibilitySection()` (`src/core/settings.ts`); added a single `new AutostartScriptsSettingsComponent(detailsEl.createDiv(), this.plugin).render()` call at the end of `renderExcalidrawAutomateSection()`, right after the existing Startup script `Setting` block, inside that section's own (pre-existing) `<details>` - a *child* `createDiv()`, not the shared `detailsEl` itself, since the component's `render()` calls `.empty()` on its container and would otherwise wipe out the Startup script setting above it on every re-render. Restyled `AutostartScriptsSettingsComponent` to match the AI-provider table's exact look: a bordered, rounded, indented box with a header row (name=`AUTOSTART_SCRIPTS_HEAD`, desc=`AUTOSTART_SCRIPTS_DESC`) and one row per script below it. Initially implemented by *duplicating* `renderAISettings()`'s `.excalidraw-ai-provider-table` CSS (`styles.css:403-465`) under new `.excalidraw-autostart-scripts-table`/`__header`/`__row` class names, reasoning it would isolate the change from the AI section - user immediately (and correctly) pushed back: applying the AI table's *existing* classes to a second container changes nothing about the AI table itself, since no existing rule is edited, so the "isolation" bought nothing but 60-odd duplicate lines in `styles.css`. Reverted to reusing `.excalidraw-ai-provider-table`/`__header`/`__row` directly and deleted the duplicate block entirely - net effect on `styles.css` is now zero lines added. The empty state is its own `__row`-styled `Setting` (desc only, no name) rather than a plain paragraph, so it still renders inside the bordered box instead of looking detached from it. `AutostartScriptsModal` no longer duplicates the heading/description in its body (`this.contentEl.createDiv({text: AUTOSTART_SCRIPTS_DESC, ...})` removed) since the table's own header row already shows both - the modal's native `titleEl` still gets `AUTOSTART_SCRIPTS_HEAD` for the window chrome, which isn't visually duplicative of the in-body header. | `npm run build`, `npm run lib`, `node --check dist/main.js` all passed; `tsc --noEmit` unchanged (526/526); ESLint on touched files plus full-repo run unchanged at the 470-problem baseline; confirmed no `excalidraw-autostart-scripts-table*` class references remain anywhere (`styles.css`, `dist/styles.css`, or the component file) after the revert. Manual validation pending: open Settings → Excalidraw Automate, confirm the table appears directly under Startup script (not inside Compatibility, not foldable), confirm its bordered/indented look matches the AI provider table's, and confirm the command-palette modal still shows the same table plus its Close button. |
| 2026-08-30 | Extended `registerAutostart()` with an optional script explanation | `registerAutostart(message?)` renders the permission question, optional script explanation, and permission-management hint as three ordered paragraphs. Updated SuggesterInfo, 2.27.0 release notes, generated agent/API documentation, and template typings/guidance. | `npm run doc` (including `npm run lib`) passed; focused ESLint passed. Manual validation pending: reset a script to **Ask every time**, invoke it, and confirm its explanation is the second paragraph. |
| 2026-09-04 | Preserved a valid open drawing when synchronized Drawing JSON is malformed | Confirmed the destructive parse/save fallback was already present in tag `2.26.4`, then applied the narrow invariant fix without another `ExcalidrawData`: `loadData()` now performs its existing single scene parse before clearing loaded state, reload stages incoming text until parsing succeeds, and both active synchronization paths log and show a long-lived warning when incoming data is rejected. Forced save now consumes the existing execution result, never reports success for `failed`/`skipped`, and always clears `forceSaving` in `finally`. No recovery-file, post-write validation, conflict-state, or broader persistence layer was added. | Node 22.22.2 production build and `node --check dist/main.js` pass with the established 33 circular warnings; unused-symbol lint and `git diff --check` pass. Targeted ESLint is clean for `FileManager.ts`, `ViewSaveCoordinator.ts`, and `en.ts`; the large `ExcalidrawData.ts`/`ExcalidrawView.ts` files retain only findings outside the changed lines. Repository-wide `tsc --noEmit` retains its existing generated-docs/library/dependency declaration failures and reports no changed-source diagnostic. No executable view/model unit-test harness exists. Manual validation pending: corrupt the synchronized `## Drawing` JSON while a valid dirty canvas is open, once in the active-view merge path and once after the five-minute full-reload threshold; confirm the canvas and dirty marker remain, the warning appears, Ctrl/Cmd+S writes the live scene without a false success on rejection, and navigation still saves. Repeat the full-reload case in a popout; mobile needs one smoke test because the logic is shared but persistence timing differs. |

---

# Updated File persistance refactor plan 2026-09-12 (Astra)

Implementation companion: [File Persistence Refactor Implementation Handoff](<docs/File Persistence Refactor Implementation Handoff.md>). The summary below is retained as the maintainer's architectural record; the companion is the canonical detailed task ledger. Its 5b.0–5b.5 numbering maps directly to the six steps below, with minimum snapshot ownership brought forward from original step 9.

Checkpoint 5b expanded beyond echo suppression, and I presented plausible explanations as established causes. The continuing failure disproves those completion claims. **The ping-pong root cause is still unproven.**

### What the audit establishes

| Earlier assumption | What the code actually supports |
| --- | --- |
| A matching hash identifies our modify event. | It identifies the content read **after** notification. Another write may already have happened. The stored revision cannot establish event origin. |
| Parsed incoming elements faithfully preserve disk versions. | [The parser](/Users/zsviczian/GitHub/obsidian-excalidraw-plugin/src/shared/ExcalidrawData.ts:976) unconditionally increments versions/nonces when applying non-text links—even unchanged links. This also exists in the committed baseline. |
| Order-only differences can safely be ignored. | Order represents layering. Index normalization can also mutate element versions after the synchronization baseline was calculated. |
| `CaptureUpdateAction.NEVER` prevents incoming synchronization from becoming dirty. | It affects history capture, but several independent dirty paths remain. Its complete effect requires tracing actual callbacks. |
| Save snapshots and revisions already provide precise ownership. | Snapshots retain mutable references; revisions are local to each view, not comparable between views. |
| One pending synchronization guarantees eventual convergence. | It bounds pending state within a view. It does not coordinate competing writers or preserve disk content overwritten before either receiver reads it. |

These are concrete weaknesses in the attempted strategy—not a claim that any single one explains your reproduction.

### Revised improvement plan

**1–2. Retain naming and semantic boundaries.**

No further mechanical cleanup now. There is no evidence supporting the previous “old plugin runtime” explanation.

**3–4. Retain separate save/sync ownership and pending synchronization, but revalidate their guarantees.**

The architecture remains useful. What needs proof is that accepting persisted content does not manufacture another edit, genuine local changes remain persistable, and finite edits produce finite synchronization/save work.

**5. Replace the current 5b attempt with gated sub-checkpoints.**

1. **Establish the comparison baseline.** Preserve the failed patch, then test `3899d056`: committed 5a plus the validated image fix. Use `af1cbe74` if an exact 5a comparison is needed. Use the same settings, dependency artifact, and fresh copy of the drawing, restarting Obsidian between builds.

   First test: edit view 1, switch to view 2, stop interacting. Both views must settle without another edit or forced save. If the baseline fails, investigate that before reintroducing content matching.

2. **Trace the first incorrect transition.** Add a separate temporary diagnostic change recording anonymous view/operation identities, dirty-call origin, revisions, pending synchronization, write completion, and fingerprints at read/parse/merge/publication/save boundaries. Include delayed image callbacks and the `TextFileView` bridge. No note contents or image payloads.

   The objective is one causal chain explaining the **first unexpected dirty transition**, not logs of an already-running loop.

3. **Create a focused reproduction and establish convergence.** Exercise actual parser/merge/coordinator code where practical. Cover unchanged links, text normalization, layer indices, tombstones, images, repeated notifications, and controlled competing writes.

   Acceptance: reapplying a settled document creates no new writes, while genuine unpersisted changes remain eligible for saving. Correct only behavior demonstrated faulty; do not redesign merge semantics incidentally.

4. **Bring forward the minimum snapshot ownership from step 9.** Define precisely which captured state and revision a completed save acknowledges. Own mutable inputs across normalization/compression, associate them with exact prepared text, and distinguish successful persistence from a requested save.

   Test edits and nested-object mutations during asynchronous preparation. An older save must never acknowledge newer edits.

5. **Observe content classification before enabling it.** Compare proposed classifications against actual write/accepted-state history without changing the validated 5a suppression behavior. Test failed/no-op writes, delayed and duplicate notifications, competing writers, navigation, and replaced records.

6. **Enable matching inside the coalesced latest-read path.** Avoid independent asynchronous read/hash operations ahead of synchronization ownership. Treat notification origin as unknown; skip work only when observed content is already represented by a known successful write or accepted baseline. Preserve newer local edits and notifications arriving during processing.

   Remove the Boolean only after its same-file-editor and force-save callers have separately validated equivalents.

**Checkpoint 5 acceptance:** first-edit convergence without further input; sustained competing-edit convergence; no idle dirty/save loop; independent cameras; correct layers/deletions; Markdown and scene integrity after reopening; force-save available when idle.

**6. Introduce detached persistence only after convergence is established.**

Keep the data-only, main-realm queue and normal `super.save()` bridge. Define handed-off, persisted, superseded, and failed outcomes.

Revise “latest trailing payload”: independent view snapshots cannot safely supersede each other merely by arrival time or larger local revision. Define ordering against live writes too.

Tests: delayed unload versus newer live save, two closing views, immediate reopen, failed writes, and last-popout teardown. Preserve early unmount and replacement-owned migration persistence.

**7. Add BAK handling after successful detached writes.**

Back up the exact successful payload with its captured empty-scene safeguard. Failed or merely accepted handoffs must not advance BAK.

Tests: write failure, empty scenes, coalescing, and interleaved live/detached writes. An in-memory queue must not be described as crash-safe.

**8. Replace the same-file Boolean with an ownership gate.**

Inventory existing flush/release behavior first. Support overlapping owners and grace after the final owner releases; resume pending synchronization without losing current Markdown.

Tests: overlapping editors, rapid switching, final trailing Markdown write, close, and physical-mobile editing. Move this step forward only if it is a demonstrated prerequisite for removing suppression callers.

**9. Complete the snapshot model.**

Extend the minimum ownership work into normalized export-ready state. Explicitly document owned copies, shared immutable payloads, deletions, Markdown envelope, and runtime identity.

Tests: raw/parsed text, equations, images, app-state-only edits, migration, and large-scene memory cost.

**10. Fix autoexport fidelity, then ordering.**

First export the prepared scene corresponding to the successful source write. Then serialize exports using defined source-persistence order—not incomparable view revisions.

Tests: edits during export, slow older exports, two source views, themes, and failed source saves.

**11. Add asynchronous load generations.**

Preserve the separate `textFileViewLoadedFile` bridge. Guard continuations by generation and runtime/file identity.

Tests: A→B→A navigation, close during initialization, and main↔popout migration. Bring a narrow generation fix forward only if the trace implicates stale continuations.

**12. Clean up remaining semaphores and timers last.**

Remove state only once its replacement owner is proven. Keep unrelated dependency-refresh and Canvas cleanup outside this effort.

The recommendation above was the 2026-09-12 handoff boundary. It has been completed through checkpoint 12b; use the status and action log below for the final state rather than resuming that historical next action.

## Detailed implementation handoff and completion record

Read [File Persistence Refactor Implementation Handoff](<docs/File Persistence Refactor Implementation Handoff.md>) before changing this subsystem again. It expands this plan without requiring the preceding conversation:

- Section 2: baseline commits, exact path-scoped stash instructions, preserving these documents, dependency/artifact identity, fixture isolation, and first-edit acceptance tests.
- Sections 3–8: source map and verified hazards; first-transition instrumentation; convergence tests and interleavings; immutable capture/acknowledgement; observation-only classification; enabling classification inside the existing latest-read boundary.
- Sections 9–15: original checkpoints 6–12, including cross-view ordering, detached-write outcomes, BAK eligibility, editor ownership scope, normalized export inputs, source-write export order, stale-load invalidation, and remaining timers.
- Sections 1 and 16: the progress ledger, stop rules, and exact evidence the next agent must record before handing off each change.

Current status: checkpoints 5b–12b are accepted and committed. The final checkpoint commits are `31592829` (5b), `c033e8b6` (6), `d1bd628c` (7), `25d7e164` (8), `a634ce27` (9), `452107f6` (10), `1d1dd365` (11), `839f0547` (12a), and `b9481c32` (12b); the checkpoint-10 save-owned frontmatter correction is `1354930d`. The failed combined experiment remains preserved as stash object `2b158abb204fd9b7e76aeea0a80e12476ce9879e` and must not be reapplied as a group. Drawing-runtime migration handoff remains separate. The checkpoint-8 pre-save reconciliation experiment was rejected, preserved in `refs/stash` as object `8e69125349180b35fc4a534801bbbd79b430e688`, and removed. The initial view-owned checkpoint-10a draft was rejected after review demonstrated missing close/migration output, retired-view completion, mutable asset descriptors, unordered writes, and duplicate preparation.

Checkpoint 12 is complete. Checkpoint 12a mechanically moved the save coordinator's four remaining storage fields out of `ViewSemaphores`; checkpoint 12b moved own-write reload suppression and its cleanup timer into one view-owned guard while preserving the public compatibility delegates and accepted Markdown/raw modify routing. All other lifecycle, initial-load, and interaction state remains intentionally unchanged; it is not persistence state and should move only under a separately evidenced refactor with its own risk gates.

Before continuing to 12b, a separate checkpoint-10 corrective increment resolves automatic-export frontmatter from the exact save-owned Markdown envelope instead of the asynchronously updated Obsidian metadata cache. It passed the focused large-scene runtime gate and is committed as `1354930d`.

### Checkpoint 8 diagnostic action log

| Date | Action | Outcome | Validation |
| --- | --- | --- | --- |
| 2026-09-13 | Rejected and removed the owner-specific pre-save reconciliation experiment after it made the Markdown-image/shape failure occur earlier | Preserved the complete tracked experimental state in `refs/stash` as object `8e69125349180b35fc4a534801bbbd79b430e688` (initially `stash@{0}`). Removed owner-specific synchronization bypass, active Markdown-image preservation, accepted raw-text mutation, and the added pre-save reconciliation calls. Retained the independently confirmed migration-envelope correction and core same-file ownership gate | Source search confirms no remaining `isBlockedExcept`, `reconcilePendingExternal`, `flushPendingExternalSynchronizationForSameFileSave`, `applyLatestExternalSynchronization`, or `preservedMarkdownImageFileIds` symbol. No claim is made about the remaining failure's cause |
| 2026-09-13 | Added narrow checkpoint-8 route/merge diagnostics for the simpler deletion | One complete string per event under `EXCALIDRAW_PERSISTENCE_8` records same-file gate transitions, dirty/save revisions, receiver routing, reload decisions, synchronization classification, and local/incoming/merged element counts. The first runtime gate is only: edit Markdown image in A, click B, add one shape, stop when the Markdown update removes it, then copy all filtered strings | Gate check, unused-symbol lint, production build, bundle syntax, and `git diff --check` pass; focused lint retains only the established 18+1 findings. Diagnostics must be removed before commit |
| 2026-09-13 | Interpreted the first checkpoint-8 deletion trace and expanded publication tracing | View B became dirty and held 4,422 elements, selected incremental synchronization, and acquired it with 4,422 elements. No full reload, Vault read completion, merge, or merge publication occurred before the trace ended, while view A completed a 4,421-element write. This rules out the two initially instrumented transitions but does not yet locate deletion. Added string-only tracing at `setViewData()`, `loadDrawing()`, and every wrapper element publication; the next capture must continue at least five seconds after deletion | No behavior change. Production build, bundle syntax, focused diagnostic lint, unused-symbol lint, and `git diff --check` pass with 33 established Rollup warnings. Expanded instrumented bundle: 4,922,920 bytes, SHA-256 `45963ee049b0d092939cc79861f18eb10f3ca16e82f22c2be5d8f4552f31fdae` |
| 2026-09-13 | Located and corrected the Markdown-image handoff deletion from the expanded trace | View B retained its shape through incremental merge, then an editor-owned `reload(false, file)` cleared `textFileViewLoadedFile`. The next base `setViewData()` misclassified the same file as a new load and published 4,420 disk elements over 4,421 live elements. A successful non-full current-file reload now retains the marker, so that duplicate delivery uses the established same-file early return. Full reload, initial/different-file load, settings, compatibility, routing, and merge behavior remain unchanged | `check-text-file-view-reload-policy.mjs`, same-file gate, modify routing, content classification, unused-symbol lint, production build, bundle syntax, and `git diff --check` pass with 33 established Rollup warnings. Corrected instrumented bundle: 4,923,085 bytes, SHA-256 `baadb3c0cec6b52533124737cd3a630915c99d10b4f9d8d196ee6eaaba81eb4a`. Runtime gate: rerun simple handoff/add-shape, then reopen-and-Render-now; both views and reopen must contain both changes without full `setViewData()` replacement |
| 2026-09-13 | Accepted both targeted marker-correction scenarios and removed checkpoint-8 diagnostics | Maintainer reports the simple handoff/add-shape and extended reopen-editor/**Render now** scenarios both complete without issue. Traces show same-file deliveries taking the existing early return, the local shape retained through merge, and the union later reaching the other view. Removed the diagnostic helper and all source calls; retained only production behavior and executable checks | Reload-policy, same-file gate, snapshot, content-classification, modify-routing, detached-persistence, backup-queue, unused-symbol, focused lint, production build, bundle syntax, `git diff --check`, and source/bundle prefix search pass. Clean bundle: 4,915,827 bytes, SHA-256 `555d6a2aeae81d8dbc6644342ecdde95126c311d8fcc16df1038588e11eaddcd`. Broader checkpoint-8 runtime gate remains before commit |
| 2026-09-13 | Added narrow migration-persistence handoff diagnostics after one checkpoint-8 stress warning | Overall same-file editing validation preserved every change, but an immediate Markdown-image edit followed by tab migration produced `Migration persistence handoff expired before replacement` after 15 seconds and a serious-save warning in the other view. This proves a serialized persistence reservation was registered but not consumed; it does not yet distinguish a missing replacement load, a non-main destination excluded by the current consumption guard, or a leaf/target mismatch. Added complete-string tracing only at migration callback, source registration, replacement `setViewData()`, and queue register/consume/expiry boundaries. No timeout, ownership, write, or routing behavior changed | Reload-policy, same-file gate, and persistence-queue checks; focused diagnostic/queue lint; unused-symbol lint; production build; bundle syntax; and `git diff --check` pass. The build retains 33 established circular warnings. Instrumented bundle: 4,919,089 bytes, SHA-256 `d1369924a12c095a9f31cab930347a01e673e13c8c5b81c363980a4136002ce7`. Reproduce the immediate edit-and-migrate case, wait beyond 15 seconds if the warning appears, and copy every `EXCALIDRAW_MIGRATION_HANDOFF` string from before migration through expiry. Diagnostics must be removed before commit |
| 2026-09-13 | Corrected the trace-proven late Markdown-image save during migration | The replacement main-window view entered `setViewData()` and checked an empty queue at 340,808 ms. The retired popout's owner-invalidation force-save registered its handoff 1,444 ms later, after replacement initialization had passed the only consumption point; it then expired normally. Migration now synchronously starts or joins the owning Markdown-image invalidation before snapshot capture, records that ownership in the snapshot decision, unmounts the source root before awaiting, and waits for invalidation before closing/recreating the leaf. Owner invalidation no longer reloads a closing/migrating source view. This establishes register-before-replacement without changing TTL or adding a second write/consumer heuristic | Reload-policy, same-file-gate, and persistence-queue checks pass; changed manager/editor diagnostics lint clean; unused-symbol lint, production build, bundle syntax, and `git diff --check` pass. `ExcalidrawView.ts` retains its established 18 unrelated lint findings and `MarkdownImageEditor.ts` is clean. Instrumented corrected bundle: 4,919,403 bytes, SHA-256 `5e7f731476669c4853b84def675fdd748af17a605684581977cbc80820d0ea57`. Runtime gate: repeat rapid Markdown-image edit plus popout→main migration until the formerly rare branch occurs; the same leaf's `persistence-register` must precede replacement `persistence-consume-match`, with no expiry or serious-save warning |
| 2026-09-13 | Accepted the corrected migration boundary and removed temporary handoff diagnostics | Maintainer stress-tested repeated Markdown-image edits and main↔popout migration and could not reproduce the failure or lose changes. The trace exercises the formerly failing popout→main branch repeatedly: each source registration precedes replacement creation and is consumed by the matching leaf. One intentionally slow replacement consumed after about 11.3 seconds with 2,954 ms remaining, demonstrating that the correction fixes ordering rather than merely relying on the common fast path. No handoff expired | Removed `EXCALIDRAW_MIGRATION_HANDOFF` helper/imports/calls and rebuilt. Reload-policy, same-file-gate, persistence-queue, save-snapshot, content-classification, file-modify-routing, and backup-queue checks pass. Focused lint is clean for queue/editor; unused-symbol lint, production build, bundle syntax, `git diff --check`, and source/bundle diagnostic-prefix search pass with 33 established Rollup warnings. Clean checkpoint-8 candidate: 4,916,026 bytes, SHA-256 `e2851c6b6cddd219d7ff86bb931b38710426350c795cac8daea6acfd6eac3e74`. Await explicit commit direction |

### Checkpoint 9 action log

| Date | Action | Outcome | Validation |
| --- | --- | --- | --- |
| 2026-09-13 | Committed maintainer-accepted checkpoint 8 | Same-file multi-owner ownership, migration-envelope ordering, and loaded-file marker retention now form the accepted baseline for normalized snapshot work | Commit `25d7e164` (`refactor: coordinate same-file editing lifecycle`) |
| 2026-09-13 | Implemented the complete normalized save/export snapshot contract | `PreparedSave` now owns a detached post-normalization scene, binary files captured before normalization clears them, deleted elements, selected IDs, source file creation time, and captured export settings. The coordinator/classifier retain only a lightweight exact-content identity after completion, avoiding indefinite retention of the second large scene. External Markdown/PDF dependencies remain reference-resolved rather than byte-frozen. Automatic exports do not consume this snapshot until checkpoint 10 | Snapshot detachment/normalization checks, content classification, reload policy, same-file gate, persistence queue, modify routing, backup queue, focused lint, unused-symbol lint, production build, bundle syntax, and `git diff --check` pass with 33 established circular warnings. Candidate bundle: 4,917,634 bytes, SHA-256 `d69ccc4e2b9d5350f75c3b005f6c4c661d2b6aca006f78a2738e48a88d31e9cb`. Runtime gate: repeated large-scene save memory, concurrent newer edit, parsed/raw reopen, dirty close/migration, and side-by-side convergence |
| 2026-09-13 | Accepted checkpoint 9 normalized snapshot contract | All requested tests passed, including aggressive side-by-side editing, migration/popout workflows, parsed/raw persistence, and repeated saves of the 4,400-element fixture. Memory returned to its original value after explicit GC | Checkpoint 9 is ready to commit |

### Checkpoint 10 action log

| Date | Action | Outcome | Validation |
| --- | --- | --- | --- |
| 2026-09-13 | Committed maintainer-accepted checkpoint 9 | The detached normalized save/export snapshot and lightweight retained identity form the accepted baseline for autoexport fidelity | Commit `a634ce27` (`refactor: capture normalized save snapshots`) |
| 2026-09-13 | Implemented the initial checkpoint 10a prepared-save autoexport draft | The draft proved prepared-scene rendering but remained view-owned, skipped dirty-close/migration output, shared mutable embedded-file descriptors, repeated alternate-theme preparation, and did not order final writes | Rejected as a commit candidate after maintainer runtime findings and Astra review; superseded by the 2026-09-14 implementation below |
| 2026-09-14 | Implemented the revised complete checkpoint 10 candidate | `PreparedSave` conditionally freezes mutable asset descriptors and render defaults only when SVG/PNG or a trigger hook may require them; raw-only/no-output saves avoid that copy. View-dependent hooks are materialized before retirement. Successful live, detached-close, and migration writes publish data-only render intent to a plugin/main-realm coordinator. One active plus newest trailing request per source, global hook-resolved destination sequence, per-destination final-write lock, source path/creation revalidation, and lightweight no-output barriers prevent stale completion. Theme assets are prepared once per theme and reused by SVG/PNG; manual exports remain live-view operations. Blob/folder/file create-race recovery hardens final Vault writes, and plugin unload invalidates old-runtime output | Detailed invariants, external-dependency limits, hook timing/extension compatibility, and nine risk-based runtime gates are persisted in the handoff's checkpoint-10 section. Automated snapshot, ordering/failure/unload, persistence-callback, classification, reload, edit-gate, routing, backup, focused/unused lint, production build, bundle syntax, diagnostic-prefix search, and `git diff --check` pass with 33 established Rollup circular warnings and no TypeScript warning. Candidate bundle: 4,928,714 bytes, SHA-256 `b8d0959083373fa1a0e86952c074edda283f25e5ed217b7d8967a905f6c787b6`. Runtime fidelity, close/migration, collision, hook, mobile, responsiveness, and memory gates remain pending; do not commit or start checkpoint 11 before maintainer acceptance |
| 2026-09-14 | Incorporated initial checkpoint-10 runtime findings | Close and migration output now represent the persisted scene and repeated large-scene tests returned to baseline after GC. Automatic theme changes were stale because capture consulted a cached `ExportDialog`; automatic capture now reads current settings/frontmatter directly while manual export retains dialog behavior. Migration writes now publish an immediate no-render barrier and hold heavy output until the matching replacement view completes `setViewData()`, with failure/path mismatch discard and bounded abandoned-record cleanup. Automatic renders are globally serialized and yield a browser task between formats; individual Excalidraw renders remain non-preemptible UI-thread work | Focused manager lint, unused-symbol lint, all persistence/snapshot/routing/backup/autoexport checks, production build, bundle syntax, and `git diff --check` pass. `ExcalidrawView.ts` retains 17 established unrelated lint findings outside changed ranges; Rollup retains 33 established circular warnings. Candidate bundle: 4,930,611 bytes, SHA-256 `5f6345299d04205e5bdbe75db1c9d3d578117885a968a22bf6465a71eb3a0426`. The handoff records the three focused live-setting, migration-order, responsiveness/concurrency, and memory gates; checkpoint 10 remains uncommitted pending maintainer acceptance |
| 2026-09-14 | Replaced per-save rendering with an explicit same-source save-batch gate after rapid-save testing | The prior queue did not export every save, but it immediately rendered the first accepted snapshot and retained one newest trailing snapshot. This could waste a full large-scene render during an ongoing burst. More importantly, the last autosave deliberately submitted a no-output barrier, so final drawing persistence could invalidate the earlier render without creating matching final output. View save-loop lifetimes and detached/migration physical writes now register plugin-owned source activity. Persisted snapshots invalidate stale work immediately but retain only the newest render request until every activity ends plus a 500 ms quiet settle. Autosave supplies its final prepared snapshot. The existing global render lock, between-format task yields, and final-write guards remain | Added deterministic batch-gate coverage for simultaneous activities, N/N+1/N+2 replacement, quiet-timer restart, newest-only release, and no-output cancellation; persistence checks now cover complete detached/migration activity lifetimes. Focused lint, unused-symbol lint, all established checks, production build, bundle syntax, and `git diff --check` pass with 33 established Rollup warnings. Candidate bundle: 4,932,865 bytes, SHA-256 `a074d3522e830bac296b46d25ccfede2cde5ffe2926bc4db19f857a1e5ba1a89`. Runtime acceptance requires the reported two-view rapid-save reproduction, including a final autosave, before checkpoint 10 can commit |
| 2026-09-14 | Accepted checkpoint 10 after the final rapid-save batch test | The maintainer confirmed live setting changes, post-migration export start, rapid two-view large-scene coalescing, absence of the obsolete PNG-size failures, and final SVG/PNG fidelity to the settled persisted drawing | Checkpoint 10 is ready to commit; checkpoint 11 asynchronous load generation is the next permitted change |

### Checkpoint 11 action log

| Date | Action | Outcome | Validation |
| --- | --- | --- | --- |
| 2026-09-14 | Committed maintainer-accepted checkpoint 10 | Detached prepared-scene autoexports, successful-write ordering, migration deferral, live settings, global serialization, and save-batch newest-state coalescing form the accepted baseline | Commit `452107f6` (`refactor: coordinate prepared autoexports`) |
| 2026-09-14 | Implemented exact-target asynchronous `setViewData()` ownership | Added monotonic generation plus exact `TFile`/path/creation identity; replacement load, clear, unload, close, and migration invalidate stale continuations. Parsing/font/transclusion, migration persistence, recovery UI, library/React initialization, hooks, final loaded marker, dirty baseline, and migration-export completion revalidate ownership. Existing synchronization generation and scene-loader API/path guards remain separate | New generation check plus all established lifecycle/persistence checks, unused-symbol validation, production build, bundle syntax, and `git diff --check` pass. Changed ranges add no lint finding beyond the established 17 in `ExcalidrawView.ts` and 16 in `ExcalidrawData.ts`; Rollup retains 33 warnings. The post-recovery-fix candidate bundle is 4,934,416 bytes, SHA-256 `3f629a2d7390eb1d7bf0f7ae9bcfc52fac505cc8a4bec615311f5d631a7c637c`. The handoff records five risk-based runtime gates; checkpoint 11 remains uncommitted pending maintainer acceptance |
| 2026-09-14 | Corrected checkpoint-11 backup-recovery ownership | Runtime tests passed load replacement, mode switching, close, and migration, but a corrupted drawing no longer offered its existing BAK. The parse-error path had started recovery and immediately switched to Markdown; unload generation invalidation then canceled that same recovery. Backup lookup and confirmation now remain within the current load, with Markdown fallback only after no backup or a declined restore. Independent navigation still invalidates the prompt action | Re-test a current corrupted drawing with an available BAK, then navigate away while a second recovery prompt is open and confirm it cannot write or reopen the obsolete target. The large-scene PNG `couldn't export to blob` report remains a bounded secondary-output failure from the accepted checkpoint-10 path: drawing persistence succeeded and the user received an export failure notice |
| 2026-09-14 | Accepted checkpoint 11 with a documented stacked-migration limitation | The maintainer confirmed BAK recovery, rapid replacement/mode switching, close during load, and ordinary migration. Restoring the 4,400-element drawing and stacking two migrations before either replacement finishes can reach the existing post-unmount dirty safety stop, leaving a blank tab until reopen; the restored file remains valid and no data is lost | Treat as a non-blocking reentrant-migration UX limitation. Do not weaken early source-root unmount, dirty-write refusal, or exact load invalidation with another timer. If prioritized later, diagnose it as serialized per-leaf migration ownership with a causal trace rather than as part of BAK recovery |
| 2026-09-14 | Committed maintainer-accepted checkpoint 11 | Exact-target asynchronous load ownership, guarded parsing/rendering/recovery continuations, and corrected BAK fallback ordering form the checkpoint-12 baseline | Commit `1d1dd365` (`refactor: invalidate stale view loads`) |

### Checkpoint 12 action log

| Date | Action | Outcome | Validation |
| --- | --- | --- | --- |
| 2026-09-14 | Inventoried remaining semaphore and timer ownership | Classified each remaining semaphore and every retained/manager-owned timer by acquisition, release, callback target, durability relevance, and intended disposition. Anonymous one-shot UI callbacks remain grouped with their owning feature rather than being folded into a generic timer abstraction | Inventory is recorded in the implementation handoff. It preserves accepted plugin/main-realm durability queues, scene-loader API/path guards, load generation, early migration unmount, and interaction-specific timers |
| 2026-09-14 | Implemented and accepted checkpoint 12a persistence-state extraction | Moved save-in-progress, autosave-in-progress, force-save-in-progress, and path-qualified dirty storage into `ViewSaveCoordinator`. The only view-level raw dirty check now uses the existing semantic `isDirty()` accessor. Removed these four fields from `ViewSemaphores`; no timer, condition, save policy, or lifecycle flag changed | New ownership check and all established lifecycle/persistence checks pass. Unused-symbol validation, focused coordinator/type lint, production build, bundle syntax, and `git diff --check` pass; the view retains its 17 established lint findings and Rollup its 33 warnings. Candidate bundle: 4,934,276 bytes, SHA-256 `f0d268ced6b49f2b8e32009d057a18d9c27cf06af29f4a15ce2e15d39dcc782d`. Maintainer runtime tests passed without issue |
| 2026-09-14 | Committed maintainer-accepted checkpoint 12a | Persistence execution/exclusion and dirty-path state now have one storage owner; the full remaining state/timer inventory defines later groups | Commit `839f0547` (`refactor: move save state into coordinator`) |
| 2026-09-14 | Confirmed stale-metadata explanation for intermittent large-scene PNG failure | Automatic snapshot capture obtains PNG scale from `metadataCache.getFileCache(file)` before the write. During rapid writes a temporarily missing/stale cache can ignore the saved `excalidraw-export-pngscale: 0.1` and fall back to the much larger global scale, matching the reported blob failure | Implement only as a separate checkpoint-10 follow-up: resolve automatic-export frontmatter from exact `PreparedSave.text`; keep manual export resolution unchanged. Add a deterministic stale/missing-cache test and repeat rapid large-scene output fidelity testing |
| 2026-09-14 | Implemented save-owned automatic-export frontmatter candidate | Automatic capture now uses plugin settings as defaults and overlays frontmatter parsed from the source envelope, then re-resolves from final `PreparedSave.text`. Detached output owns exact scale, theme, padding, transparency, embedded-scene, internal-link, mask, and SVG/PNG selection. Manual export/dialog behavior and hook ordering are unchanged | New deterministic check covers `0.1` versus fallback `1` without metadata, all supported overrides, both-theme precedence, legacy padding, invalid scale, and absent frontmatter. Focused lint, all established checks, unused-symbol validation, production build, bundle syntax, and `git diff --check` pass. Candidate bundle: 4,935,817 bytes, SHA-256 `25297e75bc6623baa9ed8dc2c414e6500bba567b289b063da46d1c388af8d406`. Runtime gate pending |
| 2026-09-14 | Accepted save-owned automatic-export frontmatter correction | The maintainer confirmed rapid large-scene output at frontmatter scale `0.1`, live frontmatter changes, manual export behavior, and automatic format/theme selection. The intermittent PNG blob failure no longer occurs | Accepted for a separate checkpoint-10 follow-up commit before any checkpoint-12 continuation |
| 2026-09-14 | Committed save-owned automatic-export frontmatter correction | Automatic output now derives its configuration from the exact persisted envelope while manual exports retain live dialog/metadata semantics | Commit `1354930d` (`fix: resolve autoexport settings from saved text`) |
| 2026-09-14 | Implemented checkpoint 12b own-write reload-guard extraction | Removed `preventReload` and its cleanup timer from the generic view semaphore/timer storage. A view-owned `OwnWriteReloadGuard` now owns one-shot write arming, bounded cleanup, consumption, reset, and destruction. Existing public delegates and the accepted Markdown content-classification, raw `.excalidraw`, same-file embeddable, force-save, load, close, and migration routes remain in place. Re-arm and consume now cancel the exact prior timer so an obsolete callback cannot clear a newer arm | New deterministic guard/source-ownership check and all established lifecycle/persistence checks pass. Focused lint and unused-symbol validation, production/library builds, bundle syntax, source search, and `git diff --check` pass; the view retains its 17 established findings and Rollup its 33 warnings. Candidate bundle: 4,936,295 bytes, SHA-256 `a3c40836eed143b6577668d3227c20d2bd550c489781f92fb50f661243e30f5e`. Maintainer runtime gate remains pending; no temporary instrumentation is included and no commit is permitted before acceptance |
| 2026-09-14 | Accepted checkpoint 12b own-write reload-guard extraction | The maintainer confirmed ordinary autosave/Ctrl+S, alternating multi-view editing, forced save, raw `.excalidraw` own-write suppression and external updates, back-of-note release synchronization, migration/close, and the remaining requested smoke tests all completed successfully | Checkpoint 12b is ready to commit. The branch-wide simplification and artifact audit follows as a separate review |
| 2026-09-14 | Committed checkpoint 12b own-write reload-guard extraction | Own-write suppression and its cleanup callback now have one tested view-owned state owner | Commit `b9481c32` (`refactor: own reload suppression state`) |
| 2026-09-14 | Completed the post-checkpoint file-persistence branch sanity review | Confirmed the new boundaries remain purpose-specific: save/revision/content identity, detached write ordering, automatic-output coalescing, same-file ownership, load generation, and raw compatibility suppression have distinct lifetimes and cannot be safely collapsed. Removed the uncalled `ViewSaveCoordinator.getLastSuccessfulPreparedSave()` and the test-only `ViewPersistenceQueue.flush()`, removed two extra end-of-file blank lines, corrected one obsolete checkpoint comment, and updated lifecycle documentation from superseded experimental descriptions to the accepted implementation. No temporary persistence instrumentation, tracked generated output, attachment, or diagnostic runtime log remains. Historical failed-5b rows and stashes remain as rejected evidence rather than executable guidance | All 12 focused persistence/lifecycle checks pass; unused-symbol validation and focused lint pass; production and library builds plus bundle syntax and cumulative `git diff --check` pass. Rollup retains the established 33 circular warnings. Final reproducible bundle: 4,936,617 bytes, SHA-256 `698e47581470b1e9a211c58bad05ed2000d56fd3097b4cb17be55856530fb73e`. `npm run madge` was attempted but its undeclared CLI is not installed in this checkout; this cleanup changes no imports, and the production graph result is unchanged |

### 2026-10-13 — Mindmap Builder authoring-workspace migration

Moved the 14,029-line source into the sibling EA Scripts workspace as 38 import-safe JavaScript subsystem modules, including separate palette/layout modal factories, with a typed launcher and script-local catalogs. Explicit invocation-scoped getters/setters retain live settings, control references, selection, transactions, and window ownership. The structural audit preserved all 243 extracted statements before a separate lifecycle correction; two failing regression tests then justified guarding the two hotkey functions against delayed callbacks after their owning sidepanel closes. The final 23 focused tests and focused lint pass. This is a module extraction, not a completed TypeScript conversion.

`npm run mindmap` now builds the authoring workspace and copies its standard Markdown/preview output into the existing published names. Removed the old source copy, kept the historical `.js` URL as a source pointer, and updated store/index source links, directory mtime, and release notes. Executable compression was removed because plugin 2.27.0+ already caches compilation: twenty live activations reused the same API/host with no additional script reads or compilations.

EA Scripts build, the plugin production build, script-store checks, and byte equality of the copied artifacts passed. The final script SHA-256 is `fc277266442fd9a451859cd09f974c6248e88536d31d0c0a7511bad59624fabe`. In the existing macOS `excalidraw-test` vault on Obsidian 1.14.4 / installed Excalidraw 2.29.0, cold launch, node creation, vertical/radial layout, folding, Markdown import/export, drawing switching, direct-popout editing/save, undo/redo, saved-drawing reopen, and sidepanel close/reopen passed with an empty error buffer and full fixture/hook cleanup. One focus-interrupted repeat required stopping only its owned CLI subprocess; cleanup and the final repeat passed. Full workspace diagnostics reproduce the same 365 type errors and nine Canvas Chat/slideshow test failures with the new script excluded; broad plugin lint reports 120 unrelated errors, while touched release-notes lint passes.

Risk-based follow-up: check undocked input dragging/docking and keyboard ownership during moved-tab migration in main-window/popout workflows. Persisted sidepanel restoration after application restart, Windows desktop, and physical mobile touch remain separate gates. The retained runtime's DOM styling and implicit globals require independent review. Detailed module ownership, compression rationale, and validation are in the sibling script's `CONTRIBUTING.md` and `Validation.md`.

### 2026-10-13 — Mindmap Builder Enter interception and keyboard ownership

Reproduced a pre-existing cleanup defect in the native test vault: detaching an inline link dropdown before `close()` left its keyboard scope active. Its empty Enter handler still returned false, explaining how ordinary Markdown typing could work while Enter was consumed. The original pre-module script also replaced inputs during docking without closing its previous suggester, and did not close it during sidepanel teardown. This establishes a matching failure mechanism, not proof of which scope was stuck in the maintainer's particular session.

`InlineLinkSuggester.close()` now pops its exact scope regardless of DOM attachment, invalidates awaited lookup work, and prevents old close timers from changing a newer session's key blocking. Script lifecycle paths close suggesters before DOM removal/replacement. The ontology input is invocation-scoped; `HotkeyRecorder` releases the exact recording scope on replacement, cancellation, exceptions, close, and EA destruction. Root overrides and DOM keyboard listeners have instance-owned cleanup, and a wildcard root handler checks live focus/dispatch eligibility before shadowing Obsidian shortcuts. It yields to original handlers outside Mindmap's context; using undefined from an explicit-key registration would still stop Obsidian's scope scan.

Twenty-nine script tests and five plugin suggester tests pass, along with focused lint, both builds, and script-store checks. The exact declared component package was restored with npm install (0.18.140 installed versus 0.18.143 declared), without dependency or lockfile edits. The guarded plugin-only smoke passed. Native macOS testing verified the detached-scope fix, successive recordings followed by close, open suggestions followed by docking, and real CDP Enter newlines in a disposable Markdown editor both before and after Mindmap closure. Existing main-window/direct-popout, drawing/history/save/reopen checks also passed with no captured JavaScript errors and full fixture cleanup. One initial drawing-creation CLI timeout cleaned up; the warmed retry passed. Final script SHA-256: `4fdd700d5480e0012c06e680cb633ef39f1e2bb863b8bc46af20cf6f9c00363e`.

Highest-probability remaining manual risk: focus and keymap ownership when recording or using link suggestions in an undocked/migrated popout. Validate Windows and physical mobile separately. Restart an already affected Obsidian session before retesting both rebuilt artifacts, because an old orphaned scope may have lost its cleanup handle. The sibling script's `HotkeyCleanup.md` records the investigation. Full EA check still encounters the same 365 unrelated type errors; the new script has none.

### 2026-10-13 — Native Mindmap branch paste (#2996)

Implemented in EA Scripts and rebuilt the published Mindmap Builder Markdown. The existing Paste action recognizes native clipboard branches, imports them through Excalidraw's normal paste event, remaps boundary/fold references, and attaches copied roots to the captured destination. Whole maps become submaps; independent paste initializes a master root. Styles, file data, group associations, pins and local submap settings are retained; disabled layout stays disabled. Unfolding a destination does not unlock copied notes. No plugin/component runtime or API changes were made for this feature.

Native completion and gesture/timeout cancellation are operation-owned. Scene subscriptions owned by the script EA repair transport metadata restored by native Undo, including recovery when Builder reopens. Input Undo stops at removal of the newly pasted roots and Redo replays the actual traversal; it does not assume a native capture count. Concurrent history replay and view/API retirement are guarded.

Validation: all 46 focused Mindmap tests pass; focused TypeScript/release-note lint and script build/store checks pass. The full workspace check still stops at 365 pre-existing type errors, with none in Mindmap Builder. Native macOS Obsidian 1.14.4 / Excalidraw 2.29.0 passed same-drawing attachment, boundary/fold reference remapping, grouped linked notes, images, cross-drawing/floating paste, disabled layout, grouped input Undo/Redo preserving preceding elements, native history metadata cleanup, and fresh-popout attachment. The final error buffer was empty and exact fixtures/controllers/read overrides were cleaned up. Test-driver iterations required asynchronous sidepanel readiness, correct clipboard realms and boxed-node container selection; failed iterations are not validation results.

Final native report: `/private/tmp/mindmap-branch-live-report.json`. Tested/published script SHA-256: `95937adf36fe21259a143b635e2a10e164d06b9c93a97e6fdf66fa2e00ffb43f`. The current build is installed at `Excalidraw/Scripts/Downloaded/Mindmap Builder.md` in the authorized `excalidraw-test` vault. Highest remaining manual risk: folded destinations with complete folded branches, pins/nested submaps and repeated dock/window migration. Windows modifiers and physical mobile clipboard/focus/touch need separate coverage.

### 2026-10-26 — Share the existing dropped-file import path (#2992)

The expanded source suite reproduced two routing regressions before correction:
extensionless/blob image URLs became text, and linked images used their image
source for Link/Embed instead of the page URL. Navigation now selects the page;
unsupported image references preserve the supplied file bytes as a vault
attachment. The existing local import body was moved into `importDroppedFile()`
so browser fallback and genuine OS imports share the same duplicate-file choices,
Vault writes, image insertion and animated-file modal behavior. No lifecycle,
settings, fork API or persistent format changed.

All 56 source tests pass using production URL recognition and extension helpers,
including Use/Overwrite/Import, hook consumption, internal drags and local-file
actions. Production build and focused DropManager lint pass. The native scenario
passes all twenty storage/target/save/reopen cases across main and popout windows,
with full fixture cleanup. The overall runner fails its error gate on the
previously observed popout ResizeObserver notifications. The first expanded run exceeded the
old four-case timeout; its exact byte-verified fixtures were removed, and the
harness now has a larger budget plus cancellation cleanup.

Highest-probability remaining manual risk: browser-specific mixed payloads and
modifier mappings, followed by real OS duplicate-file choices. Check linked
images, image-search results and YouTube navigation on macOS and Windows, with
one main-window/popout comparison. Browser-to-canvas desktop dragging needs no
mobile emulation claim; physical mobile file insertion remains separate coverage.

### 2026-10-26 — Internal drop tooltip eligibility (#2992)

The maintainer's Shift-drop was a TrueType font rather than an image. Link
insertion was expected, but the tooltip incorrectly promised Insert image.
DropManager now derives the available internal actions from image support and
Obsidian's existing view prediction helper, and uses the same result for tooltip
selection and drop dispatch. Unsupported files advertise only Insert link and
omit the other-modifiers hint. Registered custom views retain frame insertion;
image/Markdown/PDF support and supported media remain available. Non-file
selections are filtered before inspecting extensions.

All 92 source tests pass, including production modifier mappings on Mac and
Windows, singular/plural font payloads, actual Shift-image dispatch, supported
media/documents, custom views, folder selections and the prior browser regressions.
The dedicated --internal-drop native scenario checks owned font and PNG payloads,
tooltip/action agreement and save/reopen in the main window and a popout; all ten
cases and fixture cleanup passed. Its overall error gate still failed on the
previously observed popout ResizeObserver notifications. Final deployment results
are recorded in PR #2992. The temporary user-drop
diagnostic was removed. No setting defaults or persisted formats changed.

Remaining manual risk: physical drag gestures and custom file-view registrations
on Windows; compare one unsupported font and one normal image in a popout. No
physical-mobile gesture claim is made.

### 2026-10-26 — Return browser frame insertion to the component (#2992)

The plugin-side frame helper forced square dimensions and bypassed Excalidraw's
provider sizing, including portrait Shorts. DropManager now synchronously copies
the resolved URL into an independent DataTransfer created in the owning window,
assigns it to the React drop event and returns control to the component. Native
insertion handles provider metadata and history. A URL-only transfer keeps
browser thumbnail Files from selecting image insertion, and remains readable
after the original browser drag data expires. No fork or public API change is
required. Image/import actions and consumed hooks retain their original transfer.

All 147 source tests pass. Thirty native checks validate image/import behavior
and native frame dimensions for YouTube, Shorts, Vimeo and Twitter, in main and
popout windows, including mounting and save/reopen after original drag data is
cleared. Fixture cleanup passed; the overall runner retains the previously
observed ResizeObserver error-gate failure. An initial CLI timeout cleaned up;
the retry returned all provider results. All twenty generic browser-drop cases
also passed against the same artifact, including component insertion of mixed
payload frames. The deployed hashes match both tested builds; controllers,
owned fixtures and temporary setting overrides were cleaned up.

Highest-probability remaining manual risk: browser payload differences and the
modifier gesture. Check actual Chrome Option-drops of normal YouTube, Shorts and
Vimeo, one native Undo, and one popout. Physical Windows Ctrl+Shift and mobile
touch insertion remain separate coverage; desktop synthetic events do not prove
those gestures.

### 2026-10-26 — Propagate explicit Markdown render width to shared copies (#3015)

The maintainer confirmed that changing the Markdown editor's Width setting only
resized the edited copy. The update already wrote new render settings to every
instance with the same file ID, but a sibling-only preservation override kept
their old scene bounds. Remove that override and its unused geometry option.
Explicit shared render-width changes now update all copies; content-only edits
still preserve independent canvas resizes. Unrelated file IDs and positions stay
unchanged, and live duplicates created during a pending render are included.

All 21 geometry/parser tests and 147 drop tests pass. The native editor-control
check duplicated a shared image, reduced the copy separately, then changed Width
from 500 to 700. Both copies adopted the new geometry, retained it through another
content edit and save/reopen, and kept their positions/file ID. Real MathJax
main/popout checks and fixture cleanup passed; the overall runner retained the
known ResizeObserver error gate. An initial CLI timeout cleaned up; the retry
returned all feature results. Focused source lint is clean.

Remaining manual focus: change Width with the text field and slider on shared
copies, and compare a copy with its own file ID. Verify ordinary canvas resizes
survive content-only edits. Popout editing and physical mobile remain separate
coverage for this width-control follow-up.

### 2026-10-26 — Preserve cropped shared Markdown copies and repair saving (#3015)

The maintainer reproduced distortion and the serious save warning after cropping
one shared table image and changing Width on its uncropped sibling. The prior
width fix missed crop geometry. Remap each sibling's crop window proportionally
when the editor's render width changes; content refreshes retain its pixel
viewport and canvas scale, clamping to smaller SVGs. Replace the loader's
edge-crop zero divisions with finite margin fractions. Crop-only changes now
advance element versions, and repaired Markdown crop offsets mark the drawing
dirty for persistence. The edited target's existing uncrop behavior is preserved.

The live regression also identified the actual save exception: cropped-image
PDF synchronization dereferenced a missing file-backed entry for local Markdown
images. Guard that lookup; a source regression checks local Markdown/equations,
remote images and ordinary Markdown alongside an actual PDF-link update.

All 32 geometry/parser/save regressions and 147 inherited drop tests pass, as do
11 offline runner tests. The production and public-library builds pass; lint
retains its 120 baseline errors. The maintainer reports the broader four-step
Mermaid/LaTeX/nested-image refresh, history, export and reopen test passed.
All four native feature cases pass, including real MathJax in main/popout windows
and the existing shared-width case. The new table case changes Width from 500 to
700 to 300 with full-width and right-edge crops, validates aspect ratios and
finite geometry, reads successful saves back from disk after each edit, exports
SVG/PNG, and preserves geometry through content edits and reopen. Fixture and
controller cleanup pass. The overall run retains the known ResizeObserver error
gate; preceding attempts exposed the save bug, an overbroad SVG assertion that
matched base64 font data, and CLI transport timeouts. The final SVG check inspects
geometry attributes only. Four production bundle checks pass; main.js is
4,990,499 bytes, leaving 252,381 bytes below the release target.

Remaining manual focus: repeat the physical crop-tool/uncropped-sibling Width
sequence, widen and narrow the table, then save/reopen and export. Compare a
cropped file-backed PDF and a rotated/flipped image. Popout crop editing,
Windows/Linux and physical mobile require separate coverage.

### 2026-10-27 — Improve SVG-to-native conversion fidelity (#3018)

Replaced the old partial traversal with bounded rendering-tree, style, affine
geometry and compound-fill stages. Inheritance and independent paint alpha now
retain SVG defaults and genuine zero opacity. Open strokes stay open; native
compound fills expose underlying content through real holes rather than white
patches. Adaptive transformed curves preserve endpoints/details. Local reuse
retains entire referenced groups and fresh identities. Fatal errors stage no
workbench changes, and the dialog checks conversion/editor identity and always
releases its temporary EA. The synchronous boolean public API and SVG-as-image
path remain intact. No fork change, new scene contract or icon product API.

The pinned baseline was captured before edits. All 51 source regressions pass,
including independent winding checks and dense outlines. The native macOS lane
imports all 1,982 actual registered Obsidian SVGs (1,935 Lucide-prefixed IDs),
verifies five supplied originals remain unchanged, and compares 19 cases on five
backgrounds. Main/popout command/EA insertion, edit/group/history/clipboard,
SVG/PNG export, save/reopen, SVG-as-image and plugin reload checks pass. The
strict error gate still fails on previously observed, unattributed ResizeObserver
notifications; no claim of harmlessness or origin is made. The full report keeps
those errors. Production/library builds, four bundle checks, 32 inherited image,
147 drop and 11 runner tests pass. Focused lint is clean; full lint retains 119
errors versus 120 at baseline. Madge is unavailable because the binary is absent.

The support matrix explicitly documents unsupported text/effects, group/object
compositing, stroke and viewport approximations. Curve fidelity increases point
counts and some import/export costs; the colored brain grew from 2,367 to 5,723
points and native element JSON from 122,810 to 250,725 bytes. Measured API time
grew from 32.4 to 113.2 ms in one run; this is not a paint/interaction benchmark.
The tested production main.js is 5,006,500 bytes, leaving 236,380 bytes below
the release target. Detailed corpus/hashes and measurements are recorded in
`docs/SVG_IMPORT_VALIDATION.md`; private samples/previews stay local.

Highest-probability remaining manual risks: native editing of decomposed complex
fills and cost when importing many curved files. Compare a supplied rocket and
brain on dark/transparent backgrounds, recolor fill/outline pieces, then resize,
rotate, Undo, save/reopen and export in main and popout windows. Adding a visible
stroke to a holed fill can expose bridge edges; edit the separate outline pieces.
Overlapping group opacity remains approximate. Windows/Linux, restored popouts,
cold application startup and physical mobile gestures require separate coverage.


### 2026-10-27 - Coordinate upstream PR #475 Mermaid 3/Pele

Fork merge `c63957aececa4886f75c4861bb9054251b0a09a5` (PR #475) adopts
converter 3/Pele, upstream bound-label metrics and CPU PNG export. The existing Extras Mermaid module now pins and advertises 3.0.0;
the plugin's exact-version gateway requires it. Remove Extras' obsolete Mermaid
engine override. Pele remains Extras-provided; no Obsidian 1.15 API is used.
Release versions and the plugin's exact fork dependency remain unchanged.

Preserve the host/public loaded/api contract and protocol 2. The fork copies
readonly image skeletons while retaining editable customData.mermaidText and
moves refreshAllArrows' midpoint flag to upstream's transient option argument.
The first declaration build caught both integration issues. The native local
handoff now checks real plugin producer/adapter/bridge types against generated
fork declarations, in addition to the installed-package prebuild check; this
prevents runtime-only copying from hiding another #472 declaration mismatch.

Seventy-three focused fork tests, the CPU canvas test, nineteen plugin
contract/bundle/runner tests, four actual Extras converter tests, and both
installed/local type-contract modes pass. Production and public-library builds
pass; development retains the same five existing CLI/view type warnings.
Extras production and API builds pass. Focused lint is clean. Production
main.js is 5,012,218 bytes, leaving 230,662 bytes below 5 MiB; the final rebuild
matches the native-tested SHA-256
343b6b7f28afac462d97731cca90e30e0ed04ab6dc7d24af36778b3941aff07d.

Windows Obsidian 1.14.5 in excalidraw-test passes core authoring/history/wheel/
grouped-link checks, the extended main/popout decoded-image and SVG/PNG export
matrix, and forty-one real-Extras Mermaid checks with the main renderer forced
offline. All twelve baseline diagram kinds convert; seven still emit images,
so source metadata remains required. Selected-source preview in both windows,
EA insertion, public loader shape and byte-preserving save/reopen pass. Error
collection and owned-fixture cleanup pass. Local reports are tmp/pr475-native-core,
tmp/pr475-native-popout and tmp/pr475-mermaid-native in this repository.

Full fork typecheck retains three baseline test diagnostics. Required
snapshot-update testing reports 81 passing/80 failing suites, 1,242 passing/
1,476 failing tests, 47 skipped, one todo and three errors. Generated snapshot
changes were restored from the merge index. The eight transform snapshot
failures reproduce on the exact pre-merge parent. No broad green suite is
claimed. The unrelated SVG corpus scenario could not run without TestAssets;
relevant image/export checks were rerun separately and passed.

Highest-probability remaining risk: complex existing Mermaid syntax/config and
label layout after changing engines. Edit saved native/image diagrams, submit
and cancel, retry invalid syntax, Undo/Redo, export and save/reopen in main and
restored popouts. Repeat bound-label align/resize/rebind with Markdown source.
Physical mobile, macOS/Linux and cold application restart remain separate
validation environments. The fork review dev-docs/Obsidian/pr-475-merge-review.md
records all 72 incoming paths, fingerprints, decisions and limitations.

This is an unpublished local-artifact integration checkpoint. Publish the next
fork and Extras releases, install the plugin's updated exact fork dependency,
and repeat published-byte verification before release. Companion source is
left local; no companion commit or package publication is performed.

### 2026-10-27 ? SVG follow-up checkpoints and CLI skill (#3018)

1. Reproduced CSS specificity overflow before fixing it. Replaced decimal weights
   with an ID/class/type tuple, retaining source-order ties and universal-selector
   behavior. All 53 tests and the production build passed at this checkpoint.
2. Reproduced missing compositing diagnostics for direct/nested translucent use
   expansion. Count emitted pieces around each referenced visit, preserving the
   current opacity approximation and reference cleanup. All 55 SVG tests, the
   production build and four bundle tests pass. Focused lint is clean; full lint
   is byte-for-byte unchanged at 119 baseline errors after its npm header.
3. Updated the CLI skill and focused SVG guide on its current
   cli-image-efficiency branch. Documented workbench-only boolean conversion,
   explicit grouping/insertion/save, representation costs/limits and installed
   release discovery. The trusted script schema has no caller-supplied revision
   guard; its startup checks do not imply transactionality. All 25 offline CLI
   tests and frontmatter/relative-link checks pass. The Python skill validator
   could not load PyYAML; frontmatter was checked with the existing Node js-yaml.

Windows native SVG lane: passed with Node 22.22.3, Obsidian 1.14.5, installed
component 0.18.145 artifact hashes recorded in docs/SVG_IMPORT_VALIDATION.md.
All 1,992 icon conversions, five unchanged supplied SVGs, 95 comparisons,
main/fresh-popout editor checks, reload, clean JavaScript-error gate and cleanup
pass. Source/current brain and project rocket PNGs inspected. main.js is
5,012,500 bytes, with 230,380 bytes below the release target. Local report:
excalidraw-obsidian-PlL0Xr/report.json. No published-tarball provenance inferred
from this installed-package run; earlier integration copied local artifacts.

Highest-probability remaining risk: overlapping opacity remains an approximation,
and dense sampled SVGs can be expensive to edit. Check the new CSS/use examples
in main and restored popouts, dense SVG edits on physical mobile, and published
component bytes before release. Cold restart, Linux, macOS retest and physical
resize/rotate/touch remain separate gates; the clean Windows result does not
resolve the historical macOS ResizeObserver notification.

### 2026-10-27 - Native Lucide insertion (#3019)

1. Added one atomic installed-icon constructor and the synchronous view-free
   EA method. Prepare viewport, color, sampling, style and a fresh outer group
   before appending. Seven focused tests cover real conversion, aspect/padding,
   final stroke width, fresh IDs and unchanged unrelated workbench/style/assets
   on failure. Production and public-library builds pass; API suggester and
   maintained reference documents include the new method and types.
2. Added the reusable component-owned sidepanel and stable command, plus the
   minimal shared fork image-menu action. Host protocol 3 forwards an initiating
   editor ID without retaining a current view. Match live view/file/API/document
   identities before publication and save; selection uses standard native
   history. Seven current fork host tests, artifact/declaration build, generated
   plugin contract checks and the 237-path customization inventory pass.
3. Added paginated native discovery, create.icons and apply lucide staging with
   groupMap handles, collision checks and aggregate geometry budgets. All 38
   CLI/constructor tests pass. Updated the existing cli-image-efficiency skill
   branch, installed-capability guidance and request example; 25 offline checks
   and frontmatter/31 relative links/example validation from outside the bundle
   pass. No secondary drawing engine or schema copy was introduced.
4. Final Windows Obsidian 1.14.5 combined Lucide/SVG/native-CLI run passes in
   excalidraw-test, including scoped fresh-popout insertion, stale-target refusal,
   single Undo/Redo, plugin reload, JavaScript errors and cleanup. Attempted all
   1,935 installed Lucide names at three presets: 5,802 successful constructions;
   installed save-off is refused for out-of-viewBox geometry at each size.
   Inspected picker and preset PNGs. All 55 SVG, four bundle and 11 runner tests
   pass; production main.js is 5,028,698 bytes. Full plugin lint retains 119
   baseline errors; fork typecheck retains four baseline test errors. Madge is
   unavailable; hosted CodeScanner remains pending. Full evidence and hashes:
   docs/LUCIDE_ICON_VALIDATION.md, report excalidraw-obsidian-uvQpEQ/report.json.

An early probe raced the empty popout's document move and reached a retiring
editor. The final probe waits for the destination document before loading the
drawing; no general migration fix is claimed. Highest-probability remaining
risk is target/focus ownership during switches and restored-popout migration.
Repeat command/menu insertion, close/reopen, save and dense-icon edits after
cold restart, on macOS/Linux and with physical mobile touch/scrolling. Normal
group stroke resizing remains unchanged. Publish protocol-3 component bytes,
install the next exact dependency/lockfile and repeat release gates before
calling this a durable plugin handoff. No commits, pushes or publication made.

### 2026-10-28 - Review and simplify Lucide insertion (#3019)

Reviewed the shared constructor, EA and CLI staging, typed host/menu boundary,
picker lifecycle, focus/migration, history and persistence. Replaced per-page
Components and thumbnail listeners with one grid listener; removed the unused
component field and repeated writable check. Reused the existing occupied-ID
array instead of rebuilding a Set per icon. Collapsed the duplicate optional
template-sync branch. No broad refactor or fork source changes were needed.

All 38 CLI/EA, 55 SVG and four bundle tests pass, as do 25 companion CLI tests,
focused lint, generator/probe syntax and generated paired-fork type contracts.
Production and public-library outputs build with the documented installed-type
warning. Native Windows report excalidraw-obsidian-enKChi passes Lucide/native
CLI, including new paging and nested SVG/label clicks, history, popout insertion,
stale-target refusal, JavaScript errors and cleanup. Current main.js is 5,028,518
bytes. Retained the earlier SVG native corpus evidence; it was not rerun here.

No further correctness defects found in this review. The installed 0.18.145
contract still fails without the local generated-fork override, confirming the
remaining merge dependency: publish/install protocol 3 and update the exact
plugin dependency/lockfile before the normal build/native handoff. No merge,
commit, publication, version bump or dependency update was performed.

Highest-probability manual risk remains target/focus ownership during window
migration. Repeat main/restored-popout switches and close/reopen after cold
restart, with dense icon edits and actual touch/scrolling on physical mobile.
macOS/Linux and hosted CodeScanner remain separate gates. See
docs/LUCIDE_ICON_VALIDATION.md for exact review scope, checks and artifact hash.

### 2026-10-28 - Authorized paired source merge (#3019)

After reviewing the implementation and the image-menu fork requirement, the
maintainer explicitly authorized commit, push and merge of the fork and plugin
source. This supersedes the review's dependency requirement for merging this
intermediate checkpoint. The maintainer will bump/publish the fork and advance
the plugin dependency later after accumulating other changes. Preserve protocol
3 and fail-fast checks; do not add an old-protocol fallback or change versions,
dependencies or lockfiles. Published-package verification remains a release gate.
The CLI skill stays on its existing cli-image-efficiency branch for later release.

### 2026-10-28 - Nested-split fullscreen (#2743, PR #3020)

Reproduced an outer mod-root split being hidden in a native lower-right drawing:
the drawing became 0x0. Seven structural regressions cover depth 0-3, missing
controls, owned-class restoration, unchanged inline styles, repeated toggles,
another drawing/window and cleanup after document migration. Walk the complete
ancestor path and hide only surrounding sibling panes; retain one owner per
document and restore only classes added by that operation. Temporary CSS classes
replace destructive inline margin/padding writes. Native Windows Obsidian 1.14.5
report excalidraw-obsidian-pFgYJY expands 958x641 to 2560x1438 and restores the exact
starting bounds; focused lint passes. Native screenshots record before/after.
Canvas preview sizing already passes the six tested mode/immersive combinations;
no MarkdownPostProcessor or image-cache change is justified by those measurements.
Highest-probability remaining risk: restored/popout layout transitions. Repeat
deep splits, a second drawing, close while fullscreen and physical mobile; hosted
CodeScanner and other desktop platforms remain separate validation environments.

### 2026-10-28 - Template workflow (#2649, PR #3020)

Baseline native report excalidraw-obsidian-pFgYJY displays identical filenames
and Escape creates a drawing plus its target folder. Source regressions also
fail on folder creation before content resolution and creation after cancellation.
Added a dedicated FuzzySuggestModal with template/blank/cancel results and relative
folder labels; empty-query ordering selects blank first. Shared link-prompt
cancellation is unchanged. Public getBlankDrawing preserves its string contract
and legacy script dismissal fallback, while internal prepareDrawing exposes
cancellation to UI callers. New/open/embed, annotation, note conversion and
NewFileActions resolve before their creation side effects; explicit initData and
zero/single-template automatic behavior remain unchanged.

Five source tests cover chooser lifecycle (including close-before-selection),
path labels, folder/leaf side effects and theme/compatibility/compression cases.
Native excalidraw-obsidian-VNplNN verifies explicit blank, filtered Beta selection,
Escape/outside cancellation, unchanged note on embed cancellation, zero/single
templates, legacy and explicit initialization plus native CLI authoring. Focused
lint is clean; full lint retains 119 baseline errors. Added the blank label to all
five maintained locales. Highest-probability remaining risk: uncommon callers
that open nested dialogs; repeat annotation/NewFileActions interactively and
check physical mobile focus/touch. Final combined native evidence is recorded in
docs/WORKFLOW_FIXES_VALIDATION.md; no scene/dependency/version changes are needed.

### 2026-10-28 - Combined workflow validation and Canvas disposition (#3020)

Final Windows report excalidraw-obsidian-uhyar0 passes workflow-specific checks,
native CLI authoring, 18 embed-recovery assertions, the strict JavaScript-error
gate and fixture cleanup. Quarter/eighth/main/popout fullscreen, repeated toggles,
ownership transfer and close-time restoration pass. Actual folder-menu action,
filtered duplicate template selection, explicit blank, Escape/outside dismissal,
embed/convert cancellation, zero/single templates, legacy and explicit initData
pass. Twelve focused workflow, 20 Markdown embed, four drawing-load, 11 runner
and four bundle tests pass. Focused lint is clean; full lint retains 119 baseline
errors. Production/library output and generated paired-fork contracts pass with
the inherited installed-type warning. main.js is 5,029,444 bytes.

Investigated #2729 without altering MarkdownPostProcessor or image caching. All
six preview/immersive combinations scale wide nodes correctly and independently;
a tall preview clips in SVG/SVG-as-image/PNG alike. This does not reproduce the
reported SVG-only failure. Per the handoff, leave that item unconfirmed and keep
the issue open instead of applying the suggested unverified patch. Local review
screenshots and the report are in tmp/pr3020-validation. Early probe failures
and readiness/menu corrections are recorded in docs/WORKFLOW_FIXES_VALIDATION.md;
no broad lifecycle fix or error suppression was added. Cold/restored popouts,
annotation/NewFileActions, physical mobile, macOS/Linux and hosted CodeScanner
remain manual gates. PR stays draft; no issue closure or external-repo changes.

### 2026-10-28 - Automated coverage baseline and portable contract (#3022)

Merged #3020 after maintainer authorization and closed #2743/#2649 with PR
references; #2729 remains open. Reconciled the existing #3022 branch with master.
Recorded initial plugin/fork/Extras test/build/type/lint results, including
ignored historical fork discovery and unresolved inherited failures. Added
schema-2 artifact/report validation, immutable snapshots, shared application
session exclusion, a deterministic synthetic corpus, guarded owned-vault
provision/reset, source-linked surface inventory and aggregate Node discovery.
All 365 current fast tests pass; a separate 36-test whole-module coverage run
records 261 unexecuted production modules rather than crediting VM copies.
Package lease/adapter rollback and settings serialization/recovery tests execute
whole production modules. No production feature change or release claim.
Highest risks for the next checkpoint: registration/staging in a fresh vault,
inherited hook identity/timing, and cancellation before native teardown. Test
main/new/restored popouts and actual mobile emulation independently; physical
mobile, legacy hosts and other operating systems remain separate evidence.

### 2026-10-28 - Source, persistence and native lifecycle coverage (#3022)

Added whole-module persistence/snapshot/save/scene-file tests, stable discovery,
source-map-aware c8 ratchets, JSON/JUnit/human evidence, an owned debugger and
bounded async native work/cleanup. An unexpected autosave rejection now clears
the busy flag and logs the error; its regression failed before and passes after.
Focused lint and the production build pass. Native UUID-owned tests cover three
formats, backups, external writes, failed saves/retry, rename/delete, split and
fullscreen, both dirty migrations, fresh popout/survivor and plugin reload.
Real Extras MathJax/Mermaid and PDF text/media-box/pixel checks pass. Fork-owned
79 tests and ten real-browser checks pass; inherited 380 failures/47 pending/one
todo remain visible. Source coverage uses c8 because Node's query-import merger
produced inconsistent denominators; repeated source ratchets pass. Test work
remains in progress: full feature registry, package consumers, breakpoint/device extensions,
soak and CI are not yet accepted. First-attempt failures and guarded recovery
evidence are retained outside Git.
Highest-risk follow-up: cancellation while a popout is destroyed, workspace
restoration across actual mobile-mode reloads, and delayed deletion callbacks.
Validate main/new/restored popouts, phone/tablet orientation and theme changes;
macOS/Linux, minimum hosts and physical Android/iOS remain separate gates.

### 2026-10-28 - Core features, frozen producers and device boundaries (#3022)

Added immutable three-repository production/declaration staging, companion byte/path negative controls, per-scenario owned drawings and settle-before-cleanup adapters for legacy probes. Fork checkpoint d04bc1a6 and Extras e37c06fe are pushed independently. Plugin fast discovery passes 414 tests in 42 files; source ratchets pass 59 whole-module tests. Forty native device/breakpoint cases pass. Direct EA shapes/bindings/groups/frames/bound text, isolated edits, image data, SVG import, decoded exports and disposal pass; trusted toolbar/history/custom highlighter/laser cases and six 1000-element reopen cycles also pass cleanly.

All twelve broader native functional scenarios passed on frozen bytes, but that overall diagnostic failed with illegal-access teardown exceptions and two post-delete ENOENT errors. Native Vault-delete retirement fixes the cleanup sequence; a subsequent stability/text/link run has zero errors. Full repeat is pending. Electron 43.3.0 matches a known teardown defect fixed in 43.5.0; this is a host-cause hypothesis until confirmed on a fixed host. No broad error filtering or production teardown workaround was added. Fault-injection notices now dismiss only the exact UUID-owned failed-write notification.

Maintainer direction narrows this PR to core Excalidraw and ExcalidrawAutomate. Removed the exploratory maintained-script scenario from the suite; ea-scripts remains the owner of script-specific tests. Added a source/fixture/test-linked P01-P12 registry with remaining obligations, hosted portable CI and manual exact-SHA isolated-native CI. Neither inventory nor CI configuration is represented as executed behavioral evidence.

Highest-risk follow-up: repeat native main/popout teardown and deletion with the clean-error gate, verify pen state after switching tools and after reload, and run the bounded soak. Main-window and fresh/moved popout workflows need separate checks; macOS/Linux and physical Android/iOS remain separate platform gates. Do not restart the shared application to substitute for an isolated cold-start test.

### 2026-10-28 - Core import, restart guard and acceptance audit (#3022)

Expanded core coverage to direct EA PDF references and decoded pixels, trusted eraser/undo, ten portable local-server URL/import/link/embed cases and five real internal-file payload cases. Specific maintained scripts remain outside scope. The native error negative control is maintained and passes. Parent cancellation now reaches legacy loops; failed cleanup retains recovery ownership. An initial drop driver stalled after native work settled because its HTTP server retained connections. Only the verified owned Node driver was stopped, the exact root/debugger were recovered, the failure was preserved, and explicit server connection teardown passes the repeated native run.

Added guarded fresh-plugin manifest discovery, an isolated cold-start driver with changed main-process identity and durability assertions, schema-linked source/fixture/feature obligations, clean package-evidence adapters and a strict acceptance auditor. Cold-start driver guards pass; this shared session reports blocked before any CLI mutation. Actual isolated restart remains unvalidated. Native source identities are rechecked at completion, device evidence records runtime/fixture/artifact identities, and restoration checks normal/current bounds as well as mode/theme/preferences.

424 fast tests in 45 files pass. The reviewed-code Linux hosted workflow and Extras validation/build/CodeQL workflows pass. Fork-owned source/coverage and both packed consumers pass again at their pushed commits. The current inherited fork run remains 2264 passing, 380 failing, 47 pending and one todo; its console also reports 37 unhandled errors. No snapshots or expectations were accepted. Final exact-source native/device/soak and source-coverage refresh is pending this checkpoint commit.

Highest-risk follow-up: verify window bounds restoration across emulation reloads, repeat the complete core native profile with error capture, and confirm popout teardown on an Electron host containing the upstream fix. Main and new/moved/restored popouts are separate checks. macOS/Linux, minimum/legacy Obsidian and physical Android/iOS remain release matrix limits; the shared application must not be used for cold restart.

### 2026-10-28 - Final exact-source core test evidence (#3022)

Completed available verification at clean code checkpoint eb616f363e7da356e3e848d26b4ded859948451b with clean fork d04bc1a6 and Extras e37c06fe. 424 discovered fast cases and 59 whole-module source cases/ratchets pass. All 18 core native functional scenarios pass, including the direct EA, trusted eraser/highlighter/laser and PDF/drop additions. All 40 device/breakpoint cases pass with exact runtime/fixture/artifact metadata and verified current/normal bounds restoration. The 25-cycle 1000-element native soak and maintained actual unhandled-error negative control pass with zero unexpected errors and clean owned cleanup. Source-stability checks pass. Hosted Linux portable CI passes, including clean packed consumers.

Overall acceptance deliberately remains failed: the inherited fork lane retains 380 failures, 47 pending and one todo, with 37 console-reported unhandled errors; the full native run captures 12 primitive illegal-access exceptions during popout teardown; isolated cold start is blocked before CLI mutation. The audit accounts for 3341 canonical cases with zero missing required cases, suites, gates or producer/source mismatches. Whole-module source coverage transparently lists 235 plugin runtime modules not executed by that layer; native and built-browser evidence is separate.

Removed the obsolete plan-only handoff after transferring maintenance rules, source/fixture/case obligations, report contracts, commands and acceptance limits to the permanent testing guide/registry/checkpoint record. These follow-up documentation changes do not alter the tested runtime code. Companion draft descriptions now describe implementation outcomes, not agent planning. No PR merge, publication, release bump or dependency-pin update is authorized for this testing checkpoint.

Risk-based follow-up: confirm popout teardown on an Electron host containing the upstream fix; execute the guarded whole-app restart on a genuinely isolated owned session; retain separate minimum/legacy host, macOS/Linux and physical Android/iOS checks. The emulator proves measured layouts/input and per-case error capture after readiness, not physical tablet/stylus behavior or a continuous startup exception stream. Review inherited library picker/search and other failed expectations without accepting snapshots or weakening their oracle.

### 2026-10-28 - Current-product regression correction (#3022)

Restored ordinary production and library builds without the test-only type override. Contract tests no longer run as prebuild. Build and test resolution share generated local fork types only for a four-artifact byte-matched handoff; published dependency/version remains deferred by the maintainer. Added a repeatable independent regression command with strict source identity, required native CLI/EA cases, error/cleanup and coverage gates. Historical upstream compatibility is an optional audit rather than the accepted fork baseline; its 380 assertions have individual review records. Removed inherited render/tool-clock adapters from the fork regression configuration and added fixture-backed source plus trusted built-browser guards around scheduled tools, library portals, selection/history and host metadata.

Production fixes already included remain in scope after evidence review, per maintainer direction. Native main-window authoring/persistence passes. A focused fresh-popout close reproduces three primitive illegal-access exceptions while functional migration/save/survivor assertions pass; cause and required disposition remain under review without a production workaround or exception filter. Full final repeat is pending.

Highest-risk follow-up: test a normal popout close with a live editor and distinguish host teardown from harness cleanup. Main/new/moved popouts need separate evidence; isolated cold restart and physical Android/iOS or other desktop operating systems remain separate environments. Tests must leave the ordinary build working.

### 2026-10-28 - Private React scheduler popout trigger (#3022)

Within the maintainer-authorized 30-minute investigation, a controlled source-only change selects React's browser scheduler lexically inside the private payload. Original production scheduler: three illegal-access errors; browser scheduler: zero on two repeats; restoring original: the same three errors. The shipped-bootstrap negative control fails on original bytes and passes on corrected production/development bytes while host globals remain intact. Full corrected production native verification passes all 44 canonical functional cases plus 40 device/layout cases with zero unexpected exceptions, successful restoration/cleanup and stable producer identities. This changes no fork protocol, save ordering or view lifecycle code.

Development-mode dirty migration still reproduces three primitive illegal-access exceptions while functional/cleanup checks pass. Investigation stopped at 27 minutes; retain that residual for separate follow-up per maintainer direction, without filtering exceptions. The required regression now includes the complete production native/device profile. Two complete repeated regression runs are the remaining checkpoint validation.

Highest-risk follow-up: confirm private React scheduling on the maintainer's normal popout-close workflow, and keep development dirty migration visible. Windows production is validated; macOS/Linux, physical mobile and isolated app restart remain separate environments.

### 2026-10-28 - Repeated passing current-product baseline (#3022)

Two complete regression runs pass all 685 canonical cases: 434 plugin fast, 115 independent fork source, 18 fork built-browser, 30 Extras source, four Extras built-browser, 44 production native CLI/EA and 40 native device/layout cases. All three additional quality gates pass: plugin whole-module source coverage (59 cases), fork packed consumer and Extras packed consumer. Both runs have identical case IDs, fixture seed and production plugin bytes, zero unexpected native exceptions, successful cleanup and stable source identities. The second run used clean plugin 8d7f4ae4d1d72af3cd87f7d1151c27467b805c7b, fork 5340f04b1b9604ca6d18e478c8f3f2a96c1ac503 and Extras e37c06feff9fef48877f565328762433a676afcc. Raw evidence remains in `.test-work/reports/repair-regression-first` and `repair-regression-second`. The maintained intentional unhandled-error negative control also passes, proving real errors remain rejected.

Ordinary production and library builds pass without a test-only override. Production `main.js` is 5,029,887 bytes, leaving 212,993 bytes under the release ceiling. Hosted Linux portable regression, ordinary build/contracts and CodeQL pass at the plugin code checkpoint. The final follow-up changes only documentation and CI checkout references: fork e0cf824c6225d02f48b98c30c5b79d6ab8536c35 scopes legacy upstream web-app workflows to upstream; its independent regression remains required. Package versions and the deferred published dependency are unchanged.

The earlier failed acceptance records above are historical diagnostics, superseded for this task by the independent current-product baseline. Development-mode dirty popout migration still produces three illegal-access exceptions and remains a separate finding under the maintainer's 30-minute cap; no error filtering was added. Isolated cold restart, other native desktop operating systems and physical mobile remain separate environments.

Highest-risk manual check: close a fresh production drawing popout and move a dirty drawing back to main, then confirm the surviving editor saves normally. Repeat separately on macOS/Linux and physical mobile when those environments are available; desktop emulation does not establish native touch behavior.


### 2026-10-28 - Expanded acceptance and targeted PDF rollback (#3022, in progress)

Removed only the introduced PDF completion timeout and per-document export lock in Extras. The completion listener now owns the wait. Controlled-clock evidence proves print DOM, styles and the listener survive more than two minutes and remain until real completion; synchronous failure cleanup remains covered. All 29 Extras source cases pass. No other production behavior changes are authorized or introduced in this follow-up.

Added a fixed repository-local working-vault preparation entry point (`npm run test:native`), immutable configuration/fixtures and actual hash-verified plugin/Extras deployment. Repeated preparation applies live application/core-plugin settings as well as plugin settings, with canonical CLI/session checks and the shared lock. The first prepared build exists under `.test-work/vaults/excalidraw-auto-test/`; registration/trust still requires opening it once in Obsidian.

Defined 252 required behavioral cases across main, split, nested split, popout, emulated phone and tablet, plus 15 previously omitted popout drop cases. These cases are implemented but unexecuted: inventory, screenshots and the historical 685 cases do not satisfy them. Nine new fork image-restoration cases bring its independent suite to 124 passing source cases; no upstream tests were edited. Current source enumerators discover 187 settings, 24 frontmatter keys, 161 public EA entries, 76 commands and 14 hooks without inferring coverage.

Remaining gates: refresh current three-repository builds in the local vault, actual single native PDF output/decoded-page inspection, debug and run the expanded behavior matrix, two complete native runs, final accounting/production-diff review and existing PR updates. Native work must not use the historical desktop vault. Highest-risk validation: settings precedence and persistence, active Live Preview rendering, shared-image crops/refresh and trusted interactions across popout and emulated layouts. Physical touch and macOS/Linux need their own environments.


### 2026-10-28 - Clean portable checkpoint and native prerequisite (#3022)

Pushed the existing branches: plugin `d7d9a355efdf07fe1f47ded0f7e32f5c6b1225bf`, fork `6fc8f6b7176b93e098c75f3d8846c06c4cfb3106`, Extras `1cdcb7c425a9b80afdc7b39c88861143b4b85e58`. The clean matching portable aggregate passes all 633 canonical cases (35 new identities, 598 reused), the overlapping 73-case plugin source gate and both packed consumers. Fork inventory passes 263 reviewed paths. Source/runtime diff audit still permits only the PDF rollback. Test deadlines also preserve companion services when native work is unsettled.

A subsequent native-only assertion review removes a substituted PNG padding: every export row now uses its actual requested padding, compares SVG dimension changes against an independent padding control, and checks decoded PNG dimensions within integer pixel rounding. These strengthened assertions are syntax-checked but remain unexecuted. The required native denominator is 351 IDs, including seven actual plugin-command cases; all require fresh evidence.

The installed repository-local vault still awaits one-time Obsidian opening/trust/CLI registration. No native workflow, real PDF inspection or complete repeated native run is claimed. All three PRs remain draft and their bodies explain this unfinished state. Highest-risk checks remain active Live Preview, zero/false precedence, asynchronous source/crop updates and trusted command/EA targeting in popouts and phone/tablet emulation. Physical devices and other desktop operating systems remain separate environments.

### 2026-10-29 - Local-vault native execution and test-tooling corrections (#3022)

The maintainer completed local-vault registration/trust. A fresh real plugin?Extras
PDF passed completion, cleanup, PDF.js text/page/pixel checks and independent
visual inspection (10,610 bytes, one 288 x 216 pt page). The initial occluded-display
render deadline remains failed evidence; test PDF decoding now uses print intent.
The plugin fast suite passes 462 cases. The current denominator is 258 behavioral
cases and 357 native cases overall, including the accepted frame-padding policy.

Corrected test-only metadata readiness, supported EA zoom use, opacity-aware
pixel assertions, visible Markdown-root selection, individual wheel completion,
command labels/shortcut badges, wrapped-link hit targets and native console-object
inspection. Renderer scheduling and focus emulation are scoped and recorded.
Desktop execution exposed the already-known destroyed-popout promise hazard;
recovery and failed evidence are retained. Behavior cleanup now uses the existing
lifecycle close-window pattern. A focused eight-case split/popout run passes
business assertions and cleanup but fails the ResizeObserver error gate. No
errors were filtered. Plain PDF TFile input and Helvetica Markdown-image diagnostics
are reported for maintainer classification. Production-diff audit still permits
only the Extras PDF timeout/lock rollback; plugin/fork runtime is unchanged.

Remaining: complete mobile/core workflows, fresh full portable verification, two
complete matching-build native passes, final evidence/counts and PR updates. The
highest-risk checks are trusted palette/shortcuts and actual embed/settings flows
in narrow/mobile panes, plus popout teardown and error-free surviving-editor saves.
Physical devices and macOS/Linux remain separate environments.

### 2026-10-29 ? Broad desktop run and closed-window guard (#3022)

The clean b8b22739 run retained all 172 desktop case records: 171 passed; the
nested-split context-menu test exhausted its three empty-space candidates.
Cleanup then failed on an already-destroyed view whose document.defaultView was
null. The task genuinely completed with failed cleanup; exact owned paths were
recovered under the shared lock and the baseline restored without a renderer
reload. The strict overall run remains failed; the final error gate was not
reached. The next test-only checkpoint scans a larger grid of actual empty canvas
points, verifies an already-destroyed window has no live editor, and uses the
existing close-window pattern in the newly required popout drop variants too.
No runtime source changes. Highest-risk validation remains nested-split input,
final-popout teardown, all drop variants, and phone/tablet feature workflows.

### 2026-10-29 - Approved plain-PDF and system-font fixes (#3022/#477)

The maintainer confirmed both native findings are defects and requested immediate
fixes. Added optional access for the absent PDF crop reference so the existing
page-1 default can render; five actual-method simulations pass, including explicit
page/crop preservation and the original-failure negative control. The fork font
CSS helper now skips metadata.local, matching existing font registration; local
no-fetch and bundled-content regressions bring its independent suite to 127 passes.
Fork artifact/declarations and full typecheck pass; focused plugin/fork lint pass.
Broad plugin lint retains 119 unrelated baseline diagnostics. The exact-patch
production audit includes only these two fixes/release notes and the PDF rollback.
Native embeds again use plain PDFs and Helvetica. Behavior cleanup now retires all
owned tabs in each shared popout before window closure and waits for actual API
teardown. Remaining highest-risk checks are the multi-drawing popout, valid
PDF/Helvetica decoded output and mobile interaction/settings/embed workflows.

### 2026-10-29 - Native approved-fix confirmation and strict device error evidence (#3022)

The clean e3f421b3/053a3b9f9/1cdcb7c popout build passes all five focused business
workflows and owned cleanup. A plain PDF TFile decodes its page-1 blue content
(800 x 640, 102270 blue pixels); Helvetica Markdown frontmatter renders without
the former empty-source fetch diagnostic. The overall run correctly fails on
ResizeObserver window errors. Those errors are not suppressed or classified as
accepted behavior. Added workflow-phase window-error evidence, per-device CLI
error gates and continued evidence only after settled device profiles. Actual
phone/tablet editor classification and fullscreen restoration are required.
Popout drop cleanup now detaches owned tabs and waits for API teardown. The next
complete run covers all core/mobile/drop obligations; two complete passes remain
required. Most likely remaining failures are native layout errors and context-
specific interaction assumptions; no further production edits are authorized.

### 2026-10-29 - Remove test-induced focus loop and enable required Canvas

The full current build passes 172 desktop case assertions plus lifecycle (5),
real Extras (3) and data integrity (7). Canvas coverage exposed an omitted core
plugin in the seed; added Canvas to deterministic activation and asserted it
before any .canvas opening. Recovered exact owned paths/markers after the failed
workflow. The persistent ResizeObserver error was reproduced with both community
runtimes unloaded; explicit CDP focus emulation triggers it, while ordinary
debugger attachment does not. Removed that unnecessary tooling and reopened only
the verified local vault after settling all work. Fresh renderer baseline: zero
errors, both plugins loaded, Canvas enabled. Added an error-free startup gate;
no filtering or additional production edits. Portable CI passes all 645 cases,
with only a subsequent artifact-finalization ECONNRESET failure. Remaining risks
are old core-case integration assumptions and phone/tablet feature workflows;
complete error/cleanup-gated runs must still pass twice.

### 2026-10-29 - Correct mobile CLI transport and capture Canvas renderer evidence

The ordinary-focus desktop matrix passes all 172 cases with zero window errors.
Lifecycle, real PDF/MathJax/Mermaid, and data integrity pass. Canvas nodes now load
but their drawing previews are empty; added a passive, owned-path-only Markdown
postprocessor observer and retained failed-task observations for diagnosis.
Phone tests reached the CLI workflow and exposed a harness assumption: native
command registration is desktop-only; public EA.executeCLI remains supported on
mobile. The same atomic read/apply assertions now use that in-process API there,
with nativeCLI=false verified and evidenceKind distinguishing transport. No cases
were removed. Native CLI transport has five applicable cases, not seven; the two
mobile protocol cases remain in the required matrix. Device error notifications
remain strict pending maintainer classification; no production changes.

- 2026-10-29 (#3022): Applied maintainer-approved exact browser diagnostic policy
  only in native tooling, with bounded idle/geometry checks and failure controls.
  Corrected workflow popout teardown and explicit main-window Canvas targeting;
  preview/resize assertions retained. Production diff remains unchanged. Focused
  and complete repeated native validation pending. Highest-risk checks: Canvas
  previews/independent resizing, popout teardown, mobile targeting and save/reopen;
  physical mobile and other desktop OSes remain separate environments.

- 2026-10-29 (#3022): Verified deterministic 22-file seed/workspace baseline,
  all 59 independent core cases plus focused nested-pane input, all 15 popout drop
  variants, real PDF output and two native negative controls. Fresh portable gate:
  650 canonical cases, 52 new / 598 reused. Published sanitized checkpoint evidence
  and manifests. Full acceptance remains incomplete pending the explicit F17 mobile
  focus decision and two complete native repeats. Production remains within the
  accepted scope. Full native CLI accounting is six cases including Lucide;
  phone/tablet EA protocol cases remain separate. Highest-risk next checks are
  mobile embedded-note focus and fresh complete matrix/cleanup repeats.

- 2026-10-29 (#3022): Implemented the explicitly approved internal Canvas-node
  `focus: false` correction. Four actual-method regressions pass, including the
  old-path negative control and preservation of explicit editing activation.
  Retained all `patchMobileView` visibility handling. The exact production-diff
  audit now permits only this additional flag/type and release note. Highest-risk
  validation is phone/tablet embedded Markdown loading and deliberate editing;
  desktop/popout embedding remains in the complete native repeats. Physical mobile
  touch behavior remains a separate validation environment.

- 2026-10-29 (#3022): Confirmed the approved focus correction natively in the
  isolated phone embedding case at clean plugin 38bf80fb, with no window errors,
  rendering/save/reopen assertions and device/baseline restoration passing. Fresh
  portable gate passes 654 canonical cases (56 new / 598 reused); hosted checks
  pass. Stopped the subsequent full native attempt for maintainer foreground use,
  preserved its input failures, settled owned work and restored the test vault.
  Published sanitized focused evidence. Two full matching-build repeats remain
  unfinished; rerun unchanged input assertions with exclusive access. No further
  production changes. Highest-risk next checks remain complete phone/tablet and
  popout workflows; physical touch and other desktop OSes remain separate.

- 2026-10-29 (#3022): Exclusive unchanged rerun passes all 16 text-history variants
  and the first trusted desktop-pointer profile. Full attempt at 9c08d814 passes
  all 258 behavior cases and 40 device/layout cases, but stability cycle 3 times
  out and strict capture records eight illegal-access exceptions plus one host
  onDelete parent-null exception. Cleanup/restoration and negative controls pass;
  acceptance remains zero of two. Corrected the demonstrated test-only file-delete
  cleanup race with an actual-function regression, and added passive load-state
  evidence/focused stability selection. No production changes or gate waivers.
  Highest-risk next checks are the large-scene reopen timeout and real popout
  teardown exceptions; fresh full matching-build repeats remain required.

- 2026-10-29 (#3022): Final checkpoint 098e6ee1 passes 655 portable cases and
  source/package gates. Focused corrected popout-drop/stability passes all six
  large-scene cycles with no unexpected errors. The following full attempt passes
  all 258 behavior and 40 device cases but aborts at the text-history button; four
  primitive illegal-access exceptions occur during dirty popout-to-main migration.
  There are 336 required passes and 21 missing identities, not a full pass. Retained
  both failed full attempts, raw error/idle data and exact source/artifact hashes
  in accessible summaries. Production diff from reviewed 9c08d814 is empty and
  the exact accepted-scope audit passes. Restored the installed vault; stopped UI
  work and left all PRs draft. Highest-risk next checks are exact text-action DOM
  readiness and migration on an approved host containing the related Electron
  fix; physical touch and other native desktop OSes remain separate validation.

- 2026-10-29 (#3022): Verified clean reviewed heads f240fb86 / 053a3b9 / 1cdcb7c
  and exclusive foreground access. Added read-only text-history snapshots for
  exact variant/action, owning window, active target/layout, control state and
  actual owning-App stack lengths. The immediate control check and every text/
  history assertion remain unchanged. Failure-only passive samples observe late
  readiness without retrying input or turning failure into success. Two offline
  diagnostics tests and the unchanged production build pass. Focused prefix
  reproduction, migration comparison and large-scene sequence diagnosis remain
  in progress; production behavior and the PDF rollback remain untouched.

- 2026-10-29 (#3022): Prefix reproduction at 65f63a30 identifies raw/button/wikilink
  second undo consuming an enabled, visible control's real history entry without
  restoring text. The isolated legacy setup then proves every raw variant leaves
  the view raw while its data model remains parsed. Corrected only test setup to
  await the normal save/reload mode transition before clearing the next fixture;
  two regressions enforce synchronization and ordering. Added bounded read-only
  delta/model evidence and a focused ordinary-host-tab-drag migration control;
  it is explicitly synthetic and outside full-profile coverage. Every original
  text/history, migration and cleanup assertion remains. Production and PDF
  rollback unchanged. Next risk checks: full predecessor text sequence, both
  migration routes and all six large-scene cycles before complete repeats.

- 2026-10-29 (#3022): Clean e4a36a6b migration controls both pass with no
  exceptions. The full-predecessor core sequence passes all 16 text variants and
  all six 1000-element cycles, preserving every original assertion and deadline.
  The subsequent full attempt fails the unchanged idle gate: roughly 60 exact
  browser notifications per second start at web drop and persist through desktop
  cleanup despite stable sampled pane geometry. All 258 behavioral obligations
  execute; the run is not an acceptance pass. Desktop raw-event retrieval exceeds
  the CLI buffer, leaving counts/idle samples and CLI tail but incomplete raw
  payloads. Added finite snapshot pagination with an over-4-MB regression and
  guaranteed device observer disposal on capture errors. No observer is patched,
  excluded or silenced. Baseline restoration and native negative controls pass.
  Next check: focused storm reproduction with complete raw evidence; no second
  full retry until this strict blocker is understood. Production remains exact.

- 2026-10-29 (#3022): Post-run baseline is usable and a two-second passive
  no-input/no-layout-sampling/no-debugger observation records no notifications.
  The failed desktop sequence retained an open Markdown-image sidepanel. Added
  read-only active-owner/grace/save snapshots around its existing close/save/
  retirement steps to distinguish pending native cleanup from a product loop.
  Existing delays, actions, assertions and deadlines remain unchanged pending
  evidence. Focused image/web-drop predecessor reproduction is next.

- 2026-10-29 (#3022): Read-only native evidence at 4199a3dd proves the crop
  helper retires its drawing with a live Markdown-image owner; the non-crop
  helper's 100-ms sample has already released ownership. Replaced only this
  test overlap with bounded ownership/persistence completion, including error
  cleanup and a preserve-unsettled-work deadline regression. Existing geometry,
  crop, save/reopen/export assertions remain. Both migration routes after the
  full desktop predecessors pass, while the preceding reproduction captures
  four direct-route illegal-access exceptions. Cause remains intermittent and
  unproven. Added one bounded six-cycle host-only Markdown control with both
  community runtimes unloaded, outside acceptance coverage. No installer,
  production behavior, observer or diagnostic exclusion changed.

- 2026-10-29 (#3022): Final code checkpoint 9cb6c5eb passes 662 portable cases
  (64 new / 598 reused), source/package gates, production build and exact scope
  audit. Corrected core confirms owner release before retirement in both image
  cases, all 16 text variants and all six large-scene cycles; strict gates still
  fail a Lucide storm and Obsidian updateStatus/getZoomFactor popout-close error.
  Captured all 675 current window events. A no-input/no-debugger/no-layout-sampling
  control records 112 notifications in two seconds with both community runtimes
  unloaded; original trigger remains unproven. Retained evidence then reloaded
  only the verified, fully saved test-vault renderer for recovery, earning no
  acceptance credit. Baseline/plugins are restored and the passive sample is
  quiet. Published sanitized case results, raw payload references and checksums;
  both complete native repeats remain outstanding. Installer comparison is an
  explicit maintainer decision, not a presumed fix. Next risk checks are dirty
  migration and popout teardown on an approved host, Lucide idle, and two complete
  matching-build repeats; physical mobile and other native OSes remain separate.

- 2026-10-30 (#3022): Current-host core sequence captures eight Markdown
  verification failures: canvas pixel reads of vault-resource URLs lack CORS
  opt-in. Native default/anonymous/fetched-blob comparison proves identical
  resources decode correctly with CORS (PNG 4x2, two transparent/red/blue pixels;
  SVG 8216 red and 6718 blue pixels). Corrected only the verifier to request
  anonymous CORS before loading and create its canvas detached in the owning
  document. No security bypass or version branch. Missing-asset setup also
  deleted a source with its editor alive and required an incidental ENOENT log;
  one context recovered with zero logs. Retire the editor first and remove that
  error allowance, retaining all reference/recovery/pixel assertions and making
  every unexpected console error fail. Two actual-helper regressions pass.
  The first new-runtime run still has storms; no production change or exception
  waiver. Focused native confirmation precedes another full attempt.

- 2026-10-30 (#3022): At 9b2874ba, the first complete run passes all 357
  identities; the matching second run fails the Lucide idle gate and six
  subsequent desktop profiles after a 702-notification storm. Both runs pass
  all 258 behavioral obligations, text variants, six stability cycles and
  restoration. Added passive Lucide stage timestamps and exposed the existing
  legacy task's stage to error evidence; no action, assertion, timing threshold
  or production code changed. The isolated traced Lucide workflow passes with
  zero window errors. Next risk check is the same workflow after its desktop
  and core predecessors, then two fresh matching checkpoint repeats if resolved.

- 2026-10-30 (#3022): Traced ordered replay retains 16,879 exact notifications;
  sustained failure first appears during fresh-popout teardown, before Lucide.
  No unrelated exceptions. Isolated Lucide/lifecycle and a 43-popout-case prefix
  followed by lifecycle are clean apart from one settling notification. Empty
  popout observer controls do not support the suspected ownership fix. No
  production change or broadened error exclusion. Final portable passes 664
  cases (66 new / 598 reused); production audit passes. Published the historical
  matching full pair (357 pass, then 350 pass / seven fail), raw payloads and
  controls; acceptance remains incomplete. Restored installed vault is quiet.
  Next risk check: isolate retained state before fresh-popout teardown, then
  two fresh full matching-build passes after an evidenced resolution. Physical
  mobile and other native OSes still require separate validation.

- 2026-10-30 (#3022 reduction preparation): Verified the three reviewed heads
  and clean worktrees. Added opt-in passive context/lifecycle state evidence to
  compare settings hashes, layouts, active ownership, popouts, event slots and
  temporary scheduling. Default native execution, assertions and idle policy
  remain unchanged. Two offline controls verify no state/layout writes and
  preservation of original case failure and cleanup evidence. Build, 488 fast
  cases, inventory and production audit pass. Read-only baseline inspection
  succeeds; test vault is hidden/unfocused, with no roots/popouts/debugger and
  background throttling restored. Foreground confirmation is pending; no native
  input or reduction has started. Next risk check is ordered half-prefix native
  trials with matching artifacts and an instrumentation-off control. No cause or
  production fix is inferred; physical devices remain a separate environment.

- 2026-10-30 (#3022 initial reductions): Main/split -> lifecycle passes with
  zero notifications; nested-split/popout -> lifecycle passes with one settling
  notification. Artifacts match the prior complete pair; settings return exactly
  to baseline and roots/popouts retire. Their document visibility is hidden,
  unlike the historical visible failing prefix, so they are not matched proof
  against that failure. Ordinary native show/focus restores visible state in
  58 ms without emulation or reset. Also corrected the new passive reader's
  demonstrated Events/Component shape mismatch, retaining an offline failing
  then passing regression. Unknown internals are explicitly unavailable; owner
  scheduling and vault/metadata registrations are now recorded. Functional
  assertions, production and PDF code remain unchanged. Next risk check is the
  second-half prefix with the visible precondition, then ordered interaction
  reductions and instrumentation-off controls.

- 2026-10-30 (#3022 matched reductions): The visible nested/popout and then
  split/nested/popout prefixes pass. Exact original 172-case prefix plus
  lifecycle passes with state snapshots off (two settling notifications) and
  on (zero); all frozen artifact identities match. Corrected-reader settings
  and inspected registrations return to baseline, with expected layout/root/
  popout/scheduling cleanup. No stable failing subset is isolated. Final
  portable passes 666 (68 new / 598 reused), production audit passes, and
  restored installed vault is quiet. Retain historical failures and draft PRs;
  no new full native run or production/PDF/observer change. Explicit permission
  is pending for a proposed 30-minute diagnostic-only observer-lifetime trace.
  Next risk check is that approved ownership trace with matched controls,
  removal before acceptance, then two fresh full repeats only after resolution.

- 2026-10-30 (#3022 approved observer diagnostic): Completed live work within
  the 30-minute cap (10:21:04-10:49:39 UTC; deadline 10:51:04). Traced original
  prefix/lifecycle/Lucide passes; 2,331 observers, one settling notification,
  no recording errors. Removed interception and cleared captured wrappers by
  verified saved-baseline renderer-only recovery outside acceptance. A smaller
  no-workspace/no-popout iframe control, with both plugins unloaded, records
  0/62/0 notifications for none/main/iframe observer constructors over one second;
  own-observer disconnect stops it. Frameless adoption is quiet. All controls
  use unthrottled scheduling, so tooling/host responsibility and the original
  observer remain unproven. Published raw records, inert source archives,
  contaminated/aborted control limitations and native restoration checks. No
  production/PDF change or full acceptance retry. Proposed next risk check:
  bounded untraced scheduling true/false comparison with verified visibility;
  time-extension permission pending. Keep PRs draft until resolved and two fresh
  complete matching-build repeats pass. Physical-device limits remain unchanged.

- 2026-10-30 (#3022 untraced follow-up): Verified the minimal iframe ownership
  mechanism under normal and unthrottled scheduling in both orders (0/62/0,
  0/62/0, 0/62/0, 0/61/0), with actual visible/focused state and quiet own-observer
  cleanup. Host-only visible/hidden close controls are quiet. Fresh matching
  three-repository builds pass the ordered 172 desktop + five lifecycle + six
  saved/dirty close controls, 2,000-element saved/dirty/pending-save closes, all
  40 profiles and both 43-case mobile workflows, then desktop/lifecycle/Lucide
  replay (two settling events). Retained the first ignored wrapper's missing-
  status failure; no assertions weakened. Portable passes 666 (68 new / 598
  reused), production audit passes, installed baseline restored. No production,
  printing or maintained test-source change and no complete native acceptance
  retry. The original observer remains unidentified. Automatic approval review
  rejected renewed interception after the original exception expired; no command
  executed and no bypass attempted. Explicit approval for the full desktop/core
  diagnostic trace is pending. Next risk check is that ownership trace if
  authorized, then two fresh full repeats only after an evidenced resolution.

- 2026-10-30 (#3022 acceptance completion): Under the maintainer's instruction
  to proceed autonomously within PR scope, the full desktop/core ownership trace
  passes all 231 required identities, recording 3,511 observers/1,478 targets and
  two settling notifications, with no overflow or recording failures. Available
  closed-document observations have final zero-size delivery; the historical
  storm's exact observer remains unidentified. Removed the trace and cleared
  captured wrappers after the diagnostic; the matching untraced core also passes
  231/231. Both focused runs earn no complete acceptance credit. Then two normal
  `npm.cmd run test:native` repeats at plugin fd32ac68/fork 053a3b9/Extras 1cdcb7c
  pass 357/357 each: all 258 behavioral obligations, all 40 device profiles,
  six native CLI-bearing/two mobile EA CLI cases, cleanup/restoration and both
  negative controls. Artifact/config/seed hashes match, with no diagnostic hooks
  or reset between full repeats. One/two main-window transient notifications
  settle; profile captures are quiet. Final portable passes 666 (68 new/598
  reused), production audit passes, real single-PDF output is decoded and visually
  inspected, and the installed vault is restored/usable. Completion changes are
  documentation and inert evidence only; no production/PDF/threshold/upstream
  test/version change. Historical failures remain preserved. Review evidence is
  complete; highest remaining risk is intermittent observer recurrence, retained
  under the strict gate. Physical mobile, native macOS/Linux, real OS drag and
  isolated whole-app cold start remain separate validation environments.

- 2026-10-30 (approved parsed-link history fix): Reproduced the maintainer's
  shape/label/B sequence with real input: after undoing B and the text, five
  rectangles remain with zero undo depth. Removed only the ordinary parsed-link
  submission history reset; the fork already records raw/display/link values
  together. Four source regressions and all eight new plus 16 existing native
  text sequences pass, with strict errors, cleanup and baseline restoration.
  Retained the initial failed expectation about the editor's selection-only
  entry; explicitly verify that entry without skipping drawing edits. Updated
  the feature map, reviewed the new test inventory entry and scoped the exact
  production audit to this authorized patch. Touched production files introduce
  no lint diagnostics. Risk checks: replay the maintainer's sequence in the main
  window; separately exercise popout and physical mobile label editing. The
  earlier complete 357-case pair remains evidence for its frozen checkpoint,
  not for this later patch. Repeat portable/build checks before deployment.

- 2026-10-30 (link-history verification follow-up): The normal standalone fork
  browser suite exposed an independent setup error: pointer-clicking its already
  active Selection tool deliberately switches to Lasso. Passive state capture
  confirms the cause. Guard the redundant click in the fork-owned fixture;
  retain every grouping/deletion/history assertion. All 18 browser cases pass.
  The new history fix is deployed and ready; an unexpected deployment settings
  rewrite was recovered from the exact pre-reload backup and remains unassigned.
  No settings production fix, fork runtime change or printing change is included.

- 2026-10-30 (test-maintenance policy and settings incident assessment): Made
  test authoring and focused/PR-ready/release/upstream/Obsidian-alpha execution
  requirements explicit in all three agent guides; clarified automatic portable
  CI versus manually invoked native profiles. Read-only saved-evidence analysis
  identifies a defaults-like settings replacement. Isolated actual-manager code
  reproduces a save after destruction with null settings persisting an empty
  object. The original callback is not captured, so incident attribution remains
  a leading hypothesis. Recorded the combined custom-settings/unload/reload
  coverage gap in F34. No settings production changes or personal-vault reload
  experiments. Documentation/inventory checks apply to this checkpoint; the
  code-validation evidence remains the prior 670-case portable and focused
  native run. Highest next risk is a delayed settings save after plugin teardown;
  reproduce it in the repository-local vault before a separately approved fix.

- 2026-10-30 (authorized settings teardown fix): Committed the existing work
  first in plugin 2e378198, fork 22f05c1e7 and Extras 064faf1. Added per-manager
  retirement guards at save/load and asynchronous storage/recovery boundaries,
  invalid-snapshot protection and null checks for retired startup continuations.
  No new queue, timeout or storage migration. Eleven whole-module regressions
  pass; initial evidence retains eight failures before the fix. The repository-
  local native lifecycle run passes all five lifecycle cases, strict error gates,
  cleanup and baseline restoration, including non-default/unknown settings and
  retired-instance saves before/after replacement. Full portable validation
  passes 681 canonical cases with builds, source coverage and package/browser
  gates; native and portable plugin artifact hashes match. All three touched
  production files have zero lint diagnostics. The scoped production audit
  verifies the exact reviewed settings patch and preserves all earlier accepted
  changes. The original incident callback remains untraced; the reproduced unsafe
  path is closed. Main/popout behavior is covered; physical mobile reload and
  user-specific delayed startup callbacks remain separate risk checks. No new
  personal-vault deployment or reload was performed for this fix.

## Timer ownership and coding standards checkpoint — 2026-11-01

- Moved cross-cutting requirements from AGENTS.md and CONTRIBUTING.md into
  [CODING_STANDARDS.md](CODING_STANDARDS.md), preserving subsystem architecture and
  execution workflows in the entry guides. Added explicit timer ownership,
  cancellation, promise settlement, and post-await identity requirements.
- Moved the conversion fallback, sidepanel restore yield, migration delays, and
  Markdown embed debounce to main-window timers. Conversion teardown removes its
  listener and settles its wait; restored tabs stop launching scripts on close.
  Migration retains synchronous snapshot/unmount ordering and rejects retired
  destination leaves before continuing or reconstructing UI.
- Regression evidence: the same 14 new tests against an isolated HEAD-source
  snapshot produce eight assertion failures and six pending-promise cancellations;
  all 14 pass against the changed code. The combined affected embed, loader, save,
  and timer run passes 48/48; the whole-module source-coverage gate passes 95/95.
- Node 22.22.2 production and library builds, bundle syntax, and inventory checks
  pass. Touched-file lint has no new findings; ExcalidrawView retains its existing
  16 errors and the repository-wide lint command reports 118 existing errors.
  The existing TS2367 Lucide warning also remains. The 5,026,913-byte main.js is
  215,967 bytes below the release target.
- Full plugin tests with canonical TMPDIR=/private/tmp pass 513/517. Three existing
  acceptance/feature-map failures reference the absent companion file
  tests/obsidian/unit/coreRegression.test.tsx; the fourth is the unchanged host
  contract mismatch (plugin protocol 3 versus fork protocol 2). The portable
  aggregate stops at that contract gate after workspace and library builds.
  macOS's /var temporary-path alias caused additional harness failures in the
  initial run; the canonical temporary root resolves those without changing code
  or weakening path checks.
- npm install restored the already-declared 0.18.145 package from an installed
  0.18.144. No dependency or lockfile change remains. Both companion source trees
  remain clean. Production code introduces no new fork API.
- The native regression command builds, freezes and installs the exact workspace
  artifacts into the repository-local test vault, then exits with prerequisite
  status 2: Obsidian is not running with this vault opened/trusted and CLI enabled.
  Zero native runtime cases are claimed. No personal vault was used.
- Evidence: .test-work/reports/regression-f176f662-c429-4fbc-9c9b-61fe84ea0adb/,
  .test-work/reports/fast/report.json, .test-work/reports/coverage/report.json,
  and frozen combination-a5bea295-ef3a-457f-afc9-25ffc7dc8903. Subsequent edits
  to this record and the standards introduction are documentation-only; runtime
  source is unchanged from those builds and focused/source checks.
- Risk checks: highest risk is dirty drawing migration and concurrent Markdown
  editor teardown. Exercise main → popout and popout → main with an active same-file
  editor, rapidly close a destination popout, verify saved contents and released
  listeners/restore flags, and resize a Markdown preview after moving its view.
  Main-window, popout, plugin reload, and cold restoration need distinct coverage.
  Shared timer logic also needs physical Android/iOS smoke testing; desktop
  emulation and this macOS source run do not establish other OS/device behavior.

- PR #3028 integration, 2026-11-01: resolved documentation conflicts with current
  master by retaining its newer release-note editorial rules in CODING_STANDARDS.md.
  The maintainer requested immediate merge without waiting for CI or additional checks.

- PR #3033 optional ontology completion, 2026-11-03: keep the existing typed
  attachment, input-owned InlineLinkSuggester popup/scope and fork unchanged.
  K-Plex owns shared native/public matching and ordered physical candidates;
  Excalidraw owns wrapper/caret mutation and rejects stale provider/configuration
  selections. Balanced filename brackets retain their own closers. A linked
  source worktree shares only its verified primary checkout's marker-owned test
  vault, with both actual plugin builds frozen, hashed, enabled and restored.
  Focused acceptance passes 20 Windows Obsidian 1.14.5 native cases across
  main/popout and emulated phone/tablet, including input Undo/Redo, scripted IME,
  provider lifecycle, saved links and native Markdown insertion. Strict error
  gates/cleanup pass; earlier discovery, migration, seed-write and delayed-read
  failures remain recorded. Source helpers have whole-module protocol/bounds
  tests and the actual class covers subpaths, aliases and wrapper insertion.
  Final combined portable/full-native source and artifact identities belong to
  the coordinated PR handoff. Highest-risk manual follow-up: physical OS IME
  composition/Undo, physical mobile text entry, and macOS popout save/reopen;
  desktop emulation does not establish those platforms.

- Runtime compaction, 2026-11-20: created `perf/compact-plugin-runtime` and
  `perf/compact-obsidian-artifact` from clean plugin `73b631ab` and fork
  `0a93447eb`. The CJK checkpoint consumes the existing published registry and
  retains vault reads, five-file concurrency and document registration ownership.
  Archived the former 209 descriptors/range selections as test-only fixtures;
  ten whole-module cases and the production build pass (109,675 bytes saved).
  Risk-based acceptance: local CJK files must load through the same settings in
  main/popout documents, survive reload and remain usable offline; physical
  mobile font registration remains separate coverage. Private Chroma parser
  parity passes 1,670 inputs without changing the SVG/Lucide call surface; final
  integrated source/browser/native acceptance remains pending.

- Runtime compaction packaging checkpoint, 2026-11-20: exact WASM saves 209,060 bytes; shared locale keys save 40,024 while preserving named exports. Browser subset export/FontFace decoding passes in both artifacts. Native CJK pixel equivalence and real WASM subset output pass main/popout; initial lazy registration and diagnostic-array reporting test failures are retained, corrected without product changes. Combined bundle is 4,841,250 bytes. Final coordinated acceptance pending. Highest-risk follow-up is first-use offline CJK/text export after reload across main/popout and physical mobile; desktop emulation is separate evidence.

- Final runtime-compaction acceptance, 2026-11-20: full coordinated regression passes all 1,637 canonical cases (1,161 portable, 316 native core, 160 emulated-device cases). Production/development/library and component full/owned types, coverage, package consumers, exact build/deployment hashes, required identities, strict errors and cleanup pass. Four new native main/popout cases verify exact CJK pixels and valid smaller font subsets (1,136 versus 56,156 bytes); warm exports match. Main.js SHA-256 `61fc40f3ccbcc9f824f749b05f5547fadf03e0c02d0e8f193e1b87308144fd80`, 4,841,250 bytes, 377,322 saved. Baseline settings/fixtures restored and original automation-window bounds restored under lock. Source and artifact identities: sibling fork `dev-docs/Obsidian/runtime-compaction-results.json`; full report `.test-work/reports/regression-11104c08-9de2-4380-9781-1373c13eda4e/report.json`. Only acceptance documentation changes after the frozen run. Highest-risk manual checks remain local CJK offline after reload across main/popout, language switching and SVG/PDF text export; physical Android/iOS and other native desktop systems need their own smoke tests. No commit or publication; exact existing dependency/lockfile retained.

- Maintainer runtime-compaction acceptance, 2026-11-20: confirmed working on Obsidian mobile (device/OS unspecified) and authorized commit, push, PR creation and merge in plugin and component. This complements the 1,637-case automated run; it is separate from automated physical-device coverage. Version upgrades/publication remain with the maintainer. Implementation hashes and dependency/lockfile remain unchanged.

- Tools-panel styling, 2026-11-20: scope the existing five-button floating panel body to its parent width (`width: 100%; max-width: none`) instead of Excalidraw property-panel shrink-to-fit/cap. The original native run fails with 208 px versus 200 px; the corrected main/popout toolbar cases pass with matching edges before/after trusted collapse/expand, plus existing authoring/context-menu/undo/save behavior. CSS lint, feature-map source tests, inventory, fresh matching component/plugin builds and diff checks pass. Cleanup and settings/layout restoration pass. Original failure: `.test-work/reports/native-e51fd8ab-2552-4252-962a-43f4f9987daa/`; acceptance: `.test-work/reports/native-c090fb3c-364b-4670-9c8f-8511b2caea4d/`; compact record `.test-work/tools-panel-width/acceptance.json`. Final CSS newline cleanup produces identical three runtime artifact hashes. Maintainer Messages.ts edits were preserved byte-for-byte. Highest-risk manual follow-up is panel placement and five-button wrapping at nondefault UI scales on phone/tablet; physical mobile and other desktop OSes are separate coverage. This is focused desktop validation, not a full regression run.

- Issue #3061, 2026-11-21: before any component edit, fresh main desktop S/S recolors selected text while the same popout case fails with focus on the outer Radix dialog. Cleanup/restoration pass (native-007f0984-867d-43df-a1c5-1b3a0b246457). Actual production browser negative control matches. Fork PropertiesPopover now preserves its owning-document focused descendant before Radix default autofocus; no listeners/timers/API changes. All 36 actual-artifact browser cases pass, including palette keys, Tab, Escape, Undo/Redo and surviving main-editor isolation. Original setup/history-readiness failures retained. Post-fix native and full portable acceptance pending. Tools-panel CSS fix remains bundled; maintainer release edits preserved.

- Final #3061 bundled acceptance, 2026-11-21: full portable regression passes 1,163 canonical cases (36 component browser cases); focused native main/popout now pass the exact S/S selected-text recolor, tools-panel width/collapse and existing toolbar/Undo/save workflows. Full/owned types, coverage, package consumers, 291-path inventory, 15 checker tests, strict error/source gates and cleanup pass. The original negative controls are retained. Native and portable runtime artifacts match exactly; main.js SHA-256 `95daa68f427d14606ae1aa098da28b4d4df2e31bdda5808e7fc212d008e1c8a2`. Baseline restored; original automation-window geometry restored with no pending tasks/popouts/debugger. Exact source and artifact identities: sibling fork `dev-docs/Obsidian/color-shortcuts-3061-results.json`. Runtime code is unchanged after frozen acceptance; only documentation updated. Existing two JSX/comment warnings reproduce on the fork parent. Maintainer Messages.ts edit preserved byte-for-byte. Highest-risk manual follow-up: physical-mobile touch/keyboard appearance, other desktop OSes and popup focus at nondefault UI scales; no complete native profile or upstream PR is claimed. No versions/dependencies changed.

- Maintainer confirmation, 2026-11-21: #3061 fixed; authorized commit/push of the bundled panel/color fixes and a succinct upstream ownership follow-up. User-owned Messages.ts edit remains outside the implementation commit. Package/dependency versions remain separate.

- Alt/Option+Arrow investigation, 2026-11-21: rebuilt the current fork and plugin, copied all four consumer artifacts and deployed only the repository-owned native vault. All 38 browser cases (48 navigation checks), 826 fast cases and focused main/popout toolbar cases (24 navigation checks in full/tray/compact with mouse selection and held Alt) pass. Runtime main.js remains 4,841,292 bytes with SHA-256 95daa68f427d14606ae1aa098da28b4d4df2e31bdda5808e7fc212d008e1c8a2. Initial invalid bindings, pointer readiness and host-layout test setup failures are preserved and corrected without weakening assertions. No product change or user failure reproduction is claimed. Next required input: the failing drawing and selected node/context; highest-probability follow-up is the exact local workflow with its hotkey configuration, plus physical macOS Option input when applicable. Messages.ts, versions, dependencies and the upstream PR remain unchanged. Exact record: sibling fork dev-docs/Obsidian/alt-arrow-navigation-results.json.

- Confirmed Alt/Option+Arrow fix, 2026-11-21: read-only drawing/build inspection identified core move-line bindings. Reproduced failure in both owned windows before the edit (native-050eef18-83bc-4dd9-9ee2-e971568262a2). A focused owning-canvas/one-live-selection wildcard now passes navigation through with popScope cleanup. Fixed native-cd234c13-c71c-45e6-bf25-e91402d1869d passes 24 direction/layout checks, real Markdown line moves, repeated registration and drawing→Markdown→drawing lifetime, plus previous color/panel/history/save assertions. Strict error/source gates, cleanup and baseline restoration pass. All 829 fast cases, five bundle contracts and focused lint pass; four rebuilt fork artifacts match the 38-case browser report. No fork runtime/API/dependency change or additional upstream PR. Main.js: 4,842,001 bytes (+709), SHA-256 f4f212b501b055c23b4a09389b8150f2ab8f1583171caa5e3af663f9c41918f2. Messages.ts preserved. No personal-vault deployment, commit or push. Manual follow-up: install/reload the build and verify the supplied drawing with physical Alt/Option keys, then normal Markdown line movement. Full release acceptance is not claimed.

- Maintainer merge authorization, 2026-11-21: commit the confirmed panel/color/Alt+Arrow work and merge paired plugin/fork PRs. Keep the user Messages.ts edit outside the commits, and leave component versioning/npm publication to the maintainer. Advance hosted/native test source pins to the merged fork; package dependency remains unchanged. Fork CI audit uses the existing reviewed 2c3dcc06e baseline.

- Hosted CI follow-up, 2026-11-21: plugin PR #3064 passed source/type/coverage stages, then an unchanged text-placement browser oracle reported a single fringe pixel (204 to 192) as movement. Both darker glyph masks were identical. Fork PR #494 adds the exact synthetic fixture and a strict glyph-core comparator with seven controls that reject one-pixel displacement in every direction, loss of one core pixel, blank/mismatched images. All 259 owned/coverage cases, 38 browser cases, owned types, focused lint and the 295-path audit pass locally. Component runtime and package version are unchanged. Both CI pins now select merged fork cf11a3ca55aaed413f219c90fbcc1de934d766c8; the full Linux portable job will rerun before plugin merge. The earlier failed CI evidence remains in run 44889615453 and the fork's glyph-pixel-ci.md.

- Linux paste-fixture follow-up, 2026-11-21: run 44891234165 passed the corrected glyph comparison, then measured a legitimate integer natural paste width of 195px. Fork PR #495 removes the system-font assumption by exercising the fractional container limit with an oversized glyph and requiring exactly 200.46px. All 38 browser cases, focused lint/format and the 295-path inventory pass locally. Both CI pins select merged fork 07b7e0cd0c53c50fa56db6830774cbab99414a56. Production code, versions, dependencies and earlier native keyboard evidence are unchanged; the hosted portable rerun remains required before plugin merge.

## Drawing load and save optimizations · 27 December 2026

This progress and action log records isolated builds against plugin `11de891b` (4,673,898 bytes). Each step runs the same 45 focused source cases and five bundle checks. The integrated branch records native outcomes separately.

| Step | Source and build status | Evidence and highest-risk host check |
| --- | --- | --- |
| A3a | Passed, 4,673,926 bytes | Skip the text layout map when no live text exists. ID reads for 10,000 shapes and a second refresh with deleted-only text fell from 20,001 to zero. Verify text mode changes and bound label positions in main and popout views. |
| A3b | Passed, 4,673,960 bytes | Skip the unique-ID index when the Markdown text registry is empty. Shape-only serialization reads fell from 30,000 to 10,000. Recheck links, compression and deleted records after save and reopen. |
| A3c | Passed, 4,673,966 bytes | Skip image pruning on an empty file copy. Type reads on 10,000 shapes fell from 10,000 to zero. Recheck shared references, selection and file order across migration and reopen. |
| B1 | Passed, 4,674,147 bytes | Use a temporary ID map for binding repair. Preserve any-match selection and first-match updates for duplicate IDs. At 1,000 bound pairs ID reads fell from 4,002,000 to 3,000. Recheck legacy and mixed drawings through edit, save, reopen, SVG and PNG export. |

Node 22.22.3 probes compared the actual TypeScript methods with the baseline in one process. Nine warm batches per side alternated order after discarding one warm-up. In the last run, 1,000-pair initialization took a median 0.78 ms (0.57–1.59), down from 17.22 ms (15.05–22.16). One-pair measurements overlapped. A separate comparison with 10,000 seeded scenes including malformed bindings matched normalized scenes and logged errors. These measurements isolate scene processing and exclude native UI, vault I/O and font loading.
