# Plugin optimization plan

## Implementation and verification · 27 December 2026

All nine approved items were implemented on `perf/plugin-optimization-plan`. The table identifies the production commits so that individual changes can be reviewed or reverted separately. The [checkpoint log](../RefactorPlan.md) includes the smaller, independent builds. The rest of this document preserves the original control measurements, regression risks and acceptance criteria.

| Item | Production commits | Evidence |
| --- | --- | --- |
| A1 | `4e323d2d`, `f6ee2fe5` | Five registered reference commands retain their IDs and outputs. A crop check reads one selection. First-match checks visit 1 instead of 10,000 entries and still scan all 10,000 for a miss. |
| A2 | `4d51bb31` | Crop and annotation share only the Markdown lookup. Tested exact source edits, aliases, URL classification, missing targets, cancellation, generated drawings and active-window routing. A1 and A2 together saved 828 bytes. |
| A3 | `2a974c55`, `597d7091`, `601e3956` | 10,000 shapes now need zero ID reads to build a text layout map, 10,000 instead of 30,000 during serialization and zero image pruning reads for an empty file copy. Tested deterministic bytes, file order, backups, compression, migration and reopen. |
| A4 | `d2f23045`, `db0b0fdc`, `c848b73f`, `33b9c6c6` | Prevented 11 late subscriptions and a late scan. Enter and Escape now reach the right document after adoption. Native testing exposed two more cleanup defects in the control. Retired instances received settings events and closing detached Settings left a font permission listener associated with a destroyed renderer. Added failing controls for each, then checked live reload, consent, revocation and font export. |
| A5 | `1acd3f3a`, `57ce2ec3` | The explorer waiter and worker URLs now have balanced lifetimes. Checked delayed drawers, tag counts, disable, destruction, worker startup failure, double termination, reversed replies and exact compression output. |
| A6 | `423890bc` | 100 successive glyph stylesheet revisions retain one cache entry instead of 100. In-flight callers keep their original result. Checked rendered formulas in both windows. |
| B1 | `77204dc6` | ID reads for 1,000 bound pairs fell from 4,002,000 to 3,000. A separate seeded comparison of 10,000 scenes including malformed bindings matched the original normalized scenes and errors. Checked legacy repair, edit, save, reopen and SVG/PNG exports. |
| B2 | `d4d4445b`, `da0d76d4` | Tracked canvas dimensions after crop, cancellation and encode failure. Checked PNG bytes, atypical MIME fallback, scales, rotations, cropped pixels, multiple pages, cached renders and saved images. |
| B3 | `f304324c` | 11 of 18 controlled picker checks failed on the original code. All 18 passed after the change. Exercised keyboard and click selection, rapid reopen, reentry and pending SVG completion. |

The production code already used one asset pool. Commit `c84c2e14` removed a substitute from the tests and exercised the real implementation. The existing Canvas target handler was also shared. No public API, package, fork, settings schema, manifest or CSS change was needed.

### Measurements and limits

- The installed-package production build produced **4,674,071 bytes** of JavaScript, an increase of **173 bytes** (0.0037%). That leaves 339 bytes inside this batch's growth budget and 568,809 bytes below the plugin limit. The final two lifecycle fixes accounted for 117 bytes. CSS remained byte-identical at 414,356 bytes. SHA-256 for JavaScript was `5e66feb8826bcd32e7bce1b6eb505387b5da6453de82adf13c40ac04964362e8` and for CSS was `7b0af94fb6b99d04d6ecbae94cec016370233254e10bf1774f8f3c2c696dcb90`.
- On the same Node process, the 1,000-pair initializer took 17.61 ms on its first control call and 1.98 ms on its first optimized call. After warm-up, nine alternating batches gave medians of 17.22 ms (15.05–22.16) and 0.78 ms (0.57–1.59). One-pair measurements overlapped. This isolates binding repair from drawing I/O and UI rendering.
- On the same 3,607,456-byte seeded PNG, headless Chromium took a median 152.8 ms to encode the old way and 13.0 ms with FileReader. A repeat gave 214.9 ms and 18.3 ms. Each used five samples after warm-up with identical output bytes. This measures only data URL encoding.
- Resource checks count live listeners, observers, canvas dimensions, object URLs and retained cache entries. Heap savings and physical phone or tablet behavior remain unmeasured. Desktop testing used Windows and Obsidian 1.16.2. No physical iOS, Android or macOS run was available.
- Three pre-existing edge cases in A2 remain separate from this refactor. Repeating an identical embed can truncate trailing text, URL-only annotation can read a missing file's extension, and a failed crop load can skip explicit automation cleanup. C and D remain out of scope.

### Final checks

