# Risks and blockers

- **C1 Git push remains blocked:** GitHub connector reports admin/push permission, and the product owner reports completing `gh auth login` plus `gh auth setup-git`, but `gh` is not visible in this execution environment. Git push on branch `phase-0-setup` failed because the bundled Git Credential Manager could not launch and Git had no HTTPS username. No branch was pushed.
- **Vercel preview is not ready:** project `skyscope360` is linked to `2528-RR/SkyScope360-`, and Vite build settings are configured, but the branch has not been pushed and there is no Git-linked preview deployment.
- **Production-target incident:** the earlier file-based Vercel deployment with target omitted was classified as `production`; it failed before publication (`vite build` exited 127; state `ERROR`). Do not retry with the file-based API. Use the Git-linked `phase-0-setup` branch and verify `target=preview` before sharing any URL. The first successful production release still requires C6 approval.
- **Visual astronomy validation requires owner review:** side-by-side comparisons with Stellarium and Moon reference images require screenshots or review from the product owner at C3–C5.
- **Data licensing is unresolved:** no catalogue, constellation dataset, or texture has been selected or added. Record exact terms before use and pause on unclear terms.
- **No independent reference values yet:** astronomy tests must use dated values from JPL Horizons, USNO, or Stellarium; none have been collected.
