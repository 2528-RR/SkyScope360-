# SkyScope 360

SkyScope 360 is a browser-based, data-driven simulation of the night sky for a chosen place and time. Product scope, astronomy conventions, development phases, validation requirements, and deployment rules are documented in [SPEC.md](SPEC.md), [MASTER_PROMPT.md](MASTER_PROMPT.md), and [AUTONOMOUS_RUN.md](AUTONOMOUS_RUN.md).

## Current status
C1 build prerequisite only: a minimal Vite build and titled placeholder page exist so the Vercel Git integration can be checked. The Phase 1 React and Three.js application has not started. See [PROGRESS.md](PROGRESS.md) for the current checkpoint status.

## Local build

```powershell
npm ci
npm run build
```

Vite writes static output to `dist/`. The commands above verify only that the build pipeline works; they do not mean the astronomy app is implemented.
