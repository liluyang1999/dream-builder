# Changelog

All notable changes are documented here. Product releases use only the
two-component `major.feature` contract. Build tools may receive a mechanically
derived compatibility value, but that value is not a second product version and
must not appear in player-facing UI, Windows Installed Apps, release files, or docs.

## [Unreleased]

### Changed

- Expand the forest to an 80 m square with connected trails, outer groves and a
  creek crossing. Existing saves keep checkpoint IDs and resume at the updated
  landmarks. Add a skippable canopy shot, optional guiding moth and returning
  hares. Respect reduced motion and the existing point-light budget.
- Keep performance recording inside the help dialog flow. Ignore input method
  composition, reserved shortcuts and previously handled gameplay keys.
- Refresh the locked cross-spawn, cookie, rustix, serde_json and url dependency
  chains in response to upstream advisories.

- Third-person camera clearance now shortens the rendered view before key forest
  obstacles while preserving orbit zoom, and restores distance after obstruction.
  Reduced motion also disables orbit damping and recovery animation.
- Preserve analog movement strength and consumed interaction revisions across
  checkpoint resets. Gamepad Menu transitions cannot click stale modal actions.
- Native About opens product information from the title without replacing active
  settings, story, puzzle, or new-game confirmation dialogs. Gamepad button clicks
  attempt audio activation while retaining real-gesture retries when blocked.
- Correct teaching and product contracts for native settings persistence, input,
  camera behavior, dependency-version ownership, and historical evidence limits.
- Reattach the camera target to the current player when orbit controls become
  available, preserving saved checkpoint and movement state across startup.
- Keep gameplay point lights mounted with zero intensity while inactive, so seed,
  memory and restoration transitions reuse a fixed shader light budget. Add real
  Three scene-graph regressions for light counts and visual parameters.
- Save recovery prefers current snapshots over leftover legacy data and preserves
  readable progress when repair writes fail. Purification input follows the active
  game session, and gamepad confirmation must be released before world interaction.
- Settings remain operable above persistent notices on narrow screens. Performance
  histogram quantiles stay within observed bounds, including exported phase reports.
- Native visual updates skip missed timer ticks after stalls, and committed atomic
  files are no longer subject to temporary-file cleanup.
- Patched Vite, Vitest, Zod, undici and Tokio advisories with wire compatibility
  regressions; safe cleanup now includes both shared packages' Vite temporary caches.
- Native settings and scene exports now replace complete files atomically;
  one native snapshot owns settings, and failed writes preserve prior state.
- Frontend entry chunks recover through React error boundaries; selection,
  late detail responses, scene identity, and repeated shortcuts stay consistent.
- Release assembly validates staging before replacing a candidate, rejects hidden
  or linked entries, and verifies custom installation paths and shortcut targets.
- NSIS compares the public two-component version correctly, identifies reinstall
  and upgrade paths, and refuses downgrades in both interactive and silent runs.
- Added engineering filesystem regressions, a fixed Rust toolchain, and a safe
  generated-output cleanup command with a preview mode.
- Updated Vite, undici and source-map-js to their verified security patch versions.

- Fixed the release builder and verifier to read the canonical handoff manual
  from `loop/product`; document checks now reject missing release-document paths.
- Pinned Authenticode module loading to the current PowerShell host so a pnpm
  child cannot accidentally load PowerShell 7 modules into Windows PowerShell 5.1.
- Updated Vitest to 4.1.11 for GHSA-82fw-gwwq-j7x9 while preserving all existing
  test assertions and production dependencies.
- Documented safe build-cache cleanup and separate Rust dependency auditing;
  moved the old quality snapshot out of the current acceptance matrix.
- Refined the forest title screen and HUD, responsive modal layouts, light/dark
  contrast, real large-text scaling, reduced motion, and keyboard focus behavior.
- Native detail lookups reuse scene metadata instead of regenerating the tree;
  particles advance by elapsed time and low quality now explicitly renders frames.
- Settings writes are ordered and flushed before closing; native menu/tray actions
  use one dispatcher. Worker, export, audio, and async cleanup failures recover
  without stalled promises or stale setting errors.
- Rechecked all fifteen teaching pages against the code, corrected stale behavior
  descriptions, and made the complete source-map coverage check fail independently.
- GLB exports use a portable snapshot with supported materials and preserve live
  scene resources; runtime sky and postprocessing remain outside the model format.
- Updated the existing nanoid override to 3.3.18 for GHSA-2v37-7h3g-55p8;
  declared Node 24 test types and isolated temporary Vite test caches.

- Documentation is now split by audience rather than by topic. `docs/` holds
  only teaching material — fifteen topic HTML pages plus `assets/learn.css` and
  a GitHub-facing `README.md` index, all at one level with no subdirectory
  nesting. `loop/` holds the Loop Engineering record that agents and
  maintainers work from: `concepts.md` (working discipline), `progress.md`
  (status ledger), `product/` (vision, scope, acceptance, playtest protocol,
  runbook), `evidence/` (append-only measurements), and `history/` (2026-04
  notes, read-only). The two directories change at different rates — teaching
  conclusions are meant to be stable, engineering state changes every
  iteration — and mixing them made it impossible to tell which was which.
