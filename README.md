# SkyScope 360

SkyScope 360 is a browser-based simulation of the sky for a chosen place and time. Its detailed scope, coordinate conventions, data rules, validation requirements, and deployment process are in [SPEC.md](SPEC.md), [MASTER_PROMPT.md](MASTER_PROMPT.md), and [AUTONOMOUS_RUN.md](AUTONOMOUS_RUN.md).

## Current phase
Phase 1 scaffold: React and strict TypeScript run on Vite. The screen is a black Three.js canvas with the app name and a clear message if WebGL is unavailable. Astronomy positions, catalogue data, location controls, and weather are not implemented yet.

## Local development

Requires Node.js 24 or a compatible Node 24 release and npm.

```powershell
npm ci
npm run dev
```

## Verification commands

```powershell
npm run typecheck
npm run build
npm run check:budget
npm audit --omit=dev
```

The build writes static files to `dist/`. `check:budget` enforces the 500 KiB gzipped JavaScript limit and the 300 KiB star-table limit once Phase 3 creates that file.

## Deployment

The `skyscope360` Vercel project is linked to this GitHub repository. Feature branches create preview deployments; production deployment remains gated by checkpoint C6. The Vercel build is configured to run `npm ci`, `npm run build`, and publish `dist` with Node 24.x. Do not deploy directly through the Vercel API.

## Data and licences

Current software package licences and versions are listed in [DATA_CREDITS.md](DATA_CREDITS.md). No astronomy data or textures have been added yet.
