# Progress

Last updated: 2026-12-14
Current branch: `phase-6-location-time`, stacked on `phase-5-moon`, `phase-4-sky-renderer`, and `phase-3-data`. The owner manually pushes feature branches. No branch has been merged to `main`; no production deployment is authorized.

| Phase | Status | Notes |
|---|---|---|
| 0 — Project setup | Done | C1 approved. |
| 1 — Scaffold and first deployment | Done | Owner confirmed Phase 0/1 previews Ready and the SkyScope 360 page loaded. |
| 2 — Astronomy core | Done | JPL/USNO reference data and local CI workflow; 17 core tests. |
| 3 — Data pipeline | Done | 8,920 HYG stars, 88 constellations and NASA textures. Owner accepted CC BY-SA 4.0 redistribution at C2. |
| 4 — Sky renderer | Done locally | Star field, sky dome, horizon, compass, altitude grid, Milky Way, controls and About/licence panel. 31 tests at completion. Visual checks await Stellarium screenshots. |
| 5 — Moon, Sun and planets | Done locally | Astronomy Engine positions, Moon size and directional phase lighting, planet and Sun scene objects. 33 tests at completion. Visual reference screenshots are missing. |
| 6 — Location and time | Done locally | Five presets, GPS, map, manual coordinates, IANA timezone lookup, UTC-backed date/time controls and DST-aware day stepping. OpenStreetMap tile usage is disclosed and attributed. 36 tests; 285 KB JavaScript gzip. |
| 7 — Constellations and info panels | Not started | |
| 8 — Weather and conditions | Not started | |
| 9 — Full validation | Not started | Stop at C5 after completion. |
| 10 — Polish, mobile, accessibility | Not started | C5 is the agreed stop, so do not begin Phase 10 before approval. |
| 11 — Publish | Not started | Production release requires C6 written approval. |

## Exact next action

Continue on stacked branches `phase-7-identification`, `phase-8-weather`, and `phase-9-validation`. After Phase 9, stop at C5. Do not merge to `main` or deploy to production.

## C1 and C2

- C1 was approved after the owner manually pushed and verified the Phase 0/1 previews.
- C2 was approved; the HYG-derived generated data files are published under CC BY-SA 4.0 with attribution in `public/data/ATTRIBUTION.md`.

## Phase 2 and 3 evidence

- Phase 2 commit `4a280cc` implements the astronomy core; CI/documentation commit `c149b55`.
- Five-city JPL/Horizons/USNO comparisons were within 0.1° tolerance. Phase 2 reference test suite had 17 tests.
- Phase 3 commit `2f09261` implements catalogue, constellation and texture pipeline; documentation commits `d62221e` and `8daae6a`.
- Data generation: 8,920 stars; Sirius -1.44 magnitude; Polaris declination 89.264°; Orion belt present; 88/88 constellations; no missing references. Star table 285,440 bytes. Textures each meet their listed size budgets.

## Phase 4, 5, 6 evidence

- Phase 4 first committed the Three.js orientation test (`502d0a6`), then implementation commit `d60be78`.
- Phase 5 commit `e698384` adds Sun, Moon, and five planet scene objects with Moon illumination and apparent angular size.
- Phase 6 local changes are not yet committed. The owner approved the map/privacy provider action and additional map dependencies. A MapLibre vector renderer initially broke the 500 KiB gzip budget (~731 KiB), so the implementation uses Leaflet raster tiles from OpenStreetMap instead. The About panel identifies this external disclosure and map data source.
- Current Phase 6 quality gate: `npm run typecheck`, `npm run lint`, `npm run test` (36 tests), `npm run build`, and `npm run check:budget` pass. Total JavaScript gzip: 282,916 / 512,000 bytes; star table: 285,440 / 307,200 bytes.
- The reference screenshots folder `docs/reference-screenshots` is absent. No visual astronomy accuracy claim is made.