# SkyScope 360

SkyScope 360 is a browser-based simulation of the sky for a chosen place and time. Its detailed scope, coordinate conventions, data rules, validation requirements, and deployment process are in [SPEC.md](SPEC.md), [MASTER_PROMPT.md](MASTER_PROMPT.md), and [AUTONOMOUS_RUN.md](AUTONOMOUS_RUN.md).

## Current phase
Phases 0–6 are implemented locally on stacked branches. The app renders a star field with the Sun, Moon, planets, Milky Way and compass; it supports five test-city presets, GPS, a map picker, manual coordinates, and local-time controls. Phases 7–9 remain before checkpoint C5. The current sky has not been visually validated against the missing reference screenshots.

## Local development

Requires Node.js 24 or a compatible Node 24 release and npm.

```powershell
npm ci
npm run dev
```

## Verification commands

```powershell
npm run typecheck
npm run lint
npm run test
npm run data:build
npm run textures:build
npm run build
npm run check:budget
npm audit --omit=dev
```

`data:build` and `textures:build` regenerate the committed public assets from checksum-pinned source files cached under the ignored `work/source/` directory. The build writes static files to `dist/`. `check:budget` enforces the 500 KiB gzipped JavaScript limit and the 300 KiB star-table limit.

Location selection uses Leaflet and OpenStreetMap raster tiles. The map shows required attribution. Tile requests disclose the viewed map area and network address to OpenStreetMap; see the privacy statement in About and the usage policy linked in [DATA_CREDITS.md](DATA_CREDITS.md).

## Deployment

The `skyscope360` Vercel project is linked to this GitHub repository. Feature branches create preview deployments; production deployment remains gated by checkpoint C6. The Vercel build is configured to run `npm ci`, `npm run build`, and publish `dist` with Node 24.x. Do not merge to `main` or deploy directly through the Vercel API without written approval.

## Data and licences

Current software package licences and versions are listed in [DATA_CREDITS.md](DATA_CREDITS.md). Data and asset attribution, transformation notes and required notices are in [public/data/ATTRIBUTION.md](public/data/ATTRIBUTION.md). Independent astronomy validation snapshots and their source endpoints are recorded in `tests/astro/reference.json`.
