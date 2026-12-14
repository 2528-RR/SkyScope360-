# Risks and blockers

- **C1 Git push is unverified:** GitHub connector reports admin/push permission, but `gh` is not found in this execution environment, so `gh auth status` and a Git CLI push have not run in this session.
- **Vercel preview is unverified:** Vercel project `skyscope360` is linked to `2528-RR/SkyScope360-` and its Vite build settings are configured, but the branch has not been pushed and no preview deployment is ready yet.
- **Production-target incident:** a file-based Vercel deployment with target omitted was classified as `production`; it failed before publication (`vite build` exited 127; state `ERROR`). Do not retry with the file-based API. Use the Git-linked `phase-0-setup` branch and verify `target=preview` before sharing any URL. The first successful production release still requires the C6 approval.
- **Visual astronomy validation requires owner review:** side-by-side comparisons with Stellarium and Moon reference images require screenshots or review from the product owner at C3–C5.
- **Data licensing is unresolved:** no catalogue, constellation dataset, or texture has been selected or added. Record exact terms before use and pause on unclear terms.
- **No independent reference values yet:** astronomy tests must use dated values from JPL Horizons, USNO, or Stellarium; none have been collected.
