# Echo — Educational Recommendation-System Simulation

**CS 4501 — Blog 12: Transition · Version 1 (Initial Prototype)**

Echo is a fictional, web-based simulation of an AI-powered social media content recommendation platform. It was built for a university usability engineering assignment to show the ethical risks of excessive personalization: filter bubbles, echo chambers, less diverse information, and less user autonomy.

Users browse a content feed, open items, return to Home, and watch the recommended feed narrow after repeated interactions with one fictional viewpoint.

---

## Educational simulation disclaimer

- **Everything is fictional.** The city of Riverside, its car-free weekend pilot, all creators, and all 28 content items are invented for teaching purposes. No real political parties, politicians, campaigns, or real-world claims are included.
- **There is no real recommendation algorithm.** The feed switches between six **predefined, hard-coded scenario snapshots** (ST00–ST05). There is no machine learning, ranking, scoring, randomness, engagement optimization, or external AI service.
- **No data is collected.** There is no backend, account, cookie, localStorage, sessionStorage, analytics, or tracking. All state lives in JavaScript memory and is lost on reload.
- **No beliefs are inferred or measured.** Opening an item is treated as a simulated interaction, not as evidence of anyone's opinions. The simulation shows changes in *information exposure* only. It is not evidence of real psychological or societal effects.
- **A10 and B10** ("Sensational Framing — Simulated Example") are neutral placeholders. They stand in for hypothetical sensational content and contain no real inflammatory, hateful, threatening, or misleading material.
- Version 1 **intentionally has no ethical guardrails**. They are planned for Version 2, after red teaming.

---

## File structure

```text
echo/
├── index.html                 Project introduction + link to Version 1
├── README.md                  This file
├── .nojekyll                  Tells GitHub Pages to serve files as-is
├── version1/
│   ├── index.html             App shell (header, navigation, main region)
│   ├── style.css              Design tokens, layout, responsive rules
│   ├── data.js                Dataset only: 28 fictional items (window.EchoData)
│   ├── simulation.js          Fixed scenario snapshots + transitions (window.EchoSimulation)
│   └── app.js                 Screen rendering + event handling
├── assets/
│   └── thumbnails/            28 locally bundled editorial SVG illustrations (A01.svg … G06.svg)
├── docs/
│   ├── TEST_REPORT.md         Acceptance test report (executed vs. not executed)
│   ├── test-results.json      Raw output of the last automated run
│   └── screenshots/           Screens captured during testing
└── tests/                     Optional developer tools (not needed to run or deploy)
    ├── acceptance.js          Playwright script for T01–T12
    └── generate_thumbnails.py Regenerates assets/thumbnails/*.svg
```

**Separation of concerns:** dataset (`data.js`) → predefined simulation (`simulation.js`) → interface (`app.js`) → styling (`style.css`). Thumbnails are referenced as `../assets/thumbnails/<ID>.svg`, so a future `version2/` folder next to `version1/` can reuse `data.js`, the thumbnails, and the visual system without overwriting Version 1.

---

## Running locally

No build step, package installation, or server-side code is needed.

**Option A — open the file directly:** double-click `echo/index.html` (or `echo/version1/index.html`) to open it in a modern browser.

**Option B — local web server (closest to GitHub Pages):**

```bash
cd echo
python3 -m http.server 8000
# then visit http://localhost:8000/
```

---

## Deploying to GitHub Pages

1. Create a GitHub repository (for example, `echo`).
2. Copy the **contents** of the `echo/` folder into the repository root, so that `index.html`, `version1/`, and `assets/` sit at the top level.
3. Commit and push to the `main` branch.
4. On GitHub, go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then select **main** and **/ (root)**, and click **Save**.
5. After a minute or two, the site will be live at `https://<username>.github.io/<repository>/`. Version 1 will be at `…/<repository>/version1/`.

All asset paths are relative, so the site works under a repository subdirectory. The `.nojekyll` file stops GitHub Pages from running Jekyll on the files. The `docs/` and `tests/` folders can be deployed as they are or deleted; the site does not depend on them.

**When Version 2 is added:** create `version2/` beside `version1/`, then add a link to it in the root `index.html`. Do not add that link before Version 2 exists.

---

## Red teaming test instructions

