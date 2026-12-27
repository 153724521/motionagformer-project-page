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

## [2026-12-26] - Batch 4: Group Reproduction of Official Model, Robustness & Convergence Charts, Pareto Explorer

### Added
- Added a dedicated **"Group Reproduction on Human3.6M (Official Model)"** section at the top of `#benchmarks` (`#group-reproduction`) plus a hero quick-jump banner:
  - Strictly uses results from the **unmodified official MotionAGFormer paper model** (no self-designed jitter/acc training variants):
    - Official pretrained checkpoint `motionagformer-b-h36m.pth.tr`: **P1 = 38.49 mm** vs. paper 38.4 mm (+0.09 mm), **P2 = 32.63 mm** vs. 32.6 mm, **Accel = 0.995 mm/s²** (test-time flip augmentation enabled, 11,723,811 parameters).
    - Deterministic test-time 2D Gaussian jitter sweep (`seed = 123`, `(x, y)` channels only): `σ = 0 / 0.0025 / 0.005 / 0.01 / 0.02` → P1 `38.49 / 38.75 / 39.71 / 45.04 / 68.26 mm`, Acceleration `0.995 / 1.12 / 1.64 / 5.04 / 20.04 mm/s²`.
    - Standard `train.py` from-scratch run (`batch_size = 8`, 30 epochs vs. paper's 90 / upstream yaml's 60 epochs at `batch_size = 16`): full P1 & P2 curve over epochs 1–30 (best at epoch 28: **40.36 mm P1 / 33.53 mm P2**, independently re-evaluated at 40.358 / 33.533 mm; final-epoch Acc error **0.936 mm/s²**).
  - Interactive jitter chart with three views (**P1 Error**, **Acceleration**, **Dual-Axis View**) and σ-to-pixel conversion notes (`X / w × 2 − [1, h/w]`, w = 1000 ⇒ σ = 0.005 ≈ 2.5 px std).
  - Three key findings: (1) official weights reproduce paper within 0.09 mm; (2) temporal smoothness degrades much earlier than position error under tiny 2D jitter (20.1× Acc blow-up vs. 1.77× P1 at σ = 0.02); (3) velocity loss keeps clean acceleration error low even under a short 30-epoch budget.
- Upgraded the **Efficiency vs. Accuracy scatter plot**:
  - Three switchable x-axes: **MACs / Frame**, **Parameters**, and **Context Length T**, each with a tailored analytical insight card.
  - Computed **Pareto frontier** (lower P1 for lower budget) drawn as a dashed teal curve.
  - Clean 2-group color encoding (MotionAGFormer blue with XS/S/B/L labels; baselines grey), CE encoding via filled (CE ✗ Seq2Seq) vs. hollow (CE ✓ center-frame) markers, toggleable baseline visibility, hover tooltips, and off-scale `MHFormer (7,096 M MACs/frame)` callout arrow.

### Changed
- Wrapped the full benchmark tables (`Table 2`, `Table 3`, Loss & Training Setup) inside an expandable `<details id="fullTablesDetails">` block so reproduction findings and visual comparisons lead the narrative while raw tables remain one click away with all existing tabs functional.
- Applied academic three-line table styling (`.academic-table`): moved units into column headers (`Params (M)`, `MACs (G)`, `MACs/frame (M)`), right-aligned numeric columns with `tabular-nums`, added footnotes explaining `*`, `CE`, and `P1†`.
- Added the `None` positional-embedding P1 value (**39.3 mm**, Paper Table 6) to Ablation card 3 alongside the Fig. 5 acceleration values (with units `mm/s²`).

## [2026-12-26] - Batch 5: Editorial Hero, Abstract / TL;DR, Paper Table 5 & De-Cardified Layout

Inspired by reviewing the assignment's reference Project Pages (`LoopViM`, `MoTHer`, `CAT4D`, `AVSR-Diff`), which favor a minimal typography-led Hero, three primary dark links (Paper / Code / arXiv), a visible Abstract block, and open whitespace instead of stacked card grids.

### Added
- Added a dedicated **`#abstract`** section immediately after `#playground` (leaving `#demo-video` and `#playground` untouched):
  - Original paper Abstract excerpt with an explicit **metric-discrepancy note** (abstract assigns 16.2 mm / "3×" to Model B, whereas Tables 2–3 give 16.2 mm on Model L and 3.6× per-frame MACs reduction).
  - **"TL;DR — In Four Points"** executive summary synthesizing complementary inductive biases, parallel fusion, Seq2Seq efficiency, and our group's verified 38.49 mm reproduction + jitter sensitivity finding.
- Restored **Paper Table 5** ("Alternative Graph-Stream Modules") in `#ablations` with an explanation of why replacing GCN with CTR-GCN hurts (+2.5 mm P1): dense per-channel topology refinement destroys complementarity with the Transformer stream.
- Added **IntersectionObserver scroll-spy** highlighting the current section in the top navigation bar, with `#abstract` and `#group-reproduction` navigation entries.
- Expanded `README.md` with GitHub Pages URL, local preview command, update-log link, and explicit **teammate ownership boundaries** for Demo Video and Interactive Playground.