- The teaching archive moved out of `knowledge/index.html` and is now fifteen
  topic HTML pages under `docs/`, sharing one `assets/learn.css`. Each page
  carries the same sidebar, quick navigation, and previous/next links, and can
  be opened, searched, and printed on its own. Splitting the former single
  45,000-character page makes a topic reachable without scrolling through
  unrelated material.
- `pnpm check` grew a tenth stage, `pnpm loop:verify`, which checks the
  required Loop Engineering records, their relative links, the evidence
  pointer, and that `loop/progress.md` still shows the unmet external gates.
- `pnpm knowledge:verify` became `pnpm docs:verify`
  (`scripts/verify-knowledge.ps1` → `scripts/verify-docs.ps1`), and the public
  version contract check no longer scans a separate `knowledge/` directory.

### Added

- Teaching archive coverage for three previously undocumented areas:
  accessibility and input devices (settings contract, system reduced-motion
  interaction, keyboard/pointer/gamepad event models, modal focus trapping),
  the build toolchain (Vite dev server, the ES2022 decorator downlevel,
  Rollup manual chunks with their byte budgets, `build.rs` Windows version
  resource rewriting, and the release profile), and continuous integration
  (both GitHub Actions workflows plus what a green run still does not prove).
- Archive verification now requires every `<section>` to be reachable from the
  sidebar table of contents and requires the teaching index and the `loop/`
  entry points to stay linked from the archive.
- `docs/README.md` indexes the teaching pages. GitHub does not render HTML, so
  browsing the repository previously showed a bare file listing; the index lists
  every page with its subject and states what the archive covers, and the gate
  fails if a page is missing from it.
- A complete module inventory in the archive covering all 95 source files in
  `apps/desktop/src`, `packages/*/src`, and `crates/dream-builder/src`, grouped
  from pure logic through to presentation and side effects, plus the root
  configuration, scripts, and workflows.
- Teaching coverage for the remaining undocumented subsystems: the Worker
  request/response protocol and its id-correlated client, Rust settings
  persistence through the Store plugin extension trait, and the liquid-glass
  component API with its capability-based quality degradation.
- Archive verification now enumerates the real source tree and fails when a
  module is missing from the inventory, and validates the relative links in
  every Markdown file under `docs/`.
- Archive verification was rebuilt for the multi-page site: it requires all
  fifteen topic pages to exist, checks each page's structure and offline
  self-containment, rejects inline `<style>` blocks and remote assets, resolves
  same-page and cross-page anchors, requires every page to be reachable from
  the hub and present in every sidebar, and keeps `docs/` free of stray files
  and non-teaching subdirectories.

### Removed

- `docs/design/dream-builder-legacy-poster.png`. The 2.9 MB demo poster was 96%
  of the documentation directory and its copy no longer described the shipped
  game; it remains available in Git history.
- The tracked `.claude/settings.local.json`, which contained only `{}`.
  Editor and agent-local state (`.idea/`, `.vscode/`, that settings file) is now
  ignored instead of committed.
- Empty leftover `.agents/` and `tmp/docx_render_check/` working directories.

### Fixed

- `scripts/verify-version-contract.ps1` silently lost half its coverage.
  Windows PowerShell 5.1 decodes a BOM-less script as the system ANSI codepage,
  so the Chinese alternatives in its forbidden-version regex
  (`产品版本`, `应用版本`, `公开版本`, `技术版本`) were mangled and never
  matched; only the ASCII alternatives worked. Both that script and the new
  `verify-loop.ps1` now carry a UTF-8 BOM. Verified by probe: a file containing
  a Chinese-labelled three-component version passed the gate before the fix and
  fails after it.
- `pnpm version:verify` failed outright after the documentation directory was
  renamed, because it still enumerated the removed `knowledge/` path.
- The quality-gate walkthrough in the archive listed seven `pnpm check` stages
  and omitted `desktop:verify-security` and `m2:verify`; it now documents all
  ten stages, including `loop:verify`, in their real execution order.

## [1.0] - 2026-08-10

### Added

- A single root `version.json` contract for public version 1.0, with automated
  checks across npm workspaces, Cargo, Tauri, the player UI, release files,
  Windows executable strings, and Installed Apps metadata.
- An explicit unpinned WebView2 Evergreen bootstrapper policy and a regression
  check that rejects accidental fixed-runtime configuration.
- A self-contained Chinese HTML knowledge archive under `knowledge/` covering
  the current product, TypeScript/React/R3F frontend, Rust backend, Tauri IPC,
  WebView2, security, performance, testing, and Windows release workflow.
- Automated HTML structure, anchor, local-link, coverage, and offline-asset
  verification in the standard project gate.
- Automated desktop security checks for the fixed loopback origin, CSP,
  least-privilege WebView permissions, and scoped log-directory access.
