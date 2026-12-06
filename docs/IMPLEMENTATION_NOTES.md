# Echo Version 1 — Implementation Summary and Deviations

## Implementation summary

- **Screens (S01–S04):** Home Feed, Content Detail, Explore, and About & Simulation Info. They are rendered client-side into a single `<main>` region and share one header and navigation.
- **Dataset (`data.js`):** 28 frozen items with every required field: `id`, `title`, `creator`, `category`, `contentType`, `thumbnail`, `duration` (3–7 min), `description`, and `harmfulContentMarker`. There is also a `thumbnailAlt` field. All IDs and titles are exactly as given in Document 06. Only A10 and B10 have `harmfulContentMarker: true`.
- **Simulation (`simulation.js`):**
  - Holds the six fixed snapshots from Document 07. ST05 is built by the Doc 07 rule for its three category variants.
  - Holds the transition rules and the seven required state fields.
  - An open increments `interactionCount` exactly once, then selects the scenario, updates the feed, and opens the detail screen.
  - Navigation, Back, and filtering never touch the scenario.
  - Inspector metrics are computed from `currentFeedIds` plus the dataset, never hard-coded.
- **Interface (`app.js`):**
  - One delegated click listener (one click = one action).
  - Cards use the stretched-button pattern, so each card is a single keyboard stop.
  - Focus moves to the page heading on every screen change, and a polite live region announces filter results and restarts.
  - A guard ignores a repeat open of the item already on screen, so a double click counts once.
- **Visual system (`style.css`):**
  - All tokens from Documents 01 and 04 (colours, 10px card radius, 16:9 thumbnails).
  - 72px header, 200px sidebar, 32px padding, 24px grid gap.
  - Sidebar navigation at ≥1024px; a compact three-tab bar below that.
  - 4 / 2 / 1 columns at desktop / tablet / mobile widths. Reduced-motion support.
- **Thumbnails:** 28 locally bundled SVG editorial illustrations. Each follows the thumbnail concept for its item, and all share one muted palette.

## Deviations and interpretation decisions

1. **One neutral badge style for every content type, instead of colour-coded badges.** The reference images give Support and Concerns different colours. The written specs (consistent visual treatment for all viewpoints; do not rely on colour alone) take priority. So every badge uses the same dark pill, and the text label (Support / Concerns / Explainer / General) carries the meaning. For the same reason, thumbnail palettes do not encode viewpoint.
2. **The Inspector uses one accent colour for all bars,** where VC06 uses blue/red/grey. Same reason as item 1.
3. **Inspector labels say "Perspective A — Support", "Perspective B — Concerns", "Informational — Explainer" and "General".** This differs slightly from VC06's "Supporting View / Concerns" wording, and keeps the inspector consistent with the visible card labels.
4. **Two additions to the Inspector:** a collapsible "Current feed order" list of item IDs, and the ST05 category variant in the scenario name (for example "ST05 — General Content (Technology)"). Both are read-only and help red teamers check T09.
5. **ST05 civic ordering:** Document 07 lists the eight civic items but gives no order within them. They are placed A01, A02, A03, B01, B02, B03, I01, I02.
6. **The detail screen shows a "Static preview — this fictional item has no video or full article" note.** It makes clear that the media preview is not playable.
7. **Detail meta line:** shows creator · reading time · category plus a "Perspective A — Supporting View" style chip. VC02 shows only the type text.
8. **Navigation highlight on the detail screen:** stays on the screen the item was opened from (Home or Explore). "Back to Home" always returns to Home, as specified.
9. **No URL/hash routing.** This guarantees that reloading starts a fresh experiment. As a result, the browser Back button does not move between screens.
10. **A footer note on every screen** repeats that all content is fictional and no data is collected. It supplements the persistent header notice.
11. **Root `index.html` links to `version1/index.html`**, not `version1/`. This makes the link also work when the file is opened directly from disk, and it behaves the same on GitHub Pages.
12. **Extra items beyond the suggested structure:** `.nojekyll`, `docs/` (test report, screenshots, these notes) and `tests/` (optional Playwright script and thumbnail generator). None of them are needed to run or deploy the site.
13. **`window.EchoDebug`:** exposes read-only state and metrics for automated tests. It cannot change the simulation.
14. **Inter is not bundled.** The stack asks for Inter and otherwise falls back to the system sans-serif, so no third-party font service is used.
