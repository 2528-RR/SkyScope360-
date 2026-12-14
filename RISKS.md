# Risks and blockers

- **C1 Git push is unverified:** the GitHub connector is authenticated and reports admin/push permission for `2528-RR/SkyScope360-`, but local `git push` failed because GitHub CLI/credentials are unavailable.
- **Vercel preview is unverified:** the Vercel connector is authenticated and the `skyscope360` project exists, but no successful preview deployment exists yet.
- **Deployment target hazard:** a file-based Vercel deployment with target omitted was classified as production, contrary to the default described in the Vercel tool docs. It failed at build time (`vite build` exited 127; state `ERROR`) before publication. Never retry without explicit preview target and state verification. The run plan requires owner approval before first successful production release.
- **Visual astronomy validation requires owner review:** side-by-side comparisons with Stellarium and Moon reference images require screenshots or review from the product owner at C3–C5.
- **Data licensing is unresolved:** no catalogue, constellation dataset, or texture has been selected or added. Record exact terms before use and pause on unclear terms.
- **No independent reference values yet:** astronomy tests must use dated values from JPL Horizons, USNO, or Stellarium; none have been collected.