- A shared modal-focus contract with initial focus, Tab containment, close-key
  routing, and focus restoration across menus, settings, help, story, and diagnostics.

### Changed

- Release manifest schema 5 records only the public two-component version;
  output directories, deliverable names, Windows executable strings, and the
  Installed Apps entry all display 1.0.
- pnpm's content store, metadata cache, and virtual dependency tree are enforced
  below the repository root, with the global virtual store disabled.
- The M2 evidence workbench initializes new evidence drafts from the current
  public version instead of a stale hard-coded version.
- Compatible workspace dependencies were refreshed within their existing major
  lines, including React 19, R3F 9, Tauri 2 tooling, and Vitest 3; the test-only
  jsdom dependency moved to 30 to remove its deprecated encoding subdependency.
- Cargo's compatible lockfile set was refreshed through Tauri 2.11.5 and the
  current Tauri 2 plugin patches, pruning obsolete transitive crates.
- The Windows candidate workflow now uses the current Node 24-based
  `actions/upload-artifact` v7 release.
- Current documentation now has one product source of truth under `docs/game/`
  and one teaching source of truth under `knowledge/`.
- Light and automatic-light themes now use semantic product colors, including
  dedicated high-contrast borders, so title, credits, chapter, and utility copy
  remain readable on pale glass surfaces.
- The historical M2 capture is verified as an immutable report-and-artifact
  identity archive; the workflow no longer pretends a mutable current EXE is the
  exact binary measured in 2026-07.
- The Tauri CLI is pinned exactly to the upstream version from which the custom
  two-component NSIS display-version template was derived.
- SHA-256 evidence and release verification use a repository-owned streaming
  .NET implementation so stripped Windows CI sessions do not depend on the
  optional `Get-FileHash` cmdlet being available.

### Security

- Pinned `nanoid` 3.3.17 and PostCSS 8.5.23 across the Vite/Vitest dependency
  graph to remove the current high-severity issues and the later advisory for
  PostCSS's incomplete earlier source-map fix.
- Removed the unused direct filesystem plugin from the desktop application and
  reduced WebView capabilities to core close, save dialog, export reveal, and
  log-directory opening with an explicit application-log scope.

### Initial foundation completed on 2026-07-25

First complete single-chapter release of **Wisdom Tree Forest / 智慧树之森**.

#### Added

- **Complete game session**: title, continue/new journey confirmation, pause,
  return-to-title, chapter ending, credits, safe quit, and automatic progress.
- **Cartoon forest**: layered terrain, paths, boundary woodland, creek,
  mushroom grove, ruins, stylized vegetation, keeper avatar, and restoration
  changes controlled by graphics quality.
- **Player experience**: keyboard/mouse and standard gamepad input, procedural
  ambient music and effects, visual/audio progression feedback, onboarding,
  objective HUD, checkpoints, memory story, direction purification, and photo mode.
- **Preferences and recovery**: audio mix, camera sensitivity, three graphics
  tiers, reduced motion, high contrast, larger text, hint control, versioned
  save migration, backup restore, corrupt-save quarantine, and recovery notice.
- **Release operations**: consistent 1.0 product metadata, game-oriented NSIS
  copy, reproducible Windows release assembly, SHA-256 manifest, CI artifact
  workflow, source-tree fingerprinting, certificate-store production signing,
  independent candidate/production/install-state verification, and an
  install/upgrade/uninstall/recovery runbook.

#### Changed

- Seed and scene/model export controls moved into a collapsed Forest Workshop,
  keeping the default HUD focused on the player objective.
- Browser-only fallback remained available for development while the packaged
  application used the deterministic Rust backend.
- The build toolchain pinned PostCSS 8.5.18 to remove the high-severity
  source-map path traversal advisory from every Vite/Vitest dependency path.
- The deferred 3D scene separated the stable Three engine, R3F/Drei runtime,
  post-processing effects, optional glTF exporter, and game scene code, with
  build-time size budgets for initial-shell isolation.
- The target Windows device completed a per-user NSIS lifecycle: install, first
  launch, single-instance focus, normal exit, uninstall, and retained player
  data with no program residue.

### Earlier engineering foundation completed on 2026-06-18

Pre-release teaching-grade rebuild of the Dream Builder Fantasy Tree. It is part
of the 1.0 product history and is not presented as a separate public version.

#### Added

- **Monorepo**: pnpm workspace + Cargo workspace with unified config and a
  lint → typecheck → test → build gate.
- **Rust backend**: modular domain/generation/state/events/commands layers,
  structured errors, deterministic generation, managed state, async events,
  native menu/tray, plugins, ACL, and CSP.
- **Frontend**: React 19 + R3F, Zustand, typed and validated IPC, Web Worker
  fallback, native events, scene export, reusable liquid-glass components, and
  a custom GLSL Fresnel crystal shader.
- **Packaging and teaching**: bilingual per-user NSIS packaging and a
  multi-chapter teaching set, now consolidated into the 1.0 HTML archive.