The comparison started at plugin `11de891b`. The control passed 1,339 portable cases. Its full native profile could not complete cleanly. The original code left a capturing Escape listener on the surviving document, delivered late settings events to an unloaded instance, and crashed the renderer when disconnecting system fonts after closing detached Settings. Focused native controls also reproduced late manager startup, explorer observer retention and both picker reopen failures. Separate before and after runs exercised the SVG workflow, including 1,988 installed icons.

The final run used the clean plugin tree at `cb75e647`, fork `d7743d00cc59`, Extras `2623016ab1bf` and K-Plex `4ba111bc8dac`. The installed production hashes matched the ones above. Test-only changes established window and menu ownership, waited for real editor readiness and measured exact breakpoint widths at 150% display scaling. The original desktop checks still require a single click to switch from the frame menu to Area. The phone modal additionally requires a backdrop tap without pass-through.

| Command | Result |
| --- | --- |
| `npm.cmd run test:regression:portable` | 1,417 passed. Production, library, source, type, browser, inventory and companion checks passed. |
| `npm.cmd run test:native` | One complete run passed 549 checks with all 545 required IDs, no missing or blocked cases, no unexpected console errors and successful cleanup. The desktop and device reports include 40 emulated profiles in total. |
| `npm.cmd run test:svg-import` | 96 passed before and after the picker change. The additional native SVG scenario passed separately. |
| `node --check dist/main.js`, bundle checks, inventory, feature mapping and `git diff --check` | Passed. The existing 38 scoped ESLint findings, 19 Rollup cycles and stale Browserslist data warning were unchanged. The typed Madge comparison before and after the new picker import counted 358 circular paths on each side. |

Local reports are under `.test-work/opt-runs/`. The final reports are `accept-portable/report.json`, `final-native/aggregate.json`, `final-native/report.json` and `final-native/devices/report.json`. Earlier control, diagnostic and failed runs remain separate, including `base-native2`, `opt-before`, `escape-before`, `font-probe` and `accept-native`. Use the final reports for acceptance. The device runner restored its original session and the test window was returned to its pre-emulation geometry.

## Original proposal

I recommend **A1–A6** as the first pass, followed by **B1–B3** if their extra tests pass. The existing asset pool needs only a test check. Each numbered item can be accepted or dropped independently. Split lettered substeps into separate changes. **C** lists follow-up options that need explicit inclusion. **D** records the reasons to leave some code alone.

The largest repeated scan measured in these probes occurs during binding repair when a drawing opens. A scene of 1,000 shapes with one label each caused **4,002,000 element ID reads** during initialization alone. The easiest wins are avoiding indexes that have no consumers and preventing work from starting after its owner has closed.

| Item | Proposed outcome | Regression risk | Main acceptance signal |
| --- | --- | --- | --- |
| A1 | Share five link command callbacks and avoid repeated selection and eligibility scans | Low | Identical registered command behavior, less work, smaller bundle |
| A2 | Share Markdown target resolution for crop and annotation | Medium | Same target, exact note edits and plugin actions |
| A3 | Skip unused load and save indexes | Low to medium | Same saved bytes and image references, fewer scans |
| A4 | Prevent late startup subscriptions and file scans, detach the correct document listener | Low | No work by a retired owner, live actions occur once |
| A5 | Retire the mobile explorer observer and balance worker URLs | Low to medium | No orphan observer or worker URL |
| A6 | Keep only the latest MathJax style revision | Low to medium | Bounded retention with identical rendered math |
| B1 | Index binding repairs for ordinary drawings | Medium | Linear work for valid IDs, exact repair parity |
| B2 | Release PDF canvases and eliminate per-byte PNG encoding work | Medium | Balanced canvases, identical PNG bytes and geometry |
| B3 | Protect reopened insertion dialogs from previous close timers | Medium | One selection reaches the right view or callback |
| C | Input prompt, PDF modal, cache startup, SVG URLs and dark SVG generation | Varies | Optional independent changes with specific tests below |

## Baseline and scope

