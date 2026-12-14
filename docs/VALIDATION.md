# Phase 9 validation report

Validation date: 2026-12-14. All city render captures use 21:00 local time on 14 December 2026, facing south. The UTC instants are produced by the project's IANA time-zone conversion helpers.

## Automated checks

- TypeScript, ESLint, Vitest, Vite production build and bundle/data budget checks pass locally.
- The full Vitest suite has 50 tests (including five-city astronomy references, all Section 13.2 test groups, weather parser/error/out-of-range cases, and eight weather suitability cases).
- Playwright opens the production build, checks the page title, verifies non-blank canvas pixels, selects the Moon and checks its details panel, and checks for browser console/page errors. It also captures the five city sky canvases below.
- The Open-Meteo forecast endpoint was fetched live for Hyderabad: HTTP 200, 96 hourly rows, automatic timezone `Asia/Kolkata`, and all seven requested weather fields were present.
- Total JavaScript bundle: 291,038 bytes gzip / 512,000-byte budget. The initial JavaScript chunk is 249,830 bytes gzip; Leaflet loads when the map opens. Star table: 285,440 / 307,200 bytes.
- The first-sky target is under 3 seconds on 4G. Playwright first-star timings varied from 1,559 to 3,468 ms across unthrottled local production-preview runs. An emulated 4G profile and a mid-range phone/desktop have not been tested, so the 4G target remains unverified.
- Phase 10 mobile Playwright checks at 360×780 and 780×360 report no horizontal overflow, verify visible buttons meet 44px targets, and tap the Conditions and About controls with touch input. These are browser emulation checks, not a real-phone verification.

## Five-city render results

The stars and positions in this table are calculated from the local HYG-derived catalogue and Astronomy Engine. “Visible constellation figures” means at least half of that figure's catalogued line segments have both endpoint stars above the geometric horizon. The ten stars are the brightest catalogue stars above the geometric horizon. Orientation gives the projected direction while facing south; some anchors project outside the rendered field of view. These are model outputs, not an independent Stellarium comparison.

