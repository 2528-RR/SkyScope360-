# Progress

Last updated: 2026-12-14
Current branch: `phase-8-weather`, stacked on `phase-7-identification` through `phase-3-data`. The owner manually pushes feature branches. No branch has been merged to `main`; no production deployment is authorized.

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
| 8 — Weather and conditions | Done locally | Open-Meteo free non-commercial endpoint integration, CC BY 4.0 attribution, cloud layers, visibility/humidity/temperature, Moon/twilight-adjusted estimate and best local-night window. Local gates pass: 46 tests, 290,137 gzip JS bytes. Live endpoint check blocked by workspace DNS (`ENOTFOUND`). |
| 9 — Full validation | In progress | Five-city evening table, comparison render artifacts, Playwright smoke coverage and final local gate. Stop at C5 after completion. |
| 10 — Polish, mobile, accessibility | Not started | C5 is the agreed stop, so do not begin Phase 10 before approval. |
| 11 — Publish | Not started | Production release requires C6 written approval. |

## Exact next action

Complete Phase 9 on stacked branch `phase-9-validation`, then stop at C5. Do not merge to `main` or deploy to production.

## C1 and C2

- C1 was approved after the owner manually pushed and verified the Phase 0/1 previews.
- C2 was approved; HYG-derived data files are published under CC BY-SA 4.0 with attribution in `public/data/ATTRIBUTION.md`.

## Local gate evidence

- Phase 2 five-city JPL/Horizons/USNO comparisons were within 0.1° tolerance; 17 astronomy core tests pass.
- Phase 3 generation confirms 8,920 stars, Sirius -1.44 magnitude, Polaris declination 89.264°, Orion belt star rows, all 88 constellation figures, no missing line references, and size budgets for star table and textures.
- Phase 4 coordinate orientation test was committed first (`502d0a6`), then renderer commit `d60be78`.
- Phase 5 commit `e698384` adds ephemeris-driven Sun/Moon/planet scene objects and phase lighting.
- Phase 6 commits `3244d00` and `c4386b1` add location controls, IANA time zones, DST-aware day stepping, Leaflet/OpenStreetMap map picker, privacy statement and credits.
- Phase 7 is implemented on `phase-7-identification`; not yet committed. Five quality gates pass: typecheck, lint, unit tests (38), build, and bundle/data budget. JavaScript gzip 286,855 / 512,000 bytes; star table 285,440 / 307,200 bytes.
- Phase 8 five local quality gates pass: typecheck, lint, unit tests (46), build, and bundle/data budget. JavaScript gzip 290,137 / 512,000 bytes; star table 285,440 / 307,200 bytes. The live Open-Meteo endpoint could not be reached because DNS/network access is unavailable in the workspace.
- `docs/reference-screenshots` is absent. Visual sky accuracy is not claimed.
