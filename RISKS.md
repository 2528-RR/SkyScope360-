# Risks and blockers

- **Manual Git publication:** this workspace lacks `gh` push access. The owner pushes each stacked feature branch manually. The first attempt was blocked by a wrong saved GitHub account until the owner was added as a collaborator. Do not merge to `main` or deploy to production without written approval.
- **Vercel target incident:** an earlier direct API deployment without an explicit target was classified as production and failed with exit 127. Only Git-linked branch previews should be used, and their target must be confirmed as Preview.
- **Remote CI:** the checked GitHub Actions integration previously returned no runs for Phase 2/3 despite the workflow being present. Recheck CI runs after the owner pushes the new branches; local gates are green for completed work.
- **Astronomy and display limits:** Phase 2 position references validate the core calculations. Annual aberration is omitted as below display precision. Visual renderer alignment has not been confirmed.
- **Visual references missing:** `docs/reference-screenshots` is absent. No Stellarium or Moon reference screenshot was available for Phase 4/5 comparisons. Do not declare visual accuracy before the owner reviews rendered comparisons.
- **Moon texture orientation:** the Moon phase light direction comes from computed Sun/Moon directions, but texture orientation and libration are unverified against reference screenshots.
- **Map tile availability and privacy:** location map tiles come from OpenStreetMap's standard raster server. It is best-effort with no SLA; usage must remain policy-compliant and tile requests disclose viewed map area and network address. The app shows attribution and a privacy notice. If public traffic grows substantially, choose an appropriately contracted provider or host tiles under an owner-approved plan.
- **MapLibre bundle:** a trial vector map implementation exceeded the configured 500 KiB gzip budget (~731 KiB) and was removed. Leaflet raster tiles keep the current bundle within budget.
- **Device performance:** local build and gzip budgets are measured, but the 3-second first-sky and 60/30 FPS goals have not been benchmarked on a mid-range desktop or phone.
- **Weather:** provider integration, forecast horizon handling, cloud-layer display, error fallback and suitability scoring remain for Phase 8.
- **End-to-end validation:** Playwright smoke testing and five-city visual comparison reports remain for Phase 9.
- **Object-selection usability:** star, constellation and solar-system picking is covered by geometry unit tests, but touch selection and visual label placement still need browser/phone review.
