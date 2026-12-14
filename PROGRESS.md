# Progress

Last updated: 2026-12-14
Current branch: `phase-2-astro-core`, stacked on `phase-1-scaffold`. The owner approved C1 after checking both Phase 0 and Phase 1 Vercel previews as Ready and viewing the SkyScope 360 black canvas.

| Phase | Status | Notes |
|---|---|---|
| 0 — Project setup | Done | C1 approved. |
| 1 — Scaffold and first deployment | Done | Owner confirmed both previews Ready and the Phase 1 page showed the black SkyScope 360 canvas. |
| 2 — Astronomy core | Done | 17 tests pass against independent JPL Horizons and USNO data; local quality gate passes. No rendering code added. |
| 3 — Data pipeline | In progress | Next branch will be `phase-3-data`, based on `phase-2-astro-core`; source and licence audit underway. |
| 4 — Sky renderer | Not started | |
| 5 — Moon, Sun, planets | Not started | |
| 6 — Location and time | Not started | |
| 7 — Constellations and info panels | Not started | |
| 8 — Weather and conditions | Not started | |
| 9 — Full validation | Not started | |
| 10 — Polish, mobile, accessibility | Not started | |
| 11 — Publish | Not started | |

## Exact next action
Continue Phase 3 data pipeline on `phase-3-data`; pause at C2 to present the data and texture licence summary. Owner pushes stacked branches manually. Never merge to `main` or deploy to production without written approval.

## C1
- The product owner approved C1 after manually pushing `phase-0-setup` and confirming both `phase-0-setup` and `phase-1-scaffold` previews were Ready.
- The product owner confirmed the Phase 1 preview displayed the black screen with SkyScope 360.

## Phase 1 local evidence
- Implemented the Vite + React + strict TypeScript scaffold, a black full-screen Three.js canvas, the app title, and a WebGL unavailable message.
- Installed fixed-stack astronomy-engine and Three.js packages, plus type packages needed for strict TypeScript.
- Phase 2 full local gate: `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`, and `npm run check:budget` all passed. `npm ci` reported 0 vulnerabilities.
- Phase 2 astronomy tests: 17 passed. Reference position maximum errors: Hyderabad 0.0078°, Sydney 0.0061°, Reykjavik 0.0071°, Quito 0.0087°, New York 0.0065° (each below 0.1° tolerance).
- Production build JavaScript gzip budget: 196,963 / 512,000 bytes. Vite reports a 745.05 kB raw minified chunk; gzip remains 198.61 kB.
- Phase 2 core commit: `4a280cc` — `feat: implement Phase 2 astronomy core and reference tests`.
- Phase 2 CI and documentation commit: pending commit.
