# Data and software credits

No star catalogue, constellation figures, map tiles, weather data, or textures are included yet. Those entries will be added with their exact versions, terms, attribution, and source links before use. License terms that are unclear or incompatible with public use are blockers.

## Software libraries

| Package | Version | Licence | Purpose | Source |
|---|---:|---|---|---|
| React | 19.3.1 | MIT | Browser UI | [npm](https://www.npmjs.com/package/react) |
| React DOM | 19.3.1 | MIT | Render React UI in the browser | [npm](https://www.npmjs.com/package/react-dom) |
| Three.js | 0.187.0 | MIT | WebGL sky-scene rendering | [npm](https://www.npmjs.com/package/three) |
| astronomy-engine | 2.1.19 | MIT | Sun, Moon, planet and star-frame astronomy calculations | [npm](https://www.npmjs.com/package/astronomy-engine) |
| Vite | 8.4.2 | MIT | Development server and static build | [npm](https://www.npmjs.com/package/vite) |
| @vitejs/plugin-react | 6.3.1 | MIT | React transform and refresh support in Vite | [npm](https://www.npmjs.com/package/@vitejs/plugin-react) |
| TypeScript | 6.0.3 | Apache-2.0 | Strict static type checking | [npm](https://www.npmjs.com/package/typescript) |
| @types/react | 19.3.3 | MIT | React TypeScript declarations | [npm](https://www.npmjs.com/package/@types/react) |
| @types/react-dom | 19.3.0 | MIT | React DOM TypeScript declarations | [npm](https://www.npmjs.com/package/@types/react-dom) |
| @types/three | 0.187.0 | MIT | Three.js TypeScript declarations | [npm](https://www.npmjs.com/package/@types/three) |
| Vitest | 5.1.2 | MIT | Unit test runner | [npm](https://www.npmjs.com/package/vitest) |
| ESLint | 10.17.0 | MIT | Lint checks | [npm](https://www.npmjs.com/package/eslint) |
| typescript-eslint | 8.75.0 | MIT | TypeScript lint parser and rules | [npm](https://www.npmjs.com/package/typescript-eslint) |

The exact versions are pinned in `package.json` and `package-lock.json`.

## Independent test references

`tests/astro/reference.json` stores the retrieval date, source, method, and endpoint for all independent validation values. It includes topocentric position samples from [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) and the [USNO Astronomical Applications API](https://aa.usno.navy.mil/data/api), plus catalogue astrometry sourced from [SIMBAD](https://simbad.cds.unistra.fr/). These are test references, not application-distributed datasets.

## Application datasets and textures

No star catalogue, constellation line set, or image texture has been selected for application distribution yet. Phase 3 must document each exact source version, terms, attribution, and texture orientation before distributing its generated files. HYG share-alike obligations need owner review at C2.