- Plugin `11de891bb3cc1349445e7b0618e2225e4fed1256` (2.30.2), branch `perf/plugin-optimization-plan`, Windows, Node 22.22.3. The starting working tree was clean. The sibling fork stayed on `master` at `d7743d00c`. Declared, installed and sibling package versions are 0.18.157. All four existing installed Obsidian artifacts matched the sibling build files by SHA-256. No fork rebuild or dependency change was needed.
- The production build passed. `dist/main.js` measured **4,673,898 bytes**, with **568,982 bytes** left under the 5,242,880-byte limit. `dist/styles.css` measured **414,356 bytes**. This build's JavaScript SHA-256 was `59f8a1efb99bc967a5c9659698ec1a29a731332b578158483038eac1fd72018c`. Rollup reported 19 circular dependencies. Browserslist warned about stale data.
- `node --check dist/main.js`, all 5 bundle checks and all 122 focused Node tests passed. Inventory and feature mapping checks passed, with 12 groups and 9 outstanding obligations. The commands below reproduce this selection. No full profile, native vault, physical device, deployment or implementation was part of this review.
- The probes in this document ran the current TypeScript methods in memory with synthetic inputs and controlled host objects. Counts measure operations, registrations and retained entries. They do not establish native latency, actual heap size or incidence in ordinary use. Turn each selected probe into a maintained regression test before editing its production path.
- Keep changes inside the plugin. Preserve commands and IDs, public scripting and library APIs, scenes, settings, backups, compatibility modes, hook order, private React ownership, mobile behavior and popouts. Keep the existing package, Rollup configuration, cache schema, export validation and persistence protocol. No changes to the fork, Extras, other plugins, release versions or external services.

### Reproduce the planning baseline

Run from the plugin root. `npm.cmd` selects npm's Windows entry point on this workstation.

```powershell
npm.cmd run build
node --check dist/main.js
npm.cmd run test:bundle
Get-Item dist/main.js,dist/styles.css | Select-Object Name,Length
Get-FileHash dist/main.js,dist/styles.css
node --experimental-transform-types --test `
  scripts/testing/sceneAppState.test.mjs scripts/testing/textElementParsing.test.mjs `
  scripts/testing/sceneFiles.source.test.mjs scripts/testing/saveCoordinator.source.test.mjs `
  scripts/testing/pdfImport.test.mjs scripts/testing/pngEmbedLifetime.test.mjs `
  scripts/testing/markdownEmbeds.test.mjs scripts/testing/drawingCreationUI.test.mjs `
  scripts/testing/suggestionModal.source.test.mjs scripts/testing/svgImporter.test.mjs `
  scripts/testing/svgFilePicker.source.test.mjs tests/markdownImageSave.test.mjs `
  scripts/testing/sharedPluginHelpers.test.mjs scripts/testing/cjkFonts.source.test.mjs `
  scripts/testing/eventManagerSaving.source.test.mjs scripts/testing/textSaveShortcut.source.test.mjs
npm.cmd run test:inventory
npm.cmd run test:features
```

## Acceptance rules for independent execution

1. **Establish the control.** Record the plugin revision and diff, dependency and host versions, fixture hashes, settings, output hashes, sizes and warnings. Compare the same build inputs on both sides. Measure the installed-package production build separately from any native coordinator rebuild. Hash the exact deployed files for identity.
2. **Tests come first.** Add or extend executable checks against the unchanged behavior at each step. For refactors, prove that all expected outputs already pass. For defects, retain the precise failing case and a passing normal path. For speed and memory work, record a baseline work count and show the new bound fails on the old code. Rerun the same assertions, fixtures and settings after the change. Never accept a new snapshot merely because the implementation produced it.
3. **Isolate changes.** Build after each test or implementation checkpoint. Run affected Node tests, touched-file ESLint, syntax and bundle checks, and `git diff --check`. Compare diagnostics with the parent. Use `npm run madge` for changed import structure and `npm run lib` if public types or exports are affected. Keep test counters and diagnostics outside shipped code. Source test filenames below are relative to `scripts/testing/` unless otherwise specified. Update the [progress table and action log](../RefactorPlan.md) for accepted and reverted work.
4. **Exercise the host.** Use [the native coordinator](OBSIDIAN_RUNTIME_TESTING.md) serially in the marker-owned `.test-work/vaults/excalidraw-auto-test/` vault only. Run `npm run test:obsidian:runner` before native work. In the sections below, flags follow `npm run verify:obsidian --`. New cases must be wired into the coordinator, required case lists and relevant feature mappings. Update `tests/features.json` and `tests/inventory.json` where discovery changes. Use owned synthetic files, verify deployed hashes, check the error buffer, and verify cleanup after each run. Resolve recoverable test failures without weakening checks.
5. **Compare results.** For performance claims use identical inputs and builds on the same host. Record cold and warm runs separately. For warm measurements discard one warm-up, then compare medians and ranges over at least five runs per side. Repeat noisy comparisons. Time initialization, committed scene, file batches, serialization, acknowledged write, image generation and decode separately. A queued write or frame callback cannot demonstrate durability or paint. Prefer exact operation bounds over fragile time thresholds. Reject repeatable slowdowns. If a speed-only change shows no measurable benefit, drop it.
6. **Bound resources and size.** Exercise 25 repeated open/use/close cycles for the affected resource. Check active listeners, observers, timers, pending requests, URLs, documents or canvas dimensions at quiescence. Validate survivor windows and replacement instances. Use heap retaining paths to investigate growth where available. Do not rely on garbage collection timing.

   Aim for a net reduction. Proposed maximum for the agreed batch is **+512 bytes** in `main.js` (4,674,410 bytes with this baseline), reserved for verified cleanup fixes. Keep CSS and manifest unchanged. Compare both incremental and cumulative bytes. Retain purely mechanical changes only if size is neutral or better.
