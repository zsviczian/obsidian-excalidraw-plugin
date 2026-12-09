# System fonts — temporary implementation handoff

Prepared by **Zsolt's Codex Agent** at the maintainer's request.

This file establishes the diff for the plan-only draft PR on
`2026-12-09-system-fonts`, targeting `master`. The PR description owns the
complete implementation plan, source references, disclaimer, and acceptance tests.
Remove this temporary file before finalizing the implementation.

## Baseline and scope

- Starting plugin revision: `a733618469d2bb3019f02fd5f4d389b7e1420e83`.
- Declared component: `@zsviczian/excalidraw` `0.18.153`.
- Add **System fonts (this device)** as one opt-in source in the existing font
  configuration and picker. Preserve existing font sources and saved identities.
- Intended platforms: macOS, Windows, Linux, iOS, and Android. Verify discovery,
  rendering, and byte access separately; do not claim mobile enumeration from
  desktop emulation or silently narrow the scope to desktop.
- Clearly disclose device-local availability and conditional SVG embedding.
  Embed only accessible, eligible bytes under the user's embedding preference;
  otherwise warn that the SVG depends on fonts available to its renderer.
- Related background: [#2291](https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/2291)
  concerns importing device font files, and [#1184](https://github.com/zsviczian/obsidian-excalidraw-plugin/issues/1184)
  concerns a system-font CJK fallback. Neither is marked resolved by this plan.

## Implementing agent

Read `AGENTS.md`, `CODING_STANDARDS.md`, `CONTRIBUTING.md`,
`docs/FONT_MANAGEMENT.md`, and the current draft PR before implementation.
Continue on this branch. Recheck the head, platform capabilities, published
provider contract, and relevant tests before coding. Keep work plugin-side where
possible; propose only a demonstrated, narrow fork dependency if required.
Use the repository-local test vault, record actual validation and platform limits,
remove this file, and update the same PR with the implemented behavior and results.
Do not merge without maintainer authorization.

This checkpoint changes documentation only. No runtime implementation, build,
or runtime tests have been performed for this plan.
