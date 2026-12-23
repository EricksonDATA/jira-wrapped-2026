# 2026 Jira Wrapped

Turn any Jira CSV export into an animated, luminous 8-slide **year in review** Story Player and a crisp shareable `1080×1920` PNG recap card — **100% client-side and privacy-first**.

> Unofficial community tool — not affiliated with Atlassian.

---

## Highlights

- **Spatial 3D Luminous Aesthetic** — Warm alabaster studio canvas with breathing pastel blooms, frosted porcelain 9:16 story frame, sculpted glossy 3D SVG visuals, and smooth Framer Motion spring physics.
- **8 Interactive Slides** — Cover, Total Resolved (with animated counter & confetti), Issue Mix (interactive glossy 3D donut chart), Peak Month (12 glossy glass capsule bars), Speed & Flow (ring gauge & lightning charm), Streak & Rhythm (glowing glass flame + weekday bars + calendar/workday toggle), Dynamic Persona Shield, and a Bento Recap Card.
- **Shareable PNG Export** — Downloads a clean `1080×1920` recap card via `html-to-image` that strips the button and adds a minimal share footer.
- **Full Story Controls** — Clickable 8-segment progress bar with auto-advance (~6s per slide), Play/Pause, keyboard shortcuts (`←`, `→`, `Space`, `M` to mute), mobile tap zones (30% left / 70% right) & horizontal swipe, and a 4×2 Slide Gallery preview.
- **Procedural Web Audio Soundtrack & SFX** — Zero external audio files. Features the built-in royalty-free **Velvet French Touch** groove (~120 BPM sidechain-pumped pads, mono bass, and crisp drums synthesized live via Web Audio API) plus 6 tactile glass UI micro-SFX, persisted mute preference, reduced-motion mute default, and automatic pause/fade on tab switch.
- **Resilient Jira CSV Parsing** — Handles duplicate CSV headers cleanly, ISO / US / UK slash dates, and classic Jira export timestamps (`23/Dec/26 1:30 PM`).

---

## Privacy Architecture

Zero backend, zero database, zero third-party tracking scripts or external font requests:

- **In-browser only:** All Jira CSV parsing happens strictly inside your browser (`File.text()` + PapaParse).
- **Immediate field stripping:** The parser reads with `header: false` so duplicate headers never collide and extracts **only** these statistical columns by index:
  - `Issue Type`
  - `Status`
  - `Created`
  - `Resolved` / `Resolution Date` (falls back to `Updated` only when Status indicates done and `Resolved` is missing)
  - `Story Points` (optional)
- **Everything else is discarded immediately:** `Summary`, `Description`, `Comments`, `Project name`, `Project key`, `Issue key`, `Assignee`, `Reporter`, and all other columns never even enter React state.
- **Anonymous visit counts only:** The deployed app uses **Vercel Web Analytics** (`@vercel/analytics/react` over same-origin `/_vercel/insights/`) to count anonymous aggregate page visits visible only to the site owner. No ticket text, project keys, names, or CSV contents are ever collected or uploaded.
- **Bundled fonts:** Inter Variable is bundled via `@fontsource-variable/inter` so the app works offline and PNG exports never trigger cross-origin font errors.
- **Production CSP:** `vite.config.ts` injects a strict production-only Content Security Policy (`connect-src 'self'`, `default-src 'self'`, `script-src 'self'`, `img-src 'self' data: blob:`) during `npm run build`, keeping Vite dev HMR unaffected.

---

## How to Export Your Jira CSV

1. In Jira Cloud, open **Filters → View all work items** (or **View all issues**).
2. Switch to **JQL** and run (using `WAS` includes tickets later reassigned to someone else):
   ```jql
   assignee WAS currentUser() AND created >= "2025-01-01"
   ```
3. Click **Export** (top-right in Search) → **Export CSV (all fields)** or **Export CSV (my defaults)**.
4. Drop the `.csv` file into **2026 Jira Wrapped** (or click **Try Demo Data** to preview immediately).

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Deploying

This is a static Vite build (`dist/`) with relative asset paths (`base: './'`).

- **Vercel:** Import the repository — Vercel auto-detects Vite (`npm run build`, output `dist`).
- **GitHub Pages:** Deploy the `dist/` folder via GitHub Actions (`actions/upload-pages-artifact` + `actions/deploy-pages`).

---

## Project Structure

```text
src/
├── components/
│   ├── icons3d/          # Sculpted 3D glass SVG objects & badges
│   ├── slides/           # Slide1Cover … Slide8Recap
│   ├── GalleryView.tsx   # 4×2 interactive thumbnail overview
│   ├── StoryPlayer.tsx   # 9:16 Story player, controls, & PNG exporter
│   └── UploadScreen.tsx  # Drag-and-drop CSV landing screen
├── data/
│   └── demoData.ts       # Deterministic 2026/2025 demo dataset
├── utils/
│   ├── audioEngine.ts    # Procedural Velvet French Touch synth & 6 UI SFX
│   ├── computeStats.ts   # Issue mix, streaks, speed, & persona engine
│   ├── confetti.ts       # Reduced-motion-aware sparkle bursts
│   └── parseJiraCsv.ts   # Privacy-first resilient CSV parser
├── types.ts
├── index.css             # Spatial 3D Luminous theme & animations
└── App.tsx
```