7. **Decide without routine consultation.** If parity, a required test, or the budget fails, retry a smaller change or return only that change to its last verified state. Preserve the evidence and continue independent approved items. Never discard unrelated workspace changes. Escalate only an actual prerequisite or a decision outside the agreed scope. No publishing, pushing, PR or commits are implied.

## A · Recommended first pass

**Test-only preflight.** The [CJK tests](../scripts/testing/cjkFonts.source.test.mjs) currently substitute a pool. Exercise the real [asset pool](../src/utils/embeddedAssetUtils.ts) in that harness and extend `sharedPluginHelpers.test.mjs` to cover bounded concurrency, indexed order, void results, partial rejection, start errors and listener removal on success and rejection. Compare the CJK selection and font bytes before and after replacing the double. Preserve the existing deferred success cleanup. A synthetic synchronous `start()` throw can skip removal and merits a separate test if a real producer can trigger it. This preflight changes no runtime code.

### A1 · Command checks

**A1a — low risk.** [CommandManager.ts](../src/core/managers/CommandManager.ts) lines 1160–1247 repeat the same active-view callback five times. Share that callback with prefixes `""`, `group=`, `frame=`, `clippedframe=` and `area=`. Keep each literal registration, name, order and ID. The clipped-area command at 1250 checks a selected shape and stays separate.

**A1b — low risk.** Crop at 1691–1696 calls [getViewSelectedElements](../src/view/ExcalidrawView.ts) twice. Take one selection per invocation. In `refresh-scene-images` (2146–2168) and `convert-excalidraw` (2446–2457), stop at the first qualifying image or legacy file during eligibility checks. Preserve full execution selection and conversion behavior. Never cache a view, selection or vault result across checks. The host still supplies the vault file list.

**Before and after.** Extend `sharedPluginHelpers.test.mjs` to invoke the registered callbacks. Check missing view, view without API, main to popout focus change between check and execution, empty/mixed selections, frame children, bound labels, PDF page availability, shared image IDs and first/last/no legacy file. Assert exact boolean or void return, zero actions while checking, the prefix once on execution and the same two file-ID arguments to refresh. Count selection reads and visited entries on large inputs. Add a native command invocation to the existing `--embed-regressions` and `--clipped-area` coverage. Direct view calls alone miss command routing.

### A2 · Markdown crop and annotation

**Medium risk.** [CommandManager.ts](../src/core/managers/CommandManager.ts) lines 1824–1868 and 2016–2060 repeat first-link parsing, alias handling, decoding, reference splitting, vault resolution, URL handling and eligibility. Extract that part alone into a private helper. Keep Canvas routing (2462), drawing selection, the two replacement callbacks, template cancellation, size preservation, file creation and indexing waits in their current owners. A helper must not turn a check into a write.

**Before and after.** Extend the command harness with the real link parser. Cover no link, missing or unsupported targets, Wiki and Markdown links, encoded spaces, aliases, first of two different links, image, drawing, PDF page, local and remote URL classification, multiple hashes and malformed encoding. Assert exact target arguments, whole edited line including surrounding text, companion PDF link, size preservation on/off, no write on failure or cancellation, and existing Canvas replacement versus append. Add a native case that runs both commands on disposable notes in main and popout and checks generated drawings and source text. Use local fixtures and stub URL boundaries.

**Keep distinct.** A repeated identical link can lose trailing content through `split(...)[1]`. Annotation can dereference `imageFile.extension` for a URL without a file (1976), and crop can return after a failed image load before releasing its temporary EA (1777). Reproduce separately and retain evidence. Do not silently change note replacement, URL semantics or EA ownership in this extraction.

### A3 · Skip empty work during load and save

On 10,000 rectangles with no text or files, isolated methods performed 10,000 ID reads for text refresh, 30,000 ID reads for Markdown generation including serialization and 10,000 type reads while pruning an empty file copy.

