# Progress

Last updated: 2026-12-14
Current branch: `phase-3-data`, created from `phase-2-astro-core` and stacked on the owner-pushed `phase-1-scaffold`. The owner approved C1 after checking both Phase 0 and Phase 1 Vercel previews as Ready and viewing the SkyScope 360 black canvas. No branch has been merged to `main`; the owner pushes manually.

| Phase | Status | Notes |
|---|---|---|
| 0 — Project setup | Done | C1 approved. |
| 1 — Scaffold and first deployment | Done | Owner confirmed both previews Ready and the Phase 1 page showed the black SkyScope 360 canvas. |
| 2 — Astronomy core | Done | 17 tests pass against independent JPL Horizons and USNO data; CI workflow and local quality gate are in place. No rendering code added. |
| 3 — Data pipeline | Complete locally; C2 review pending | `phase-3-data` contains 8,920 filtered HYG stars, all 88 constellation figures, NASA Milky Way/Moon WebP textures, source checksums and public attribution/licence notices. 22 tests and the full local gate pass. Owner review of HYG CC BY-SA 4.0 share-alike terms is required at C2. GitHub integration currently shows only Phase 0 and Phase 1 remote branches; no Phase 2/3 preview exists until the owner pushes both branches. |
| 4 — Sky renderer | Not started | |
| 5 — Moon, Sun, planets | Not started | |
| 6 — Location and time | Not started | |
| 7 — Constellations and info panels | Not started | |
| 8 — Weather and conditions | Not started | |
| 9 — Full validation | Not started | |
| 10 — Polish, mobile, accessibility | Not started | |
| 11 — Publish | Not started | |

## Exact next action
Pause at C2 for owner review and approval of the HYG CC BY-SA 4.0 share-alike publication terms. After C2 approval, continue Phase 4 on a new branch stacked from `phase-3-data`. Owner pushes stacked branches manually. Never merge to `main` or deploy to production without written approval.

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
- Phase 2 CI and documentation commit: `c149b55` — `ci: add Phase 2 quality workflow and project records`.

## Phase 3 local evidence
- `npm ci` passed with 0 vulnerabilities; `npm run typecheck`, `npm run lint`, `npm run test` (22 passed), `npm run data:build`, `npm run textures:build`, `npm run build`, and `npm run check:budget` passed.
- Data builder checks: 8,920 stars; Sirius -1.44 magnitude; Polaris declination 89.264°; Orion belt stars present and within 3°; 88/88 constellations; no missing line references; binary star table 285,440 / 307,200 bytes; 347 named stars, zero missing.
- Texture outputs: Milky Way 4096×2048, 1,411,882 / 1,572,864 bytes; Moon 2048×1024, 430,022 / 614,400 bytes. Exact SHA-256 hashes, source terms, credits, and orientation are in `DATA_CREDITS.md` and `public/data/ATTRIBUTION.md`.
- Build budget: gzip JavaScript 196,963 / 512,000 bytes; star table 285,440 / 307,200 bytes. Vite reports a 745.05 kB minified chunk warning; its gzip size is 198.61 kB.
- GitHub Actions workflow: `.github/workflows/ci.yml` runs lockfile install, typecheck, lint, tests, production build, and bundle/data budgets. It will run after the owner pushes the branch.
- Phase 3 implementation commit: `2f09261` — `feat: add Phase 3 data and texture pipeline`.
- Phase 3 checkpoint documentation commit: `d62221e` — `docs: record Phase 3 C2 status`.
- GitHub integration confirmed `phase-2-astro-core` and `phase-3-data` are not yet on `origin`; only `phase-0-setup` and `phase-1-scaffold` are present. Vercel's `skyscope360` project is linked to `2528-RR/SkyScope360-` (Vite, Node 24.x); its latest listed deployment is the Phase 1 branch (`READY`, API `target: null`). There is no Phase 3 URL until the owner pushes; confirm the new deployment target is Preview before opening it.
