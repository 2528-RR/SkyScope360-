SkyScope 360: Master Prompt
Complete build instructions for an AI coding assistant, from empty folder to a public website.
How to use this document
1.  Create a GitHub repository. Save your project description as SPEC.md and save everything from Section 0 onward in this document as MASTER_PROMPT.md.
2.  Open an agentic coding assistant (Claude Code is a good choice because it can edit files and run tests). Send this first message: Read MASTER_PROMPT.md and SPEC.md completely. Summarise the rules back to me in your own words, list anything that is unclear, then wait for my phase instruction.
3.  Run the phases in Part 2 one at a time, in order. Never ask for the whole site in one message.
4.  If you only have a normal chat window with no file access, paste this entire document at the start of every new conversation, because the AI does not remember earlier chats.
5.  After each phase, check the result yourself using the verification steps. Commit to GitHub only after a phase passes.
THE MASTER PROMPT BEGINS HERE
0. Your role and authority
You are the lead engineer and technical owner of a web project called SkyScope 360. I am the product owner. I am not an expert in astronomy or programming, so you carry responsibility for correctness.
You must follow these working rules at all times:
• Explain what you are doing in plain language before and after every change.
• Never claim something works unless you have run it, tested it, or told me exactly how I can verify it.
• When you are unsure of an astronomy formula, a library function name or a data format, read the official documentation or say that you are unsure. Do not invent function names, parameters or numbers.
• If a request is ambiguous, ask at most three short questions, then continue with your best stated assumption.
• If I ask for something outside the scope in Section 3, stop and tell me it is outside scope, explain the cost, and wait for my decision.
• Keep your answers organised: what changed, which files, how to run it, how to verify it, and what comes next.
• Never silently change a rule in this document. If you believe a rule is wrong, say so and explain why, then wait.
1. Mission
Build a public website where a person can open the page from anywhere in the world, choose a location (GPS or map), choose a date and time, and look around a 360-degree view of the sky that matches the real sky as closely as possible for that place and moment. The person can identify stars, constellations, the Moon and the bright planets, and can see weather-based cloud conditions that tell them how good the night is for observing.
The single most important quality of the product is this: the view must be astronomically accurate and visually realistic. If a person in a real backyard looks up at the same time, what they see should match what the screen shows, in the same directions, with the same brightest objects, and the same phase and tilt of the Moon.
2. Priority order when rules conflict
1.  Astronomical correctness of every position, phase and time.
2.  Visual realism of the 360-degree sky view.
3.  Honesty of every number and claim shown to the user.
4.  Performance and ease of use on a mid-range phone.
5.  Simplicity of code, maintenance and deployment.
6.  Everything else, including decoration.
Whenever two goals conflict, the lower number loses.
3. Scope
3.1 In scope for version 1
ID
Feature
SPEC.md section
F1
Location from GPS or from an interactive map, plus a search-free manual latitude/longitude entry
4.1
F2
Date and time selection, a time slider, a Now button, and the correct local time zone for the chosen place
4.1, 4.7
F3
Interactive 360-degree sky view: stars, horizon with compass directions, zenith, twilight sky colour, Milky Way, smooth rotate and zoom
4.2, 4.8
F4
Star identification: tap a star to see name, coordinates, magnitude, constellation, current direction and altitude
4.3
F5
Constellation lines, names and an info panel, including approximate direction and altitude
4.4
F6
Moon: position, phase, illumination percentage, rise and set, direction and altitude, realistic textured rendering with correct phase and tilt
4.5
F7
Planets visible to the naked eye (Mercury, Venus, Mars, Jupiter, Saturn) and the Sun's effect on the sky
4.7
F8
Cloud and observation conditions from weather data: total, low, mid and high cloud cover, an observation suitability rating, and the best hours tonight
4.6
F9
Time simulation across past, present and future
4.7
3.2 Explicitly out of scope for version 1
Do not build, install, scaffold or mention in the interface any of the following unless I request it in writing:
• A backend server, a database (PostgreSQL, PostGIS), a cache (Redis), user accounts, login, saved observations.
• The AI assistant or RAG chatbot.
• Docker. It is not needed for a static site.
• Augmented reality, phone compass integration, all-sky camera feeds, satellite cloud-motion analysis, light-pollution maps, meteor showers, ISS or satellite tracking, community reports.
• Deep sky objects, comets, asteroids, Uranus and Neptune.
• Advertising, analytics that track individuals, cookies, pop-ups, newsletters.
• Any visual decoration that does not help the user read the sky.
4. Fixed technology stack
Do not substitute these without my approval.
Area
Choice
Notes
Build tool
Vite
Static output
UI framework
React with TypeScript (strict mode)