| Substep | Smallest change and risk | Required comparison on both builds |
| --- | --- | --- |
| A3a | Low. [ExcalidrawData.ts](../src/shared/ExcalidrawData.ts) 1233–1244. Find live text first and skip `arrayToMap` when none exists. | Zero ID reads for this map on shapes or deleted-only text. Keep successful empty return, raw/parsed text, async cancellation, dimensions, and container lookup for live text. |
| A3b | Low. Same file 1663–1698. Populate the unique-ID map only if `textElements.size` is nonzero. | 10,000 serialization reads remain. Compare Markdown and JSON bytes, duplicate text/nontext IDs, text-link sync modes, dummy/comment settings, embedded records, deleted elements and compression on/off through sync and worker paths. |
| A3c | Low to medium. [ExcalidrawView.ts](../src/view/ExcalidrawView.ts) 5274–5288. Enumerate copied file keys once. Skip image scanning for an empty copy and collect used IDs in one pass otherwise. | Zero pruning type reads for the empty copy. Compare full and selected scenes with stale, missing and shared files, labels and frame children. Verify file order, app state and that the API's own file dictionary never changes. |

Extend `sceneAppState.test.mjs` and `textElementParsing.test.mjs` with the actual methods. Run `saveCoordinator.source.test.mjs`, `--stability --text-save-shortcut`, `--image-geometry-real` and a new mixed-asset save/reopen case. Include no-op save, dirty edit during save, retry, popout migration and reopen from disk. Compare exact serialized bytes for deterministic inputs. Assert expected state, links, asset IDs, ordering and backup after a real acknowledged write. Do not alter snapshot copying, save coalescing or the migration handoff.

### A4 · Stop callbacks after teardown or migration

**A4a — low risk.** [EventManager.ts](../src/core/managers/EventManager.ts) 80–110 and [FileManager.ts](../src/core/managers/FileManager.ts) 81–93 resume after `awaitInit()`. Delaying readiness until after both managers were destroyed produced 11 event subscriptions, a workspace click listener, a metadata scan and a repopulated file set in the test doubles. Mark the event manager disposed, reuse the file manager's existing flag, and check each immediately after the wait. Keep normal registration and save ordering.

Extend `eventManagerSaving.source.test.mjs` and add a file-manager readiness test. Resolve readiness before and after disposal, repeat destruction and initialize a replacement. Require zero late subscriptions, scans and cache entries. For live managers exercise rename, modify, delete, frontmatter classification, click and file-menu save exactly once per intended action. The two file-menu registrations serve different functions. Run `--lifecycle` with an added reload-during-readiness case and verify the replacement instance.

**A4b — low risk.** [CustomEmbeddable.tsx](../src/view/components/CustomEmbeddable.tsx) 1325–1359 re-reads `view.ownerDocument` during keydown cleanup. [The getter](../src/view/ExcalidrawView.ts) follows the adopted container. Moving from document A to B before effect cleanup left one capturing listener on A. Capture the document when attaching and remove from the same document with the same handler and capture flag.

Add a two-document effect test and extend `--lifecycle` with an editable embeddable. Repeat mount, rerender, main → popout → main and unmount while the source stays open. Enter must edit the correct selection once and Escape must deactivate the active embed. Keys in the retired source must do nothing. Preserve synchronous source-root unmount before the first migration await.

### A5 · Release resources at their real lifetime boundaries

**A5a — low to medium risk.** [ObserverManager.ts](../src/core/managers/ObserverManager.ts) 76–95, 153–162 and 225–283 keeps a mobile explorer waiter only in a local variable. In a delayed-drawer probe it remained attached to the body after disable or destruction. Drawer arrival then tried to observe through a null owner. Own both observers and disconnect the waiter on success, disable, replacement or destroy. Leave modal-save and theme logic separate.

Add an observer test with controlled mutations for initially present, absent and multiple containers, repeated enable, disable and unload before arrival, late delivery and re-enable. Require one tag per drawing and zero retired observers. Check folder expansion, mobile drawer opening and setting toggles in the host. A physical phone or tablet is the final check for real drawer timing.

**A5b — low to medium risk.** [compression-worker.ts](../src/shared/Workers/compression-worker.ts) 1–8 and 49–130 created two URLs across the capability probe and real initialization, and revoked one. Balance URL ownership even on constructor failure. Revoke the probe URL in `finally` and release the runtime URL at termination to avoid changing worker startup timing. Make termination safe when startup failed or termination repeats. Keep compression bytes, message handling and shutdown order unchanged.

Add worker tests with a balanced URL ledger. Cover successful and throwing constructors, unsupported worker, repeated initialization, double termination, reinitialization and out-of-order replies. Verify real compressed and uncompressed drawing load, save, reopen, preview and plugin reload in `--data-integrity --lifecycle`. Compare exact encoded bytes and decode in a real WebView. Pending-request settlement is deliberately separate under D.