| City, UTC at 21:00 local | Visible constellation figures (≥50% of line segments above horizon) | Ten brightest stars above horizon | Orion / Southern Cross orientation | Moon phase and illumination | Planets above horizon | Stellarium comparison |
|---|---|---|---|---|---|---|
| Hyderabad, 2026-12-14 15:30Z | Andromeda, Aquarius, Aries, Auriga, Caelum, Camelopardalis, Cassiopeia, Cepheus, Cetus, Canis Major, Canis Minor, Columba, Cygnus, Delphinus, Dorado, Equuleus, Eridanus, Fornax, Gemini, Grus, Horologium, Hydrus, Lacerta, Lepus, Lynx, Monoceros, Orion, Pegasus, Perseus, Phoenix, Pictor, Piscis Austrinus, Pisces, Reticulum, Sculptor, Taurus, Triangulum, Tucana, Ursa Minor, Vulpecula | Sirius, Canopus, Capella, Rigel, Procyon, Achernar, Betelgeuse, Aldebaran, HR 118360, Pollux | Orion is above horizon; Betelgeuse→Rigel projects screen-right and lower. Southern Cross not fully above horizon. | Waxing crescent, 25.7% | Saturn | Not assessed; reference screenshot absent. |
| Sydney, 2026-12-14 10:00Z | Andromeda, Apus, Aquarius, Ara, Aries, Caelum, Capricornus, Carina, Cetus, Chamaeleon, Circinus, Canis Major, Columba, Corona Australis, Crux, Delphinus, Dorado, Equuleus, Eridanus, Fornax, Grus, Horologium, Hydrus, Indus, Lepus, Mensa, Microscopium, Monoceros, Musca, Octans, Orion, Pavo, Pegasus, Perseus, Phoenix, Pictor, Piscis Austrinus, Pisces, Puppis, Reticulum, Sculptor, Sagittarius, Taurus, Telescopium, Triangulum Australe, Triangulum, Tucana, Vela, Volans | Sirius, Canopus, Rigil Kentaurus, Rigel, Achernar, Betelgeuse, Hadar, Acrux, Aldebaran, Fomalhaut | Orion is above horizon; Betelgeuse→Rigel projects screen-left and higher, outside the south-facing viewport. Southern Cross is above; Gacrux→Acrux projects screen-right and higher. | Waxing crescent, 23.8% | Saturn | Not assessed; reference screenshot absent. |
| Reykjavik, 2026-12-14 21:00Z | Andromeda, Aquila, Aquarius, Aries, Auriga, Boötes, Camelopardalis, Cassiopeia, Cepheus, Cetus, Canis Minor, Cancer, Coma Berenices, Corona Borealis, Canes Venatici, Cygnus, Delphinus, Draco, Equuleus, Gemini, Hercules, Lacerta, Leo Minor, Lynx, Lyra, Orion, Pegasus, Perseus, Pisces, Sagitta, Taurus, Triangulum, Ursa Major, Ursa Minor, Vulpecula | Vega, Capella, Rigel, Procyon, Betelgeuse, Altair, Aldebaran, HR 118360, Pollux, Deneb | Orion is above horizon; Betelgeuse→Rigel projects screen-right and lower. Southern Cross not fully above horizon. | Waxing crescent, 27.6% | Saturn | Not assessed; reference screenshot absent. |
| Quito, 2026-12-15 02:00Z | Andromeda, Aquarius, Aries, Auriga, Caelum, Camelopardalis, Capricornus, Cassiopeia, Cepheus, Cetus, Canis Major, Canis Minor, Columba, Delphinus, Dorado, Equuleus, Eridanus, Fornax, Gemini, Grus, Horologium, Hydrus, Indus, Lacerta, Lepus, Mensa, Microscopium, Monoceros, Orion, Pegasus, Perseus, Phoenix, Pictor, Piscis Austrinus, Pisces, Puppis, Reticulum, Sculptor, Taurus, Triangulum, Tucana, Volans | Sirius, Canopus, Capella, Rigel, Procyon, Achernar, Betelgeuse, Aldebaran, HR 118360, Pollux | Orion is above horizon; Betelgeuse→Rigel projects screen-right and lower, outside the south-facing viewport. Southern Cross not fully above horizon. | Waxing crescent, 29.5% | Saturn | Not assessed; reference screenshot absent. |
| New York, 2026-12-15 02:00Z | Andromeda, Aquarius, Aries, Auriga, Caelum, Camelopardalis, Cassiopeia, Cepheus, Cetus, Canis Major, Canis Minor, Cancer, Columba, Cygnus, Delphinus, Draco, Equuleus, Eridanus, Fornax, Gemini, Lacerta, Lepus, Leo Minor, Lynx, Lyra, Monoceros, Orion, Pegasus, Perseus, Pisces, Sculptor, Sagitta, Taurus, Triangulum, Ursa Major, Ursa Minor, Vulpecula | Sirius, Vega, Capella, Rigel, Procyon, Betelgeuse, Aldebaran, HR 118360, Pollux, Fomalhaut | Orion is above horizon; Betelgeuse→Rigel projects screen-right and lower. Southern Cross not fully above horizon. | Waxing crescent, 29.5% | Saturn | Not assessed; reference screenshot absent. |

The anchor directions are geometric projections from the app's sky positions. A screen projection outside the viewport is reported as such; it is not counted as visible in the captured south-facing frame. No astronomy accuracy judgment is made here.

## Sky captures

These are the app's own captures. They are not Stellarium reference images and do not establish agreement.

- [Hyderabad — 21:00 local](render-comparisons/hyderabad-2026-12-14-2100-local.png)
- [Sydney — 21:00 local](render-comparisons/sydney-2026-12-14-2100-local.png)
- [Reykjavik — 21:00 local](render-comparisons/reykjavik-2026-12-14-2100-local.png)
- [Quito — 21:00 local](render-comparisons/quito-2026-12-14-2100-local.png)
- [New York — 21:00 local](render-comparisons/new-york-2026-12-14-2100-local.png)

## Unverified comparison and request

`docs/reference-screenshots` contains no Stellarium screenshots. Visual checks for constellation position/orientation, the top ten stars, Moon bright-side tilt, visible planets, Milky Way path, twilight brightness, and figure connections remain unverified. No mismatch is represented as resolved or as a measured failure; the app renders above are provided for owner review.

Please provide five Stellarium screenshots, each with UTC time and location visible, using the same place, time, and south-facing direction:

1. Hyderabad — 2026-12-14 21:00 local (15:30 UTC).
2. Sydney — 2026-12-14 21:00 local (10:00 UTC).
3. Reykjavik — 2026-12-14 21:00 local (21:00 UTC).
4. Quito — 2026-12-14 21:00 local (2026-12-15 02:00 UTC).
5. New York — 2026-12-14 21:00 local (2026-12-15 02:00 UTC).