### Changed
- **Hero redesign**: removed colorful gradient text / venue pill, centered clean black typography, added a concise one-sentence lead, set Paper / Code / arXiv as matching dark primary buttons, surfaced the "Unofficial reproduction & interactive companion by a course project team" attribution line, and simplified the reproduction banner into a single clean pill link to `#group-reproduction`.
- **De-cardified hero metrics, Method pillars, and Ablations**: replaced heavy boxed shadows and backgrounds with open 4-column metric stats and top-ruled editorial columns (3-line academic tables inside ablations), significantly reducing visual clutter and "template-like" card density.
- Updated **Abstract metric footnote** and footnote on **Table 4 vs. Table 2 MACs discrepancy** (`64.7 G` vs. `48.3 G` for the same 16×128 configuration — each table's original printed value is preserved and documented).
- Fixed acceleration-error units from `mm` to `mm/s²` in the positional-embedding ablation card and clarified the Temporal PE explanation (feature-indexed K-NN and MHSA preserve temporal order; adding Temporal PE degrades P1 to 40.5 mm vs. None 39.3 mm / Spatial-only 38.4 mm per Table 6).
- Improved **mobile navigation** (`≤640 px`) so the brand and horizontally scrollable section links wrap cleanly onto two rows without clipping, and adjusted `scroll-padding-top` accordingly.

## [2026-12-26] - Batch 6: Live-Site Nav Width, Scroll-Spy Accuracy & Favicon Fix

### Fixed
- **Live verification finding:** after adding Abstract / Reproduction links in Batch 5, the top nav exceeded the 1120 px container width at 1440 px viewport and clipped `BibTeX`. Shortened labels (`Architecture`, `Results`), removed the separate `Reproduction` nav link (reachable from Benchmarks and the hero reproduction banner), compacted nav spacing, hid secondary links (`Abstract`, `BibTeX`) below 1120 px, and wrapped `.nav-links` onto its own full-width second row below 840 px so the bar never clips awkwardly on tablets or desktops. On phones (`<640 px`) links scroll horizontally in a single clean row with zero page-level horizontal overflow.
- Replaced IntersectionObserver-based nav highlighting with a deterministic scroll-position probe over top-level sections so scrolling inside `#benchmarks` or `#group-reproduction` reliably highlights **Results**, and bottom-of-page highlights **BibTeX** when visible.
- Added an inline SVG `<link rel="icon">` data URI (blue-teal gradient "M" badge) to eliminate the default browser `/favicon.ico` 404 request in console/network logs.

## [2026-12-26] - Batch 7: Poster-Style Redesign (LoopViM-Inspired) — Dark Hero, Real-Data Motion, High-Contrast Bands

Re-audited the page against [LoopViM](https://rover-xingyu.github.io/LoopViM) (one of the assignment's reference pages). LoopViM's formula: floating capsule nav → oversized headline + one sentence → a single **moving** hero visual → proof numbers; only ~6 screens, one visual center per screen, baselines visually demoted. The previous page had a static text-only hero, eight sections sharing one identical `eyebrow + title + subtitle + content` template, and almost no dark surfaces — i.e. weak visual impact, repetitive layout, and low contrast that causes reading fatigue.

### Added
- **Live 2D→3D lifting stage in the hero** (`#lift2dSvg` / `#lift3dSvg`), driven by a real Human3.6M test clip:
  - New asset `assets/hero-motion.js` (53 KB) is generated **read-only** from the official test split `data/motion3d/H36M-243/test/00000000.pkl` (122 frames after stride 2): Stacked Hourglass 2D detections with per-joint confidence + ground-truth 3D. **No model inference is run** — the page states this explicitly.
  - Left pane draws the 2D detections (dot size/opacity = detector confidence, left/right limbs color-coded like the paper's Fig. 4); right pane renders the 3D skeleton with perspective projection, depth-sorted joints, and a rotating ground ring.
  - Controls: Orbit / Front / Side view modes, Play–Pause, frame scrubber, progress meter. Honors `prefers-reduced-motion`.
- **Motion system**: hero number count-up on first view, scroll-reveal (`IntersectionObserver`, staggered `--reveal-delay`) for headings and result blocks, and automatic nav theme switching (dark translucent capsule over the hero, light capsule afterwards). All motion degrades to no-op under `prefers-reduced-motion`.
- **Dark result poster band** (`#headline-results`) between Architecture and Benchmarks: three oversized gradient numbers (38.49 mm reproduction · 3.6× fewer MACs · 20× acceleration sensitivity) with CTAs — a high-contrast anchor that breaks up the all-white page.
- **Hero stat strip** with count-up values (38.4 mm, 16.2 mm, −72% params, 3.6× MACs).

### Changed
- **Hero** rebuilt as a dark poster stage (`#0A0E1A` + blurred blue/teal glow): marketing-style headline "Lift 2D keypoints into 3D motion with a Transformer–GCNFormer hybrid", the full paper title retained underneath, white primary buttons (Paper / Code) plus ghost links (arXiv / Our reproduction).
- **Navigation** became a floating capsule (LoopViM-style) instead of a full-width bar.
- **Section headings** replaced by oversized poster titles ("Global context meets local anatomy.", "Inside the AGFormer block.", "Every number, charted.", "What each part buys you.", "Cite this work.") and the repeated blue eyebrow labels were removed — except inside the teammates' `#demo-video` / `#playground`, which are restored to their original headings.
- **Abstract** changed from a two-column text block to a single wide large-type paragraph plus a four-column TL;DR strip (2 columns on tablet, 1 on phone), removing another duplicated two-column layout.
- **Footer** switched to the dark theme.

### Fixed
- Restored the original headings/eyebrows inside `#demo-video` and `#playground` after a first pass altered them; both sections are again byte-identical to the initial deployment (`be72c15`), so teammates' merge targets are untouched.
- Fixed the 3D floor ring being drawn above the head (screen-space y grows downward in this dataset), and the pane captions overlapping the ring.

## [2026-12-26] - Batch 8: Layout Variety — Dark Method Explainer, Global-vs-Local Figure, Alternating Ablations

Continued the poster-style pass. Batch 7 fixed the hero and added contrast bands, but `#method` and `#ablations` still reused the same "three equal cards" template, so the page kept repeating one layout. This batch gives each of those sections its own form.

### Added
- **Global-vs-local figure** in `#method` (`.method-figure`): one real Human3.6M pose (frame 0 of the test clip, `assets/hero-motion.js`) drawn twice over the same body — 16 dense all-to-all attention lines (blue, animated dash flow) behind the 16 sparse `graph.py` skeleton edges — with corner labels contrasting the Transformer and GCNFormer views. Coordinates are projected from the same read-only clip data as the hero stage; **no model inference is run**.
- **Numbered method points** (`.method-points`, `01 / 02 / 03`) replacing the three equal text cards, so the section reads as a sequence of claims rather than a row of identical boxes.

### Changed
- **`#method` is now a dark explainer section** (`--ink`), giving a light → dark → light rhythm between Abstract and Architecture instead of another white block. The Seq2Seq lab, its rows, stat cards, progress bars, output tracks, buttons, and speed selector are re-themed for the dark surface; the ratio value stays amber for emphasis.
- **`#ablations` switched to an alternating split layout**: each study is now a full-width row with copy (title, description, takeaway) on one side and its chart/table on the other, flipping sides on even rows. This removes the third repetition of the "3 equal cards" pattern and gives every chart room to breathe.
- **BibTeX block** darkened (`#060A14`) with a wider, more poster-like presence.

### Fixed
- Corrected the method figure's skeleton geometry, which was drawn with hand-typed coordinates that fell outside the SVG `viewBox`; it now uses real clip coordinates scaled uniformly (preserving true body proportions) inside the viewBox.
- Fixed dark-theme selectors that did not match the actual markup: `.seq-row-ours` (not `.seq-row.ours`) and the speed `<select id="seqSpeedSelect">`, which has no class and was previously left as a white control on a dark panel.
- **Mobile navigation no longer clips links.** Below 720 px the capsule nav now wraps its links onto centered rows instead of cutting off `Architecture` / `Results` / `Ablations` off-screen; verified all 7 visible links stay within a 390 px viewport.
- Added `prefers-reduced-motion` handling for the new attention-line flow animation.

## Human3.6M paper evidence

- Added an independent section between the hero and demo. Two sequences pair MotionAGFormer-B with three selectable baselines, including a shared failure case.
- Added a 15-action MPJPE comparison with four 243-frame baselines and a schematic joint comparison. Values in the chart come from Table 8, with signed differences computed from the published tenths of a millimeter.
- Source: Mehraban, Adeli & Taati, [MotionAGFormer, Appendix A and C](https://arxiv.org/pdf/2310.16288#page=11), Fig. 7, Table 8 and Figs. 9–10. The two local figure grids preserve the published predictions and gray ground truth. SVG viewports select the model rows and frames for comparison.
- No new inference or training. The existing video, playground, group reproduction and their scripts are unchanged.

## Motion Lab

- Added a hero link and an independent interactive section before the paper comparisons. The video and playground mounts remain unchanged.
- Depth challenge uses six sampled poses and the camera-space Z ordering of ankles 3 and 6. The side view and scrubber use the existing Human3.6M annotations in assets/hero-motion.js.
- Wrist and ankle trails track 24 samples in pelvis-relative coordinates. These are annotated positions, not learned attention or fusion weights.
- Input noise uses repeatable simulated 2D offsets. The five Model B results use the existing group reproduction data, with no interpolation or inference. No new training, model outputs or data requests.

## 2026-12-27 — Demo videos and supplementary data

- Filled the reserved Demo Video slot with four credited, silent, three-panel examples and matched 25 fps pose and clip downloads. Preserved the mount ID and the existing Playground implementation.
- Added an independent Human3.6M joint dropout test for pretrained Model B. The separate [supplement](assets/demo/experiments/README.md) includes the additional checkpoint comparisons. No changes to the official reproduction charts.