### A6 · Bound MathJax style history

**Low to medium risk.** [EmbeddedFileLoader.ts](../src/shared/EmbeddedFileLoader.ts) 2597–2607 and 2866–2971 caches the entire scoped stylesheet, including inlined fonts, for every observed glyph revision. A synthetic stylesheet grown by one rule per call retained 100 promises for 100 revisions. Their results totaled 196,087 CSS characters for a final stylesheet of 3,892 characters, without fonts. The current caller uses one main document and one scope.

Keep the most recent revision only. Preserve same-revision promise sharing, synchronous rule snapshotting, glyph scoping and in-flight callers. Avoid retaining the document. Test 100 growing revisions, concurrent equal and different revisions, delayed local font reads, missing sheet, font failure, stylesheet replacement and a repeated latest request. Compare each result with the control, including glyphs, selector scope and embedded font bytes. Require at most one cached revision after settling. Add a native Markdown-with-math image case in main and popout that decodes the SVG, checks dimensions, complete formulas and ordinary text, and repeats offline. The Extras gateway alone cannot prove this path.

## B · Changes with additional acceptance conditions

### B1 · Avoid quadratic binding repair on load

**Medium risk, largest measured opportunity.** [ExcalidrawData.ts](../src/shared/ExcalidrawData.ts) 517–752 runs for Markdown and legacy files (879 and 1200). In the repair phase, repeated searches over the entire scene check container and bound-element IDs. A probe used rectangles followed by matching text, ordinary unique IDs, valid line heights and one binding per pair.

| Pairs | Scene elements | Element ID reads in the existing initializer |
| ---: | ---: | ---: |
| 100 | 200 | 40,200 |
| 500 | 1,000 | 1,001,000 |
| 1,000 | 2,000 | 4,002,000 |

Use a call-local ID lookup only when bindings require it, after the first normalization loop. Limit changes to the queries at 652–746. Preserve the two-stage selection then mutation order. Fall back to the existing search semantics for ambiguous IDs. In particular, the eligibility test accepts **any** matching container, while the subsequent repair updates the **first**. Do not reuse the Markdown first-live map, the last-wins text layout map or the unique-only save map.

**Before and after.** The current `textElementParsing.test.mjs` stubs this initializer. Add real initializer tests and exercise both load entry points. Compare complete normalized scenes, including element order, deleted records, missing and duplicate IDs, one-way links, references of 8 versus 9 characters, arrows, multiple labels, legacy `boundElementIds`, legacy wrapping either side of 1.8.16 and scenes with no bindings. Verify the count grows approximately linearly for ordinary pairs and no lookup is built for unbound scenes. The existing `--stability` rectangles do not exercise label repair. Add a bound-label and legacy round trip through edit, save, close, reopen and SVG/PNG export. Reject any repair difference or small-scene slowdown beyond repeat-run variation.

### B2 · PDF image generation

**B2a — medium risk.** [EmbeddedFileLoader.ts](../src/shared/EmbeddedFileLoader.ts) 2210–2366 and [cropCanvas](../src/utils/embeddedAssetUtils.ts) 229–254. A controlled render reset its final canvas on success. A cropped render left the 200 × 160 source sized. A null `toBlob` result or cancellation after render also left a sized canvas. This demonstrates missed explicit release. Actual heap retention remains unmeasured. Release the full page after a successful crop copy and release each owned output in a finalizer after its last consumer. Never clear a canvas while PDF.js or encoding is still using it. Keep retry and fresh-document behavior.

**B2b — medium risk.** Only in the cached and newly rendered PDF PNG paths (2159 and 2340), reuse [blobToDataURL](../src/utils/coreUtils.ts) for PNG blobs to avoid the [per-byte string loop](../src/utils/fileUtils.ts) and extra binary string. Preserve the exact PNG prefix for empty or atypical Blob MIME types using the existing path if needed. Leave public automation, AI, OCR and generic conversion helpers alone. Retain the change only with measured improvement on actual PNGs.

**Before and after.** Extend `pdfImport.test.mjs` beyond its current last-canvas check. Track every canvas, page proxy and document on plain pages, all four rotations, crops, retries, null or thrown encoding, cache rejection, cancellation and warm scale upgrades. Compare dimensions, page metadata, decoded bytes, prefix, cache writes and failure tuples. Add focused coordinator access to [the existing native PDF import](../scripts/testing/host/pdfImport.mjs), currently selected by core scenarios. Include cold and warm pages, multiple pages from one file, a cropped page, decoded pixels and save/reopen. Verify memory release on physical iOS when available. Do not pool PDF documents across callers.

### B3 · Reopened insertion dialogs

