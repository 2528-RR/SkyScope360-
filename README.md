# SkyScope 360

SkyScope 360 is a browser-based simulation of the sky for a chosen place and time. Its detailed scope, coordinate conventions, data rules, validation requirements, and deployment process are in [SPEC.md](SPEC.md), [MASTER_PROMPT.md](MASTER_PROMPT.md), and [AUTONOMOUS_RUN.md](AUTONOMOUS_RUN.md).

## Current phase
Phases 0–10 are implemented locally on stacked branches. The app renders the star field, Sun, Moon, planets, Milky Way, compass, object details and weather estimates; it supports five test-city presets, GPS, a map picker, manual coordinates, and local-time controls. The current sky has not been visually validated against the missing Stellarium reference screenshots. Real-phone and Lighthouse verification still require a pushed Preview deployment.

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
npm run test:e2e
npm run data:build
npm run textures:build
npm run social-card:build
npm run build
npm run check:budget
npm audit --omit=dev
```

`data:build` and `textures:build` regenerate the committed public assets from checksum-pinned source files cached under the ignored `work/source/` directory. The build writes static files to `dist/`. `check:budget` enforces the 500 KiB gzipped JavaScript limit and the 300 KiB star-table limit.

Location selection uses Leaflet and OpenStreetMap raster tiles. The map shows required attribution. Tile requests disclose the viewed map area and network address to OpenStreetMap; see the privacy statement in About and the usage policy linked in [DATA_CREDITS.md](DATA_CREDITS.md).

## Deployment

The `skyscope360` Vercel project is connected to this GitHub repository. Feature branches create Preview deployments; production deployment remains gated by checkpoint C6. The Vercel build is configured to run `npm ci`, `npm run build`, and publish `dist` with Node 24.x. `vercel.json` defines the content security policy, security headers, and data/texture cache policy. Do not merge to `main` or deploy directly through the Vercel API without written approval.

Before C6 approval, complete the phone, Lighthouse, live-header, GitHub Actions, and Stellarium comparison checks in [the release checklist](docs/RELEASE_CHECKLIST.md). No production deployment or `v1.0.0` tag has been made.

## Data and licences

Current software package licences and versions are listed in [DATA_CREDITS.md](DATA_CREDITS.md). Data and asset attribution, transformation notes and required notices are in [public/data/ATTRIBUTION.md](public/data/ATTRIBUTION.md). Independent astronomy validation snapshots and their source endpoints are recorded in `tests/astro/reference.json`.
