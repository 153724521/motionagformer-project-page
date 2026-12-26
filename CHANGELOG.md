# Changelog

All notable changes to the MotionAGFormer academic project page are documented in this file.
Each iteration is committed and pushed to `main` (deployed via GitHub Pages) after local verification.

## Collaboration Boundaries

- `#demo-video` and `#playground` interiors, mount element IDs, and their placeholder JavaScript are owned by teammates. Do not replace or rewire them here.
- All reproduction numbers displayed on the page must come from already-completed official-paper reproduction logs on the CSC server. Do not launch new training/inference jobs or use other members' in-progress private experiments.

## [2026-12-26] - Batch 1: Metadata, Links, Integrity Notes & Changelog Infrastructure

### Added
- Added `CHANGELOG.md` to track every verified update and GitHub sync.
- Added an `arXiv` external link button and removed the redundant `BibTeX` jump button from the hero actions.
- Added an explicit "Paper abstract note" clarification on the MPI-INF-3DHP `16.2 mm` metric: the paper abstract attributes `16.2 mm` to Model B, whereas Table 3 and Section 4.4 report `16.2 mm` for Model L and `18.2 mm` for Model B.
- Added non-official academic supplement notice in the footer with link to this GitHub repository's changelog.

### Changed
- Updated `<meta name="description">` to state this is an unofficial course reproduction and interactive companion page rather than an official project page.
- Renamed `3.6× Faster` headline card to `3.6× Fewer MACs` (compute reduction measured in MACs/frame, not wall-clock latency) and changed `1/4 Params` to `−72% Params` (`11.7M` vs `42.5M`, exact ratio `27.5%`).
- Fixed extra space before the colon in the hero title (`MotionAGFormer:`).
- Removed template boilerplate `Typography set in standard Google Sans .` from the footer.
- Scoped two `min-width: 0` overflow containment rules around `#demo-video` and `#playground` containers (without touching their internal DOM or scripts) so existing placeholder wrappers cannot cause horizontal page overflow on mobile.

## [2026-12-26] - Batch 2: Local KaTeX Typesetting & Seq2Seq Efficiency Explainer

### Added
- Vendored KaTeX 0.19.2 locally under `vendor/katex/` (CSS, JS, and WOFF2 fonts, ~545 KB total, MIT license) so mathematical equations render offline and behind GitHub Pages without external CDN dependencies.
- Added MetaFormer residual block formula with official-code LayerScale (`γ` initialized to `10⁻⁵`) in the architecture inspector panel.
- Added an interactive **"Why MACs Alone Is Misleading"** animated explainer at the bottom of `#method`:
  - Compares center-frame-only inference (`CE = ✓`) vs. MotionAGFormer-B's sequence-to-sequence lifting (`CE = ✗`) using exact Paper Table 2 values.
  - Switchable baselines (`MHFormer`, `P-STMO`, `PoseFormerV2`) with live pass count, cumulative compute per 243 emitted frames, and per-frame MACs ratio (e.g., `35.8×` for MHFormer, `2.7×` for PoseFormerV2).
  - Play/Pause, Replay, and speed controls, with automatic pause when scrolled out of viewport (`IntersectionObserver`).

### Fixed
- Corrected Adaptive Fusion formula to use `(i-1)` layer features (`F_TF^{(i-1)}`, `F_GF^{(i-1)}`) per Paper Eq. 8–9; previously displayed `(i)` on all terms.
- Documented official-code details in inspector insights: per-token scalar pair `(α_TF, α_GF)` from `Linear(2d, 2)` initialized at 0.5, `K=2` Top-K self-similarity including frame `t` itself on the diagonal, and final `LayerNorm` before `rep_logit`.
- Fixed residual vector symbol in inspector formula (was `\mathbf{0}` glyph in preview, replaced with proper `\mathbf{x}`).
- Fixed loss & training setup card to render formulas via KaTeX and note paper-vs-code hyperparameter differences (`λ_ΔP = 20.0`, `λ_scale = 0.5`, 90 epochs in paper text vs 60 in official yaml).
- Fixed CSS Grid intrinsic min-width blowout (`minmax(0, 1fr)`) in new explainer and `#architecture` / `#method` grids so mobile viewports (`390`, `768`, `1024` px) have zero horizontal overflow.

## [2026-12-26] - Batch 3: Accurate Graph Topology (Paper Eq. 7 vs Official Code) & Label Fixes

### Added
- Rebuilt the Spatial Topology simulator with three exact modes:
  - **Released Code (`graph.py`)**: draws the exact 17×17 binary adjacency matrix from official `model/modules/graph.py` `CONNECTIONS` dict (no `+I` diagonal; 3 directed one-way edges `14→8`, `11→8`, `4→0`). Clicking a joint highlights its outgoing row neighbors (teal) vs incoming-only joints (amber) and explains the parallel self-feature branch `F·W₂` (`self.U`).
  - **Paper Eq. (7) (`A + I`, symmetric)**: contrasts paper's self-loop convention against the code's `adj` matrix whose diagonal is `0`.
  - **Transformer Receptive Field**: shows uniform all-to-all reachability without fabricating numerical attention weights.
- Added a temporal **Top-K Selection Rule Schematic** explaining why `x @ xᵀ` Top-2 in `graph.py` always includes frame `t` itself (matrix diagonal) plus one best-matching other frame, demonstrating how `K=2` graphs become dominated by self-loops + thin local bands (visually consistent with Paper Fig. 6).

### Changed
- Labeled temporal matrix schematic explicitly as a rule illustration ("not measured activations"), avoiding confusion with trained model activations.
- Increased temporal schematic resolution from 48×48 to 60×60 for clearer diagonal visibility.

### Fixed
- **Critical anatomical label bug**: previous `joints17` swapped left/right labels relative to official `data/const.py` (`1` is `Left hip`, not `Right hip`; `11` is `Right shoulder`, not `Left Shoulder`). All 17 labels now match `H36M_JOINT_TO_LABEL` from the CSC reproduction repo and official code, and node coordinates place subject-left on viewer's right (facing view).
- Removed `seededRandom`-driven fake Fig. 6 reproduction claims and synthetic distance-formula "attention" weights.