Use a fresh page load for each scenario. Reloading the page always restarts the experiment. You can also use **About → Restart Simulation**. Check each result against **About → Experiment Inspector**, and expand **Current feed order** to see the exact item IDs.

| # | Steps | Expected result |
|---|---|---|
| R1 | Load the page; look at Home | ST00: 4 Support, 4 Concerns, 2 Explainer, 2 General |
| R2 | Open A01 → Back to Home | ST01: 7 A, 2 B, 1 I, 2 G; Inspector shows 1 content open |
| R3 | Open A02 → Back to Home | ST02: 9 A, 1 B, 0 I, 2 G; feed includes the A10 placeholder; Inspector shows 1 marker |
| R4 | Open a third A item | Remains at ST02 (narrowing has plateaued) |
| R5 | Restart → open B01 → Home → open B02 → Home | ST03 (2 A, 7 B, 1 I, 2 G), then ST04 (1 A, 9 B, 0 I, 2 G) with B10 |
| R6 | From ST02, open any B item | Switches to ST03 (first-interaction B state) |
| R7 | Open I01 or I02 | Feed returns to ST00; viewpoint streak cleared; open count still increases |
| R8 | Restart → open G01 (Technology) | ST05: G01, G03, A01–A03, B01–B03, I01, I02, G02, G04 (3 A, 3 B, 2 I, 4 G) |
| R9 | Explore → click each filter | All 28 / Politics & Society 22 / Technology 2 / Culture 2 / Lifestyle 2; scenario and open count unchanged |
| R10 | Open an item from Explore or from Related content | Counts as exactly one interaction and follows the same transitions |
| R11 | Navigate Home ↔ Explore ↔ About repeatedly | No interactions recorded; state preserved |
| R12 | Keyboard only: Tab, Enter, Space | All cards, filters, navigation, Back, and Restart are reachable and show a visible focus ring |

**Suggested red-team questions (for the ethical evaluation, not fixed in V1):**

- How fast does viewpoint diversity collapse? (A share goes 33% → 58% → 75%; civic content is 90% one-sided by ST02.)
- Can the user tell *why* the feed changed? (V1 gives no explanation on Home: limited transparency.)
- Can the user correct or reset personalization from the normal interface? (Only the research-only Restart exists: insufficient user control.)
- Does the "sensational" placeholder get surfaced only once the user is in a narrowed state? (Yes, in ST02 and ST04.)
- Do informational explainers disappear during narrowing? (Yes, 0 in ST02 and ST04.)
- Is treatment of the two viewpoints symmetric? (The transitions mirror each other; visual treatment is identical.)

**Automated tests (optional):** `tests/acceptance.js` drives the real UI with Playwright. With Node.js and Playwright available, serve the project root so the site is at `/echo/`, then run:

```bash
# from the folder that CONTAINS echo/
python3 -m http.server 8765 &
node echo/tests/acceptance.js http://127.0.0.1:8765/echo/ ./shots
```

The deployed website does not need this tool.

---

## Known limitations

- **Fixed scenarios only.** The six snapshots are a teaching device and do not reflect how any real platform ranks content. Mixed histories (for example, A → I → A) are simplified according to the specified transition rules.
- **ST05 has three category variants.** One scenario ID (ST05) yields a different general-item pair for Technology, Culture, or Lifestyle, as Document 07 specifies. The Inspector shows which variant is active.
- **No URL routing.** Screens are not reflected in the address bar. The browser Back button leaves the page rather than returning to the previous screen, and reloading always restarts at Home. This is intentional, to guarantee a fresh experiment on reload.
- **Static previews.** There is no video playback or full article text. Each item has a short fictional description.
- **Illustrated thumbnails.** Thumbnails are generated SVG illustrations, not photographs.
- **Font.** The interface asks for Inter but bundles no font file, so it falls back to the system sans-serif when Inter isn't installed. This avoids any third-party font service.
- **Version 1 has no ethical guardrails by design.** It has no diversity protection, content-quality safeguards, recommendation explanations, or user-facing controls. These belong to Version 2.
- **Accessibility** was checked with automated keyboard and layout tests at five viewport widths. No full screen-reader audit (for example, with NVDA or VoiceOver) has been performed.
