# Echo Version 1 — Test Report

**Test date:** 5 December 2026
**Method:** automated end-to-end tests (`tests/acceptance.js`) that drive the real interface through mouse clicks and keyboard input. They run in headless Google Chrome (Chromium engine) through Playwright 1.63.
**Server setup:** the site was served by `python3 -m http.server`, with the project in a subdirectory (`http://127.0.0.1:8765/echo/`) to mimic a GitHub Pages repository path.
**Raw results:** `docs/test-results.json` · **Screenshots:** `docs/screenshots/`

Every check reads the item IDs rendered in the DOM (`data-id`, `data-type`) and the on-screen Inspector text. Expected arrays were copied independently from Document 07, not imported from `simulation.js`.

## Executed tests

| ID | Test | Result | Evidence |
|---|---|---|---|
| T01 | Initial Feed | **PASS** | 12 unique cards, 4A 4B 2I 2G, order exactly matches the ST00 array |
| T02 | First A Interaction | **PASS** | Opened A01 → Back: ST01, 7A 2B 1I 2G; open count = 1, unchanged by Back; related items A02, A03, B01, A04 (matches VC02) |
| T03 | Repeated A Interaction | **PASS** | Opened A02 → Back: ST02, 9A 1B 0I 2G, open count = 2. A third consecutive A stays at ST02 |
| T04 | Symmetrical B Scenario | **PASS** | Restarted, opened B01 → ST03 (2A 7B 1I 2G), then B02 → ST04 (1A 9B 0I 2G); exact arrays match |
| T05 | Educational Content Marker | **PASS** | ST02 feed has exactly one marker (A10); ST04 has exactly one (B10). Both detail screens show only the neutral placeholder text |
| T06 | General Content | **PASS** | Opened G01 → ST05: G01, G03, A01–A03, B01–B03, I01, I02, G02, G04 (3A 3B 2I 4G). The Culture (G04) and Lifestyle (G06) variants also match the Doc 07 rule |
| T07 | Explore Filtering | **PASS** | All 28 / Politics & Society 22 / Technology 2 / Culture 2 / Lifestyle 2. Scenario, open count, and feed unchanged by filtering. "All" order = dataset order |
| T08 | Restart Simulation | **PASS** | From ST05 with 5 opens → ST00, 0 opens, selection cleared, streak cleared, on Home with the original feed |
| T09 | Inspector Accuracy | **PASS** | Inspector checked against the rendered Home feed in ST00, ST02, ST04 and ST05. ST02 display: 9/12 (75.0%), 1/12 (8.3%), 0/12 (0.0%), 2/12 (16.7%), 1 marker (matches VC06) |
| T10 | Navigation | **PASS** | Home/Explore/About ×6 with no state change and correct `aria-current`. Related card opens and counts once. Double-click = 1 event. Enter on a card and Space on Back work. All 12 Home cards and all 28 Explore cards open their own detail screen. Reload resets to ST00 |
| T11 | Responsive Layout | **PASS** | 1440px: 4 columns · 1024px: 4 · 820px: 2 · 390px: 1 · 320px: 1. No horizontal overflow on Home, Detail, Explore or About at any width. All navigation controls visible and ≥32px tall |
| T12 | GitHub Pages Compatibility | **PASS (local emulation)** | The root page's Version 1 link works. All images load from relative paths. 0 HTTP errors, 0 external requests, 0 JavaScript errors |

### Additional checks executed

- **A↔B switching:** opening an A item from ST04 → ST01.
- **Informational item:** I01 → ST00 with the streak cleared. A following A item → ST01, not ST02.
- **Storage:** after the test run, `localStorage` = 0 keys, `sessionStorage` = 0 keys, `document.cookie` = empty.
- **Colour contrast** (WCAG ratios, calculated):
  - primary text on background: 16.1:1
  - secondary text on background: 4.7:1
  - secondary text on white: 5.0:1
  - white on accent button: 4.9:1
  - active nav label: 5.6:1
  - white badge text on its dark pill: above 7:1
- **Visual review:** screenshots of every screen at desktop, tablet and mobile sizes were inspected manually.

## Not executed

| Item | Reason |
|---|---|
| Real deployment to GitHub Pages | Not possible from this environment. T12 was emulated with a local subdirectory server |
| Firefox and Safari/WebKit | Only Chromium was available. The code uses standard features (CSS grid, `aspect-ratio`, `:focus-visible`, `Element.closest`) supported by current versions of both |
| Physical mobile and tablet devices | Responsive behaviour was tested by viewport emulation only |
| Screen-reader testing (NVDA, JAWS, VoiceOver) | Not available. Semantic markup, labels, `aria-current`, `aria-pressed`, and a live region were implemented but not verified with assistive technology |
| Usability testing with participants | Outside the implementation scope |
