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