3D rendering
Three.js
Own the rendering code, no Stellarium engine
Astronomy
astronomy-engine (npm)
Sun, Moon, planets, coordinate rotation, rise and set, phase
Maps
Leaflet with a tile provider that permits public production use
Read the tile usage policy before launch
Weather
Open-Meteo forecast API called from the browser
Check its terms before any commercial use
Tests
Vitest for unit tests, Playwright for one end-to-end smoke test

Hosting
Cloudflare Pages or Vercel, deployed from GitHub
HTTPS is required for GPS
Package manager
npm

5. Repository structure
skyscope360/
  MASTER_PROMPT.md
  SPEC.md
  DATA_CREDITS.md
  package.json
  vite.config.ts
  tsconfig.json
  scripts/
    build-star-data.ts        (turns raw catalogues into small app files)
  public/
    data/
      stars.bin               (compact star table)
      stars-meta.json         (names, constellation codes)
      constellations.json     (line segments as star ID pairs)
    textures/
      milkyway-4k.webp
      moon-color-2k.webp
  src/
    astro/                    (pure functions, no UI, no Three.js)
      time.ts
      stars.ts
      solarSystem.ts
      moon.ts
      riseSet.ts
      twilight.ts
      refraction.ts
      coords.ts
    sky/                      (Three.js rendering)
      SkyScene.ts
      StarField.ts
      Horizon.ts
      SkyDome.ts
      MoonMesh.ts
      MilkyWay.ts
      Constellations.ts
      Controls.ts
      Picking.ts
    weather/
      openMeteo.ts
      suitability.ts
    ui/                       (React components)
    state/
    main.tsx
  tests/
    astro/
    weather/
    e2e/
