# Data and software credits

This document records software, catalogue, constellation, map, weather, and texture sources used by the application, with their versions, terms, attribution, and source links. License terms that are unclear or incompatible with public use are blockers.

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
| @types/node | 24.19.5 | MIT | Node 24 declarations for the TypeScript data builder | [npm](https://www.npmjs.com/package/@types/node) |
| Vitest | 5.1.2 | MIT | Unit test runner | [npm](https://www.npmjs.com/package/vitest) |
| ESLint | 10.17.0 | MIT | Lint checks | [npm](https://www.npmjs.com/package/eslint) |
| typescript-eslint | 8.75.0 | MIT | TypeScript lint parser and rules | [npm](https://www.npmjs.com/package/typescript-eslint) |
| sharp | 0.35.6 | Apache-2.0 | Reproducible conversion of NASA EXR/JPEG sources into budgeted WebP textures | [npm](https://www.npmjs.com/package/sharp) |
| Leaflet | 1.9.4 | BSD-2-Clause | Interactive location map | [npm](https://www.npmjs.com/package/leaflet) |
| @types/leaflet | 1.9.23 | MIT | Leaflet declarations for strict TypeScript | [npm](https://www.npmjs.com/package/@types/leaflet) |

The exact versions are pinned in `package.json` and `package-lock.json`.

## Star catalogue

The generated star catalogue in `public/data/stars.bin` and `public/data/stars-meta.json` is a filtered derivative of **HYG Database v4.1**, by David Nash / Astronexus. The pinned source is [`hyg/CURRENT/hygdata_v41.csv`](https://github.com/astronexus/HYG-Database/blob/c7f7f883fe678cc7680169a50ccd7dcc49b060ce/hyg/CURRENT/hygdata_v41.csv) at commit `c7f7f883fe678cc7680169a50ccd7dcc49b060ce`, SHA-256 `d9f69fd86bbf90a4e4d52b4c5c53eacfa6dfc0bfdef85bfd94f095e0bebe4ebd`. HYG v4.1 is licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The generated subset is also supplied under CC BY-SA 4.0. It excludes the Sun, keeps visual magnitude ≤ 6.5, defaults missing B-V to 0.6 (40 stars), and omits HYG's 11 identified unofficial double-star suffix names. The catalogue source documents its proper names as drawn from the IAU list and gives the field units; its `pmra` field is mapped to the project’s RA*cos(dec) field using the Hipparcos convention. See the [HYG field guide](https://github.com/astronexus/HYG-Database/blob/c7f7f883fe678cc7680169a50ccd7dcc49b060ce/hyg/README.md) and [Hipparcos astrometry documentation](https://hipparcos-tools.cosmos.esa.int/pstex/sect2_01.pdf).

The HYG share-alike requirement applies to the redistributed derived star data. The source, modifications, licence link, and data files are identified in `public/data/ATTRIBUTION.md`. The product owner approved this CC BY-SA 4.0 redistribution at checkpoint C2.

## Constellations

Constellation names and figure coordinates come from Olaf Frohn's [d3-celestial](https://github.com/ofrohn/d3-celestial) at commit `7e720a3de062059d4c5400a379146a601d9010e0`, source files `data/constellations.json` and `data/constellations.lines.json`, licensed [BSD-3-Clause](https://github.com/ofrohn/d3-celestial/blob/7e720a3de062059d4c5400a379146a601d9010e0/LICENSE). The generated line segments are mapped to HYG internal star IDs by matching J2000 coordinates within 0.02°. The resulting set covers 88 IAU abbreviations; the IAU does not prescribe one official stick-figure pattern. The historical notes use the [IAU constellation history](https://www.iau.org/IAU/Astronomy-FAQs/Constellations.aspx).

## NASA texture sources

- Milky Way: `public/textures/milkyway-4k.webp` (4096×2048, 1,411,882 bytes, SHA-256 `4051829ee8c1f4757b4431fbb680c397d8527a37be0cb800965957f242e96143`). Converted from NASA/Goddard Space Flight Center Scientific Visualization Studio, [Deep Star Maps 2020](https://svs.gsfc.nasa.gov/4851/), `milkyway_2020_4k.exr` (4096×2048; SHA-256 `2eb802d6e68d170b410f766c7fec07f7518619f6b6708fdc81e9302d93e74fdb`). The source is a J2000 celestial plate carrée map, centered at RA 0h, Dec 0° with RA increasing leftward. Credit NASA/Goddard SVS and Gaia DR2: ESA/Gaia/DPAC.
- Moon: `public/textures/moon-color-2k.webp` (2048×1024, 430,022 bytes, SHA-256 `7d44ad517bad70fe1cc1c0e2aab7d1baad4ad1b086edc19e6c7ee1a62ee5fbbd`). Converted from NASA Scientific Visualization Studio, [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/), `lroc_color_2k.jpg` (2048×1024; SHA-256 `f7130a1822681fa7512d7dcfd40db8c10b9ba4f06777910348698260ed7a2170`). The source places 0° longitude in the center column and is not flipped. Credit NASA SVS (visualizer Ernie Wright; scientist Noah Petro) and the LROC WAC natural-color mosaic collected by Arizona State University.

NASA SVS says its content is public domain unless otherwise noted ([SVS FAQ](https://science.nasa.gov/svs/svs-faq/)). Texture conversions use the pinned `sharp` 0.35.6 encoder after decoding the EXR through Three.js; the linear EXR RGB channels are converted to sRGB. Exact asset checksums and all required data notices are in `public/data/ATTRIBUTION.md`.

## Independent test references

`tests/astro/reference.json` stores the retrieval date, source, method, and endpoint for all independent validation values. It includes topocentric position samples from [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) and the [USNO Astronomical Applications API](https://aa.usno.navy.mil/data/api), plus catalogue astrometry sourced from [SIMBAD](https://simbad.cds.unistra.fr/). These are test references, not application-distributed datasets.

## Location map

The interactive map uses [Leaflet 1.9.4](https://leafletjs.com/) (BSD-2-Clause) and the OpenStreetMap standard raster tile server at `https://tile.openstreetmap.org/{z}/{x}/{y}.png`. Map data is available under the [Open Database License (ODbL)](https://www.openstreetmap.org/copyright); attribution is visible in the map. The application follows the [OpenStreetMap tile usage policy](https://operations.osmfoundation.org/policies/tiles/): it requests only map tiles in the user's visible viewport, offers no offline downloads or background prefetching, and lets the browser honor tile caching headers. The service is best-effort without an SLA. The user approved disclosing that map requests reveal the viewed area and network address to OpenStreetMap.

## Weather forecast

The application requests hourly forecast values from the [Open-Meteo Forecast API](https://open-meteo.com/en/docs), including total and low/mid/high cloud cover, visibility, humidity, and temperature. Coordinates are rounded to 0.1° and sent to `api.open-meteo.com`; forecasts are cached in memory for 30 minutes. Open-Meteo's returned weather data is licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The app credits Open-Meteo in the conditions panel and About page. The project owner confirmed this is non-commercial and authorized use of Open-Meteo's free non-commercial access; see its [terms](https://open-meteo.com/en/terms) and [pricing](https://open-meteo.com/en/pricing). Forecast suitability is an estimate for the location and has no directional cloud data.
