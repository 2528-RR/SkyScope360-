# SkyScope 360 — Product Specification

## Mission
Build a public, mobile-friendly website that simulates the sky for a selected location and time using astronomy-engine and a documented star catalogue. Visitors can set a location with GPS, a map tap, or manual coordinates; select and simulate time; explore a 360-degree sky; identify stars, constellations, the Moon, and naked-eye planets; and view forecast-based observing conditions.

## Product priorities
1. Astronomical correctness of positions, phases, and times.
2. A visually realistic 360-degree sky view.
3. Honest presentation of forecasts, estimates, and limitations.
4. Performance and usability on mid-range phones.
5. Simple, maintainable implementation and deployment.

## Version 1 capabilities
- Location selection without accounts or saved observations.
- UTC-based time handling with the selected location's IANA time zone at display edges.
- A Three.js sky renderer with accurate orientation, stars, horizon, compass, twilight, and Milky Way.
- Selectable star, constellation, Moon, and naked-eye planet information.
- Browser-side Open-Meteo forecast data and clearly labelled observation suitability estimates.
- Graceful operation when optional weather, GPS, textures, or WebGL are unavailable.

## Fixed stack and engineering rules
Use Vite, React, strict TypeScript, Three.js, astronomy-engine, Leaflet, Open-Meteo, Vitest, Playwright, npm, and Cloudflare Pages or Vercel as specified in [MASTER_PROMPT.md](MASTER_PROMPT.md). No backend, accounts, tracking, or out-of-scope feature from that document is permitted without written approval. Astronomy calculations remain pure and separate from UI and rendering. Coordinate, time, privacy, attribution, testing, and reporting requirements are defined in the master prompt.

## Acceptance
The detailed accuracy tolerances, phase sequence, verification conditions, and definition of done are maintained in [MASTER_PROMPT.md](MASTER_PROMPT.md). Autonomous execution checkpoints and operating rules are in [AUTONOMOUS_RUN.md](AUTONOMOUS_RUN.md).