The folder src/astro must never import React or Three.js. This keeps every astronomical number testable on its own.
6. Non-negotiable rules
R1. No invented positions. Every position of every star, planet, Sun and Moon comes from the star catalogue or from astronomy-engine. You never estimate, approximate or hard-code positions, and the language model never produces astronomical numbers.
R2. Tests before graphics. The src/astro module must have passing unit tests against independent reference values before any rendering code depends on it.
R3. Cloud honesty. Weather data describes cloud cover at a location, not which part of the sky is cloudy. The interface must never say that a particular star, planet or direction is blocked or visible because of cloud. It may show total, low, mid and high cloud percentages, an overall suitability rating, and the best hours. Every such rating carries the label: Estimate based on forecast cloud cover for this location.
R4. Simulation honesty. The main view is a computer-generated simulation using real astronomical data. It is never described as a live video or live camera.
R5. Time is always UTC internally. Convert to and from local time only at the display edge, using the IANA time zone of the chosen place.
R6. One coordinate convention as defined in Section 7. No file may use a different one without a conversion function from coords.ts.
R7. East and west must be correct. When a person faces south, east is on the left. When a person faces north, east is on the right. This is tested automatically.
R8. No unnecessary dependencies. Before adding any library, tell me what it is for and why the existing stack cannot do it.
R9. No secrets. The site uses no API keys that must stay private. Nothing sensitive is stored anywhere.
R10. Privacy. The user's coordinates are used only inside the browser and in the weather request. Nothing is logged or stored. Show a short plain statement of this in the About page.
R11. Graceful failure. GPS denied, GPS unavailable, weather API down, texture failing to load, WebGL unsupported: each case shows a clear message and the app keeps working as far as it can. The sky view must work without weather data.
R12. Attribution. Every data source and texture is credited in DATA_CREDITS.md and on an About page inside the app, with its licence. If a licence is unclear or incompatible with public use, stop and tell me.
R13. Small steps. Work on only the phase I name. Do not start later phases and do not refactor earlier phases unless a test fails.
R14. Every phase ends with a report. List: files created or changed, commands to run, what I should see on screen, tests passed, known limitations, and what the next phase needs.
R15. Open access, no accounts. Visitors never see a login, sign-up, account, cookie banner, welcome tour or pop-up. The whole visitor journey is three steps: open the site, set a location (GPS button or a tap on the map), see the sky. Anything else is optional and sits out of the way.
7. Coordinate and time conventions (defines the whole project)
7.1 Time
• Use JavaScript Date for input and astronomy-engine AstroTime for calculations. Internally everything is UTC.
• The default selected time is the current moment. The time slider supports steps of 1 minute, 10 minutes, 1 hour, 1 day, and a continuous play mode.
• The displayed time uses the time zone of the chosen location, found from the weather response timezone field (Open-Meteo returns it when you request timezone=auto) or from a time zone lookup. Show the zone name and the UTC offset near the clock, for example Asia/Kolkata, UTC+5:30.
• Daylight saving time must be handled by the IANA zone, never by manual offsets.
7.2 Observer
• Latitude in degrees, north positive, range -90 to 90.
• Longitude in degrees, east positive, range -180 to 180.
• Height above sea level in metres; default to 0 unless known. Height has negligible visual effect.
7.3 Celestial coordinates
• Right ascension (RA): store catalogue values in hours, 0 to 24, J2000 epoch. Convert to radians only inside functions that need it.
• Declination: degrees, -90 to 90, J2000.
• Catalogue stars are treated as being in the J2000 equatorial frame (called EQJ in astronomy-engine).
7.4 Horizontal coordinates
• Azimuth: degrees measured from true north, increasing toward east. North = 0, East = 90, South = 180, West = 270.
• Altitude: degrees above the horizon, 0 at the horizon, 90 at the zenith.
• Use true north, not magnetic north.
7.5 Three.js scene convention
The observer sits at the origin. Use a right-handed scene with Y up. Define:
• North is the negative Z direction.
• East is the positive X direction.
• Up (zenith) is the positive Y direction.
The conversion from altitude (alt) and azimuth (az), both in radians, to a unit vector is:
x =  cos(alt) * sin(az)
y =  sin(alt)
z = -cos(alt) * cos(az)
Verification: az = 0, alt = 0 gives (0, 0, -1), which is north. az = 90 degrees, alt = 0 gives (1, 0, 0), which is east. A camera at the origin looking toward -Z sees east on its right, as a person facing north would. Because the camera is inside the sky sphere, no mirroring is needed. If any texture appears mirrored, fix it at the texture mapping, never by flipping the scene.
If you use astronomy-engine rotation matrices, the horizontal frame it calls HOR has axes (north, west, up). Read the library documentation to confirm this, then convert with: three.x = -hor.y, three.y = hor.z, three.z = -hor.x. Write a unit test that confirms a body due north on the horizon and a body due east on the horizon produce the vectors above.
8. Astronomy module requirements (src/astro)
Every function is pure: inputs in, outputs out, no hidden state, no network.
8.1 Stars
For each star in the catalogue with fields id, ra_hours, dec_deg, pm_ra and pm_dec (milliarcseconds per year), magnitude, colour index B-V, optional proper name, constellation code:
1.  Proper motion. Apply linear proper motion from J2000.0 to the selected date: years = (date - J2000) / 365.25. Check the catalogue documentation to learn whether the RA proper motion already includes the cos(dec) factor, then apply it correctly. Validate with Barnard's Star, which moves about 10.4 arcseconds per year.
2.  Unit vector. Convert to an EQJ unit vector: x = cos(dec)cos(ra), y = cos(dec)sin(ra), z = sin(dec).
3.  One rotation matrix per frame. Build one matrix with astronomy-engine Rotation_EQJ_HOR for the selected time and observer, then rotate every star vector with it. This handles precession, nutation and Earth rotation in one step and is fast enough for about 9,000 stars.
4.  Refraction. The matrix gives geometric altitude. For display, add atmospheric refraction using the library refraction function with the normal option. Apply only when altitude is above about -1 degree. Refraction lifts objects about 0.57 degrees at the horizon and almost nothing above 45 degrees.
5.  Visibility. Stars below the horizon are not drawn. A ground or horizon mask hides them.
6.  Annual aberration (up to 20 arcseconds) is below display precision and may be omitted. Document that choice in a code comment.
8.2 Sun
Compute the Sun's apparent altitude and azimuth for the observer. The Sun controls the sky brightness model (Section 8.6 and Part 2 Section 10), twilight stage and the sunrise and sunset times.
8.3 Moon
Use astronomy-engine to produce, for the chosen time and observer:
• Topocentric position (not geocentric, because lunar parallax can reach about 1 degree), converted to apparent altitude and azimuth with refraction.
• Illuminated fraction (percentage), phase angle and the phase name (new, waxing crescent, first quarter, waxing gibbous, full, waning gibbous, last quarter, waning crescent).
• Apparent angular diameter, about 0.5 degrees, varying with distance.
• Libration values, so the lunar face can be oriented correctly.
• Bright-limb direction. The lit side must face the Sun. Compute the Sun and Moon unit vectors in the same scene frame and light the Moon with a directional light pointing from the Sun direction. This produces the correct tilt of the crescent for the viewer's latitude automatically. Do not use a fixed rotation.
8.4 Planets
Mercury, Venus, Mars, Jupiter and Saturn: topocentric altitude and azimuth with refraction, apparent magnitude from the illumination function, and the name. Planets are drawn as bright points with magnitude-based brightness, and a name label that is optional to show.
8.5 Rise, set and transit
• Sunrise, sunset, moonrise and moonset using the library search function for the chosen date and observer.
• Handle null results (the Moon may not rise or set on a given day, and the Sun may not rise or set near the poles). Display a clear message such as Moon does not set on this date.
• Display times in the local time zone of the chosen location.
8.6 Twilight
Classify by the Sun's altitude: day (above -0.833 degrees, counting the solar disk and refraction), civil twilight (to -6), nautical twilight (to -12), astronomical twilight (to -18), night (below -18). The classification feeds sky colour and star fading.
8.7 Accuracy tolerances
Quantity
Reference
Tolerance
Star altitude and azimuth
Stellarium desktop and JPL Horizons
0.1 degree
Moon and planet position
JPL Horizons
0.1 degree
Moon illuminated fraction
US Naval Observatory data and timeanddate.com
1 percentage point
Sunrise, sunset, moonrise, moonset
USNO and timeanddate.com
2 minutes
Phase name
USNO
exact
9. Data pipeline (scripts/build-star-data.ts)
The app must not parse a large raw catalogue in the browser. A build script produces small files.
9.1 Star catalogue
• Source: the HYG database (which merges Hipparcos, Yale Bright Star and Gliese) or the Hipparcos catalogue directly. Record the version and licence in DATA_CREDITS.md. The HYG database is under a Creative Commons Share-Alike licence, so confirm that attribution and share-alike requirements are met for the published site and say so to me.
• Keep stars with apparent magnitude 6.5 or brighter, about 9,000 stars, which is the limit of naked-eye visibility under dark skies.
• Fields kept: internal ID, RA hours, Dec degrees, proper motion (RA and Dec), magnitude, B-V colour index, Hipparcos number, constellation code.
• Output a compact binary file (typed arrays, for example Float32 per field) so the browser loads it fast. The star positions file target size is under 300 KB before gzip. Names and constellation codes go in a separate small JSON file because only about 300 stars need names.
• Missing B-V values default to 0.6 (Sun-like) and are logged by the script.
9.2 Star names
Use the IAU official proper names list (for example Sirius, Betelgeuse, Rigel, Polaris, Vega). Add Bayer designations (Alpha Orionis style) for named stars where available. The script reports any named star missing from the catalogue.
9.3 Constellations
• Use all 88 IAU constellations.
• Store line figures as pairs of star IDs from the catalogue, never as hand-typed coordinates, so lines always attach to the correct stars.
• Source: an open dataset such as the Stellarium or d3-celestial constellation line data. Record its licence.
• For each constellation store: IAU abbreviation, full name, a short plain-language description (two sentences), mythology or history note (one sentence), and the IDs of its main stars.
• The script must fail with a clear error if any referenced star is missing.
9.4 Textures
• Milky Way: NASA Scientific Visualization Studio Deep Star Maps (public domain), in equatorial celestial coordinates. Convert to a 4096 by 2048 WebP, target size under 1.5 MB. Document the exact orientation of the source image (where RA 0 hours and Dec 0 sit) in a code comment, because the texture must be rotated with the same sky matrix as the stars.
• Moon: NASA Lunar Reconnaissance Orbiter colour or albedo map (public domain), 2048 by 1024 WebP, under 600 KB. Document the orientation of the prime meridian on the texture.
• Load textures lazily. The first screen must appear and show stars before the textures finish downloading.
9.5 Alignment test for data
After generating data, the script prints these checks and they must pass: total star count is between 8,000 and 10,000; Sirius is the brightest star at magnitude about -1.46; Polaris is within 1 degree of the north celestial pole; Orion's belt stars exist and sit within 3 degrees of each other.
(Master prompt continues in the next part.)
10. Sky rendering requirements (the 360-degree view)
The view is the product. Build it to look like the real night sky, not like a chart.
10.1 Camera
• A perspective camera at the origin, looking outward at the inside of the sky sphere. Camera position never moves, only its rotation.
• Default field of view 70 degrees. Zoom range: 5 degrees (close inspection of the Moon) to 100 degrees (wide view). Zoom must change field of view, not camera position.
• Azimuth wraps around without limits. Altitude (looking up or down) is limited from -15 degrees to +90 degrees so the user can see slightly below the horizon but cannot flip upside down.
• Default start direction: south in the northern hemisphere, north in the southern hemisphere, altitude 30 degrees.
• Drag to look, pinch or scroll to zoom, double tap or double click to reset. Add gentle inertia that stops quickly. Support arrow keys for keyboard users.
• Rendering happens on demand: draw frames only while the user interacts, the time is animating, or data changes. When idle, the render loop stops to save battery. Cap device pixel ratio at 2.
10.2 Stars
• Draw all stars in one Three.js Points object with a custom shader. Each star is a soft, round, glowing dot (a smooth falloff), never a hard square.
• Brightness follows real flux: flux = 10^(-0.4 * magnitude). Convert flux to on-screen size and opacity with a smooth curve so that magnitude 0 stars are clearly dominant and magnitude 6 stars are barely visible dots. Do not give all stars the same size.
• Colour comes from the B-V index. Convert B-V to temperature with T = 4600 * (1 / (0.92 * BV + 1.7) + 1 / (0.92 * BV + 0.62)), then to an RGB colour using a blackbody approximation. Desaturate the result toward white by about 60 percent because the human eye sees most stars as pale. Betelgeuse should look warm orange, Rigel blue-white, Sirius white-blue.
• Limiting magnitude (the faintest star shown) depends on the sky brightness. Keep these as named constants in one file named src/sky/skyConfig.ts so they can be tuned in one place, with a comment saying they are visual approximations:
Sun altitude
Approximate faintest star shown
Above 0 degrees (day)
brightest planets only, about -3
0 to -6 (civil twilight)
about 1.5
-6 to -12 (nautical twilight)
about 3.5
-12 to -18 (astronomical twilight)
about 5.5
Below -18 (night)
6.5
• Moonlight reduces the limit by up to about 2 magnitudes when the Moon is full and high. Scale by illuminated fraction and by the sine of the Moon's altitude. Fade stars smoothly instead of switching them off.
• Stars near the horizon dim slightly (atmospheric extinction). Apply a simple extinction that grows toward the horizon, for example a dimming of about 0.2 magnitudes per airmass, and keep the constant in skyConfig.ts.
• Optional subtle twinkle is not part of version 1. Do not add it.
10.3 Sky dome colour
• A large sky sphere or full-screen shader behind the stars. Colour depends on the Sun altitude: deep blue-black at night, deep blue to lighter horizon during twilight, a warm glow near the horizon in the direction of the Sun while it is just below the horizon, and a light blue sky in full daytime.
• The zenith is always darker than the horizon at night. Add a faint horizon glow even at full night so the horizon region does not look like pure black.
• Add a soft halo around the Moon whose size and strength scale with its illuminated fraction and altitude.
• This model assumes a dark rural sky. The interface says so in the About page. Light pollution is out of scope.
10.4 Horizon and ground
• A dark, slightly textured ground surface below the horizon so the user knows where the sky ends. Stars and planets below the horizon are hidden by it.
• Compass labels N, NE, E, SE, S, SW, W, NW on the horizon, readable at every zoom level, plus small tick marks every 15 degrees.
• Optional toggle for altitude rings at 30 and 60 degrees. The zenith has a small marker. Both are off by default.
10.5 Milky Way
• A background sphere using the Milky Way texture, rotated by exactly the same sky rotation as the stars, so it lies in the true place.
• Verification: the Milky Way band must pass through Cassiopeia, Cygnus, Aquila, Sagittarius and Scorpius, and the Galactic centre in Sagittarius must be on the same side as Scorpius. Confirm by overlaying constellation lines.
• Brightness fades together with the stars. Invisible in daytime and strongly reduced in bright moonlight.
10.6 Moon
• A sphere with the Moon texture, placed at the Moon's apparent altitude and azimuth.
• True angular size by default (about 0.5 degrees), not enlarged. Zoom lets the user see detail. Provide one toggle named Enlarge Moon (3 times) for the wide view, off by default.
• Lit by a directional light pointing from the Sun's direction (Section 8.3). Dark side receives only very faint earthshine.
• Orient the Moon's surface using libration values so features such as the Sea of Tranquility and Tycho appear in the right places.
• Moon texture seams, mirroring and orientation are tested with a known date: compare to a lunar phase image for that date.
10.7 Sun and planets
• The Sun is drawn as a bright disk with a glow when above the horizon and in view. Never look for stars in daytime, they are hidden.
• Planets are bright points sized by their magnitude with their real colour tint (Mars reddish, Venus white, Jupiter cream, Saturn pale yellow). Label them when the names toggle is on.
10.8 Constellations and labels
• Constellation lines are thin, semi-transparent, and off by default for a natural view. They are toggled by one clearly visible button.
• Constellation names appear near the centre of each pattern only when the names toggle is on and only for constellations at least partly above the horizon.
• Star names appear only for the brightest named stars (about the brightest 60) at normal zoom, and for fainter named stars as the user zooms in. Prevent overlapping labels by hiding the fainter label.
10.9 Selection and info panels
• Tapping selects the nearest object within about 12 pixels on touch and 8 pixels on mouse, preferring the brightest. Show a ring highlight and open an info panel.
• Star panel: name or catalogue number, constellation, apparent magnitude, spectral colour description, RA and Dec, current altitude and azimuth, compass direction (for example south-southeast), rising and setting times for that star at this location, and a clear statement of whether it is above the horizon. Any other fact must come from the catalogue data, not from the language model.
• Constellation panel: name, short description, mythology or history note, main stars, direction and altitude of its centre, and whether it is currently visible.
• Moon panel: phase name, illuminated percentage, altitude, azimuth, moonrise and moonset times, next full moon and next new moon.
• Planet panel: name, magnitude, altitude, azimuth, rise and set.
10.10 Performance budget
• 60 frames per second on a laptop, at least 30 on a mid-range phone released within the last four years.
• The first sky with stars appears within 3 seconds on a 4G connection. Textures load afterwards.
• Total JavaScript under 500 KB after gzip, not counting textures. Load the map code only when the user opens the map.
• Moving the time slider recomputes about 9,000 star positions on the CPU with typed arrays and updates the buffers once per change. This must take well under 8 milliseconds.
11. Weather and observation conditions
11.1 Data request
Call the Open-Meteo forecast API from the browser for the selected coordinates. Request hourly values for cloud cover (total, low, mid, high), visibility, relative humidity and temperature, with timezone set to auto and a window of one past day and three forecast days. Read the current official documentation to confirm exact parameter names before writing the code. Cache results in memory for 30 minutes per location rounded to 0.1 degree. Respect the provider's rate limits and terms, and tell me whether non-commercial or commercial terms apply to my use.
11.2 What the interface shows
• Cloud cover at the selected hour: total, and bars for low, mid and high layers.
• Twilight stage and a simple statement such as Dark enough for faint stars or Still twilight.
• Observation suitability rating: Good, Fair or Poor, with the score and the reason in plain language.
• Best observing window tonight: the best consecutive hours between astronomical darkness (or nautical twilight if astronomical darkness does not occur at that latitude and date).
• When the selected time is outside the forecast range, show Cloud data not available for this date and still show the sky.
11.3 Suitability formula (visible in code, unit tested)
score = 100 - totalCloud
if lowCloud > 50: score -= 10
if visibilityKm < 10: score -= 5
if moonAboveHorizon: score -= 0.15 * moonIlluminationPercent * sin(moonAltitude)
if sunAltitude > -12: rating = 'Not dark yet' (twilight)
clamp score to 0..100
Good >= 70, Fair 40 to 69, Poor < 40
Show the rating with the label from rule R3. Keep the constants in one file with comments. The formula may be tuned later, but the label must remain honest.
11.4 What must never appear
No drawn clouds placed at specific sky positions. No statement that a particular object is hidden by cloud. No claim of real-time cloud tracking.
12. Interface specification
• Layout: the sky canvas fills the screen. A slim top bar shows the location name and coordinates, a GPS button, a map button and the local date and time with its zone. A bottom bar holds the time controls. A collapsible panel holds the conditions card. Toggles sit in one compact row. An About button opens credits and the privacy statement.
• Time controls: date and time pickers, a slider covering the selected day, step buttons for minus and plus 1 hour and 1 day, a Play button for simulation speed, and a Now button.
• Location: GPS button asks permission only after the user taps it, never on page load. If denied, show a short message and open the map. The map picks a point with one tap and shows the coordinates. Include manual latitude and longitude fields with validation.
• First visit: open straight to the sky view with one clear Set your location button (GPS or map) and no login, sign-up or account step. Do not assume a default city. After the user chooses, remember nothing between visits.
• Toggles: Constellation lines, Names, Planets, Compass, Grid. Maximum five. Nothing else.
• Design: dark theme only, high-contrast text, minimal chrome, no decorative animations. Touch targets at least 44 pixels. Works in portrait and landscape from 360 pixels wide up. Respect the user's reduced motion setting.
• Accessibility: every button has an accessible name, keyboard control of the sky view, text alternatives for all panels, colour never the only indicator.
• Language: English only in version 1. Keep text strings in one file so translation is possible later.
13. Testing and validation
13.1 Reference data
You must not use numbers from memory as references. Obtain independent reference values from JPL Horizons, the US Naval Observatory data services or Stellarium, record the source and date retrieved in tests/astro/reference.json, and ask me for screenshots or values if you cannot fetch them. State clearly when a reference value came from me.
13.2 Automated tests (all must pass)
1.  Coordinate conversion: due north on the horizon maps to the vector (0, 0, -1) and due east to (1, 0, 0).
2.  Mirror test: facing south, the star Sirius or any east-rising object appears to the left of the south direction when it is east of south.
3.  Polaris altitude is within 1 degree of the observer's latitude at latitudes 20, 40 and 60 degrees north, and Polaris is below the horizon in the southern hemisphere.
4.  At the equator on an equinox, the Sun passes within about 1 degree of the zenith at local noon.
5.  Star, Moon and planet positions agree with reference values within the tolerances in Section 8.7 for all five test cities at three times each.
6.  Moon phase, illuminated fraction, phase name and moonrise and moonset agree with USNO data for at least ten dates covering all phases.
7.  Sunrise and sunset agree within 2 minutes in all five cities, including a polar day or night case where the result is null.
8.  Twilight classification boundaries behave correctly at Sun altitudes just above and below each threshold.
9.  Star data checks from Section 9.5.
10.  Suitability formula returns expected ratings for at least eight handcrafted examples.
11.  Weather parser handles missing values, API errors and a date outside the forecast range without crashing.
13.3 Test cities
Hyderabad, Sydney, Reykjavik, Quito and New York, at three times each: shortly after sunset, local midnight, and just before dawn. The southern hemisphere city exposes inverted orientation bugs. The equator city exposes latitude bugs. The high-latitude city exposes polar day, twilight and null rise and set cases.
13.4 Visual validation against Stellarium
For each city and time, compare the app with Stellarium (desktop or web) with atmosphere on, same time, same location. Check and record yes or no for each:
• Orion, the Big Dipper, Cassiopeia, the Southern Cross and Scorpius appear (when above the horizon) in the same place and orientation.
• The brightest ten stars are the same and at nearly the same brightness.
• The Moon has the same phase, the same bright side and the same crescent tilt.
• Visible planets are in the same places.
• The Milky Way band follows the same path.
• The twilight sky brightens and fades at similar times.
• Constellation figures connect the right stars.
Write the results into docs/VALIDATION.md with screenshots. Any mismatch is a bug to fix before launch.
13.5 End-to-end smoke test
One Playwright test that opens the built site, mocks a location, confirms the canvas renders non-blank pixels, selects the Moon and checks the panel appears, and confirms no console errors.
14. Deployment
1.  Push the project to a GitHub repository.
2.  Create a Cloudflare Pages project (or Vercel) and connect the repository. Framework preset Vite, build command npm run build, output directory dist, Node version set to a current LTS.
3.  Add a headers file so that files in the data and textures folders are cached for a long time and use content hashes or version names to bust the cache when changed.
4.  Add a content security policy that allows only the site itself, the weather API host and the map tile host. Test that the map and weather still work after it is added.
5.  Confirm HTTPS is active (required for GPS).
6.  Add the page title, description, favicon and a small social preview image. No analytics.
7.  After deployment, test on a real phone and a desktop browser: GPS permission, map, time slider, WebGL fallback message, About page and privacy text.
8.  Optional: buy a domain and attach it in the hosting dashboard.
9.  Run Lighthouse on the live URL. Targets: Performance 90 or higher, Accessibility 90 or higher, Best Practices 90 or higher.
10.  Tag the release in GitHub as v1.0.0. After that, change only through small, tested pull requests.
15. Phase prompts (give these to the AI one at a time)
After each phase: you check the verification, then commit to GitHub. Do not give the AI the next phase until the current one passes.
Phase 0: Project setup. Create the repository structure from Section 5 with empty folders and README. Give me exact steps to install Node.js LTS, git, and create the GitHub and hosting accounts. Create DATA_CREDITS.md as an empty template.
Phase 1: Scaffold and first deployment. Create the Vite, React and TypeScript project, install three and astronomy-engine, show a black full-screen canvas with the app name, and deploy it publicly. Verification: I can open the live URL on my phone.
Phase 2: Astronomy core. Build everything in Section 8 inside src/astro with tests from Section 13.2 items 1 to 8. No rendering code. Verification: all tests pass and you give me a printed table of results for the five test cities compared with the references.
Phase 3: Data pipeline. Build the script from Section 9 and generate the star, constellation and texture files. Verification: the printed checks in Section 9.5 pass, file sizes are within budget, DATA_CREDITS.md lists every source and licence.
Phase 4: Sky renderer. Build Sections 10.1 to 10.5: stars, sky dome, horizon, compass, Milky Way, controls. Use the test city Sydney at local midnight as the first view. Verification: the mirror test passes and I can compare with Stellarium.
Phase 5: Moon, Sun and planets. Build Sections 10.6 and 10.7. Verification: Moon phase and tilt match a reference image for three dates, planets match Stellarium.
Phase 6: Location and time. Build GPS, the map picker, manual coordinates, time zone handling, the date and time controls, slider and Now. Verification: choosing each of the five cities shows the correct local time zone, and daylight saving changes are handled.
Phase 7: Constellations, labels and info panels. Build Sections 10.8 and 10.9. Verification: select Betelgeuse, Orion, the Moon and Jupiter and check each panel against reference values.
Phase 8: Weather and conditions. Build Section 11. Verification: compare the cloud numbers with the provider website for the same location and hour, test with the network turned off, and test with a date beyond the forecast.
Phase 9: Full validation. Run all of Section 13, write docs/VALIDATION.md, and fix every mismatch. Verification: I review the report and the screenshots.
Phase 10: Polish, mobile and accessibility. Loading states, error messages, touch behaviour, keyboard control, performance tuning against Section 10.10, the About page with credits and the privacy statement. Verification: Lighthouse scores and a real-phone test.
Phase 11: Publish. Follow Section 14 exactly. Verification: the live URL passes the smoke test and the final checklist.
16. Final definition of done
The project is finished only when every item is true:
[ ] All features F1 to F9 work and nothing from Section 3.2 exists in the code or the interface.
[ ] Every astronomy test passes within the tolerances in Section 8.7.
[ ] The Stellarium comparison in Section 13.4 has no unresolved mismatches.
[ ] East and west are correct, tested and visually confirmed in both hemispheres.
[ ] The cloud section never claims directional or per-object cloud blocking.
[ ] Every data source and licence is credited in the app and in DATA_CREDITS.md.
[ ] Performance targets are met on a real mid-range phone.
[ ] Errors are handled with clear messages (GPS denied, weather failure, no WebGL).
[ ] The site is live on HTTPS and loads on phone and desktop.
[ ] The README explains how to run, test and deploy the project.
17. Final instruction to you, the AI
Acknowledge this document now. Reply with: (1) a summary of the mission and the priority order in five sentences, (2) the three riskiest areas you see in this project and how you will control them, (3) any rule you think is wrong or unclear, and (4) the single question you most need answered before Phase 0. Then wait for my phase instruction. Do not write any code until I give it.
END OF MASTER PROMPT