**Medium risk.** [InsertImageDialog](../src/shared/Dialogs/InsertImageDialog.ts) 24, [InsertMDDialog](../src/shared/Dialogs/InsertMDDialog.ts) 55, [InsertLinkDialog](../src/shared/Dialogs/InsertLinkDialog.ts) 72, [InsertCommandDialog](../src/shared/Dialogs/InsertCommandDialog.ts) 45 and [ImportSVGDialog](../src/shared/Dialogs/ImportSVGDialog.ts) 69 are reused by the command manager. A close followed by immediate reopen lost the new view or callback in all five isolated probes.

Keep the delayed release required by Obsidian's close-before-choose order. Cancel obsolete releases on restart, another close and destruction. Reuse only the scheduling logic if this reduces code. Keep `super.onClose()`, chooser-specific callbacks and pending import ownership. Protect a reentrant command choice that opens a new dialog. Do not introduce a modal base class.

Add controlled timer tests per dialog for both choose/close orders, cancel, same-view and cross-window reopen before the old timer runs, callback reentry, destroy and pending SVG completion. Check correct target exactly once, modifier Enter, link prefill and alias, Markdown's nested modal and no surviving release. Run `npm run test:svg-import` and `--svg-import`. Add real keyboard and click selection on a reopened picker in main and popout. Directly calling `onChooseItem` cannot establish host ordering.

## C · Optional work, excluded unless selected

| Item and risk | Evidence and narrow action | Required proof before and after |
| --- | --- | --- |
| **C1 · Input prompt, medium** | [Prompt.ts](../src/shared/Dialogs/Prompt.ts) 338–343, 778–846 and 967–1021. Closing during a document switch left the popup and drag listeners on A, then installed an outside-click listener on B. Own each popup, drag listener and delayed focus/caret task in the actual modal document and scheduling window. Preserve the 30 ms Pencil workaround and the 10 ms outside-click delay. | Controlled A/B documents and clocks. Close before and after 10 ms, select a character, toggle, click outside, drag, switch focus, submit and Escape. No late focus, body nodes, timers or listeners. Promise settles once. Exercise the script input prompt in main and popout and verify selection with a physical iPad/Pencil before modifying caret timing. |
| **C2 · PDF modal, medium to high** | [InsertPDFModal.ts](../src/shared/Dialogs/InsertPDFModal.ts) 59–107, 174–176 and 224–275. Early close can remove an absent message and late dimensions can update a closed modal. Guard settings, file and page continuations by modal and document identity. Dispose superseded documents once. Leave active imports alone. | Delay settings, document and page responses separately. Close, choose B before A resolves, change ranges and cancel. Check no stale dimensions, errors, duplicate destruction or unintended settings writes. In the native modal verify page selection, import, placement, saved options and reopen. A direct EA import misses this UI. |
| **C3 · Cache initialization, medium to high** | [ImageCache.ts](../src/shared/ImageCache.ts) 139–157 and 215–315. With a delayed successful open after destroy, a controlled database retained one connection and scheduled both 60 s and 120 s purges. Close late handles and prevent retired initialization from publishing readiness or scheduling work. Preserve main-window storage, existing upgrades, purge rules and backup queue. | Stop at initial open, upgrade, reopen and readiness probe. Resolve and reject each, then test replacement startup. Require no late handles, purges or notices, and a live successor. Native cold upgrade, warm reopen, clear, timed purge, reload and popout must preserve a known `drawingBAK` record. Use a disposable seeded database and mobile validation. |
| **C4 · SVG image URLs, medium** | [MarkdownPostProcessor.ts](../src/core/managers/MarkdownPostProcessor.ts) 108–120 and 609–632. With caching enabled, generated SVG images skip load/error revocation. [ImageCache](../src/shared/ImageCache.ts) 718–728 tracks only raster URLs. Ordinary discard already releases many images. First prove an uncovered retirement path. If reproduced, release on failed decode, discard and unload while keeping a live image readable. | Extend `pngEmbedLifetime.test.mjs` with cold, cached and cache-disabled SVG images, concurrent siblings, failed decode, abandoned render, adoption, fullscreen and reload. Require balanced URL counts, readable pixels for survivors and unchanged PNG-only clone behavior. Run `npm run test:markdown-embeds` and `--embed-recovery --embed-controls --embed-reliability`. Skip if normal ownership covers all cases. |
| **C5 · Dark SVG generation, medium** | [EmbeddedFileLoader.ts](../src/shared/EmbeddedFileLoader.ts) 1032–1068 queries all matching SVG uses once per bitmap or tagged symbol. Measure selector visits on nested bitmap-heavy scenes. If significant, collect eligible fragment IDs and walk matching uses once. Keep current exclusions, bitmap metadata, filters and cache keys. | Compare light/dark, repeated and missing uses, SVG-only and bitmap symbols, `-invert-bitmap` and `-no-invert-svg`, mixed links and color maps. Require exact filter targets, size, metadata and decoded pixels across cold generation, warm reopen and exports. Add a native nested fixture alongside `--frame-semantics --embed-regressions`. Keep only a repeatable gain. |

