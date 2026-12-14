# Data and texture attribution

## Star catalogue and constellation output

`stars.bin`, `stars-meta.json`, and `constellations.json` incorporate adapted star catalogue data from **HYG Database v4.1**, by David Nash / Astronexus, retrieved 2026-12-14 from commit `c7f7f883fe678cc7680169a50ccd7dcc49b060ce` ([source](https://github.com/astronexus/HYG-Database/tree/c7f7f883fe678cc7680169a50ccd7dcc49b060ce), [CC BY-SA 4.0 licence](https://creativecommons.org/licenses/by-sa/4.0/)). The generated star catalogue is provided under CC BY-SA 4.0.

Changes: removed the Sun; retained stars with visual magnitude ≤ 6.5; defaulted 40 missing B-V colour indices to 0.6; excluded 11 HYG-identified unofficial double-star suffix names; encoded 8,920 stars into a compact binary table and a separate metadata JSON; matched constellation line coordinates to HYG star IDs within 0.02°.

The 88 constellation names and line figures are derived from Olaf Frohn's [d3-celestial](https://github.com/ofrohn/d3-celestial/tree/7e720a3de062059d4c5400a379146a601d9010e0), commit `7e720a3de062059d4c5400a379146a601d9010e0`, under BSD-3-Clause. The required notice and disclaimer are reproduced in [`D3-CELESTIAL-LICENSE.txt`](./D3-CELESTIAL-LICENSE.txt). The IAU recognises 88 constellations but does not prescribe one stick-figure pattern; our line figures follow the cited source.

## Textures

- `../textures/milkyway-4k.webp`: NASA/Goddard Space Flight Center Scientific Visualization Studio, [Deep Star Maps 2020](https://svs.gsfc.nasa.gov/4851/). Source file `milkyway_2020_4k.exr`, 4096×2048, SHA-256 `2eb802d6e68d170b410f766c7fec07f7518619f6b6708fdc81e9302d93e74fdb`; output SHA-256 `4051829ee8c1f4757b4431fbb680c397d8527a37be0cb800965957f242e96143`. Credit NASA/Goddard SVS and Gaia DR2: ESA/Gaia/DPAC. NASA SVS says its content is public domain unless otherwise noted ([SVS FAQ](https://science.nasa.gov/svs/svs-faq/)).
- `../textures/moon-color-2k.webp`: NASA Scientific Visualization Studio, [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/). Source file `lroc_color_2k.jpg`, 2048×1024, SHA-256 `f7130a1822681fa7512d7dcfd40db8c10b9ba4f06777910348698260ed7a2170`; output SHA-256 `7d44ad517bad70fe1cc1c0e2aab7d1baad4ad1b086edc19e6c7ee1a62ee5fbbd`. Credit NASA SVS (visualizer Ernie Wright; scientist Noah Petro) and the LROC WAC natural-colour mosaic collected by Arizona State University. NASA SVS says its content is public domain unless otherwise noted ([SVS FAQ](https://science.nasa.gov/svs/svs-faq/)).

The Milky Way source is a J2000 celestial plate carrée map centred at RA 0h, Dec 0°, with RA increasing to the left. Its linear RGB channels were converted to sRGB before WebP encoding. The Moon source places its prime meridian (0° longitude) in the centre column; it was not flipped or rotated. Sources were retrieved 2026-12-14 and verified against the pinned SHA-256 hashes by `scripts/build-textures.ts`.
