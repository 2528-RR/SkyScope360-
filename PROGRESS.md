# Progress

Last updated: 2026-12-14
Current branch: `phase-11-publish`, stacked on `phase-10-polish`, `phase-9-validation`, and earlier feature branches. The owner manually pushes feature branches. No branch has been merged to `main`; no production deployment is authorized.

| Phase | Status | Notes |
|---|---|---|
| 0 — Project setup | Done | C1 approved. |
| 1 — Scaffold and first deployment | Done | Owner confirmed Phase 0/1 previews Ready and the SkyScope 360 page loaded. |
| 2 — Astronomy core | Done | JPL/USNO reference data and local CI workflow; 17 core tests. |
| 3 — Data pipeline | Done | 8,920 HYG stars, 88 constellations and NASA textures. Owner accepted CC BY-SA 4.0 redistribution at C2. |
| 4 — Sky renderer | Done locally | Star field, sky dome, horizon, compass, altitude grid, Milky Way, controls and About/licence panel. 31 tests at completion. Visual checks await Stellarium screenshots. |
| 5 — Moon, Sun and planets | Done locally | Astronomy Engine positions, Moon size and directional phase lighting, planet and Sun scene objects. 33 tests at completion. Visual reference screenshots are missing. |
| 6 — Location and time | Done locally | Five presets, GPS, map, manual coordinates, IANA timezone lookup, UTC-backed date/time controls and DST-aware day stepping. Owner approved privacy disclosure. 36 tests at completion. |
| 7 — Constellations and info panels | Done locally | Point/line picking selects stars and constellations. Body picking selects Sun, Moon and planets; details show object data and lunar/Solar rise/set. 38 tests at completion. |
| 8 — Weather and conditions | Done locally | Open-Meteo free non-commercial endpoint integration, CC BY 4.0 attribution, cloud layers, visibility/humidity/temperature, Moon/twilight-adjusted estimate and best local-night window. Local gates passed at phase completion: 46 tests and 290,137 gzip JS bytes. Live endpoint later verified with HTTP 200. |
| 9 — Full validation | Done locally | Five-city computed sky table and 21:00 south-facing screenshots, Playwright built-site smoke test and CI browser gate. 50 Vitest tests pass. Live Open-Meteo request returned HTTP 200. First star status varied 1,559–3,468 ms on local preview; 4G/device timing remains unverified. Stellarium comparisons await owner screenshots. C5 stop. |
| 10 — Polish, mobile, accessibility | Done locally | 44px touch targets fixed; Playwright checks portrait/landscape overflow, reduced-motion context, named controls, touch Conditions and About panels. Real-phone and Lighthouse checks remain pending owner review. |
| 11 — Publish | Preview ready; C6 review pending | Vercel headers/CSP, cache policy, page metadata, favicon, social-card generator and release checklist prepared. Branches 4–11 are pushed; the Git-linked Phase 11 deployment for `f5c763c` is READY and serves HTTP 200 with title `SkyScope 360`. It is the branch Preview (Vercel API `target: null`; branch alias `skyscope360-git-phas-...`). Production remains untouched. Real-phone, Lighthouse and visual-reference checks remain pending. |

## Exact next action

Phase 11 is published on `phase-11-publish`; its Git-linked branch Preview is READY. Stop at C6 before any merge to `main`, production deployment, production alias, or release tag. Obtain written owner approval only after the pending phone, Lighthouse and visual reference checks are complete.

## C1 and C2

- C1 was approved after the owner manually pushed and verified the Phase 0/1 previews.
- C2 was approved; HYG-derived data files are published under CC BY-SA 4.0 with attribution in `public/data/ATTRIBUTION.md`.

## Local gate evidence

- Phase 2 five-city JPL/Horizons/USNO comparisons were within 0.1° tolerance; 17 astronomy core tests pass.
- Phase 3 generation confirms 8,920 stars, Sirius -1.44 magnitude, Polaris declination 89.264°, Orion belt star rows, all 88 constellation figures, no missing line references, and size budgets for star table and textures.
- Phase 4 coordinate orientation test was committed first (`502d0a6`), then renderer commit `d60be78`.
- Phase 5 commit `e698384` adds ephemeris-driven Sun/Moon/planet scene objects and phase lighting.
- Phase 6 commits `3244d00` and `c4386b1` add location controls, IANA time zones, DST-aware day stepping, Leaflet/OpenStreetMap map picker, privacy statement and credits.
- Phase 7 is committed on `phase-7-identification` (`a5e92e4`). Five quality gates passed: typecheck, lint, unit tests (38), build, and bundle/data budget. JavaScript gzip 286,855 / 512,000 bytes; star table 285,440 / 307,200 bytes.
- Phase 8 five local quality gates passed: typecheck, lint, unit tests (46 at phase completion), build, and bundle/data budget. JavaScript gzip 290,137 / 512,000 bytes; star table 285,440 / 307,200 bytes. A subsequent live API request passed after network access was enabled for Phase 9.
- Phase 9 adds the Playwright production-preview smoke test and captures for all five city skies. Vitest: 50 tests pass. Playwright: both tests pass (non-blank rendered canvas, Moon info panel, no console errors, five city PNGs). The live Open-Meteo Hyderabad request returned HTTP 200 with the expected seven hourly fields and 96 samples. JavaScript gzip is 291,038 / 512,000 bytes; the initial JS chunk is 249,830 gzip bytes. First star-field timings varied 1,559–3,468 ms on an unthrottled local build; 4G is not measured. The Stellarium comparison screenshots are missing; no accuracy claim is made.
- The owner pushed branches `phase-4-sky-renderer` through `phase-11-publish`. GitHub lists all eight. The Phase 11 Git-linked deployment is READY for commit `f5c763cd325200c186d29b30aab7bfc5a7255512`; its branch alias, Git source and non-production branch identify it as the Preview. HTTPS fetch returned 200 and the expected page title. Vercel's API reports `target: null`, which is the standard target value for a Git branch Preview.
- The CI workflow exists on `phase-11-publish` and has `push` and `pull_request` triggers, but GitHub reports no push run for commit `a5889d2`. The repository default branch is `phase-0-setup`, where the workflow file is absent; GitHub's Actions page shows no workflows. GitHub's documentation says push events can run workflows from the pushed ref even when not merged to default, so the missing run's cause remains unknown. Do not change the default branch or merge to it during C6.
- Google PageSpeed could not audit the Preview: Vercel SSO redirects the crawler to its login page, and running against the original Preview URL returns no data. Do not count login-page CrUX metrics as app results. The Lighthouse score remains unverified.
- `docs/reference-screenshots` is absent. Visual sky accuracy is not claimed.