## D · Leave unchanged in this pass

- **Asset pool and Canvas targets.** There is one production [PromisePool](../src/utils/embeddedAssetUtils.ts) at 287, re-exported by `src/utils/utils.ts` at 81 and used by CJK and scene loading. The other class is a [test double](../scripts/testing/cjkFonts.source.test.mjs). Both Canvas commands already call `handleCanvasImage`. Replacing either implementation offers no duplicate runtime savings. Keep differing execution paths and the two `insert-pdf` registrations out of callback consolidation.
- **Worker requests during teardown, high risk.** A throwing post left a pending entry. Termination with an unanswered request left its promise unsettled. [Plugin unload](../src/core/main.ts) 1027–1100 begins asynchronous view retirement before terminating the worker. Before changing settlement, require interleaved reply, error, synchronous post failure, termination and reinitialization tests plus native dirty-save, close, preview and reload evidence. An acknowledged edit must survive on disk and a failed write must remain recoverable. A blanket rejection or immediate termination policy cannot establish that.
- **Concurrent PDF opens, high risk.** Four overlapping cold page calls on one loader opened and destroyed four document doubles. The resolved-document map is populated only after `getPDFDoc` finishes. Investigate sharing only if the real scene workload confirms this cost. Prove independent page/crop results, retry after failed open, fresh-worker fallback, cancellation, nested loader teardown and exactly-once destruction before changing ownership.
- **Synchronization and registry pruning.** [Incoming synchronization](../src/view/ExcalidrawView.ts) 3878–3974 repeatedly scans a mutating list. High risk of changing conflict precedence and stacking. Require two-view convergence, deletes, duplicates, equal-version conflicts, undo, dirty flags and physical reopen. The extra file-ID set at [ExcalidrawData.ts](../src/shared/ExcalidrawData.ts) 1927 duplicates keys already held by `imagesByFileId`. Direct membership checks are a low-risk candidate if measurement justifies the change. Compare pruning across all four registries, mixed Markdown/equation/Mermaid/PDF files and shared-ID splits before simplifying it.
- **Weak references and timers.** [WeakArray](../src/shared/WeakArray.ts) can accumulate dead wrappers in the EA registry. This does not demonstrate retention of the targets. Measure live versus dead entries under script churn before considering amortized pruning. Verify order, live survivors, removal and unload with deterministic dead references. The scene-file and Markdown render intervals already have finalizers, and the Lucide interval has an owner. Avoid a general timer rewrite. If a pending theme callback at [ObserverManager.ts](../src/core/managers/ObserverManager.ts) 123 outlives removal, first reproduce it with a controlled clock, then verify exactly the existing live theme updates and no retired callbacks.

## Final acceptance and handoff

The combined recommendation crosses initialization, migration, scene repair and persistence. That shared impact warrants complete portable and native comparisons on the unchanged control and final candidate for the full recommended batch. Use `npm run test:regression:portable` and `npm run test:native` with matched sources. If the agreed scope is smaller, use the [risk-based selection rules](../CODING_STANDARDS.md#validation-requirements) and the affected focused checks. Report pre-existing failures separately. Do not equate focused evidence with complete acceptance. If a necessary environment is unavailable, keep the affected change out of the validated delivery and proceed with the other agreed checks.

Record per item the files and diff identity, before/after commands and reports, passing controls, expected pre-fix failure, remaining risks, measurements, byte deltas and decision to retain or revert. Confirm no outstanding test owners, timers, errors or fixtures. Keep manual release checks explicit.

- **Windows and macOS** — repeat dirty migration both ways with the source window surviving, restored popouts, embeddable Enter/Escape, rapid picker reopen and reload. Verify saved content and no duplicate handlers. Distinguish Linux smoke coverage and unavailable platforms.
- **Mobile** — use layout emulation for routing, plus real phone/tablet checks for drawer appearance, touch selection, Pencil behavior where applicable, worker loading, offline fonts and large cropped PDFs. Record any missing device evidence.
- **Delivery** — only after validated, agreed implementation, follow the plugin repository's local delivery instructions separately from the native test vault. Preserve settings, manifest and enabled plugins. Verify the destination, backups, copied hashes and loaded identity. Planning alone requires no deployment.
