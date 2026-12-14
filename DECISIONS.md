# Decisions

| Decision | Reason | Alternatives not chosen |
|---|---|---|
| Use the exact repository URL supplied by the product owner, cloned into `work/SkyScope360` within this workspace. | The outer workspace parent is unrelated and uncommitted. | Mixing this project into the parent repository would include unrelated files. |
| Follow the product owner's stacked branch instructions: each phase starts from the previous phase branch; never merge to `main` or deploy to production without written approval. | Production deploys from `main`; C6 remains the first-release approval point. The owner manually pushes branches. | Merging or deploying early risks an unapproved production release. |
| Pin Vite 8.4.2, `@vitejs/plugin-react` 6.3.1, React/React DOM 19.3.1, Three.js 0.187.0, and astronomy-engine 2.1.19. | These versions are recorded exactly in the lockfile and meet the fixed stack. | Floating ranges make builds less reproducible; replacing stack items requires approval. |
| Add `@types/react`, `@types/react-dom`, and `@types/three` for strict TypeScript compilation. | These packages provide declarations needed to type-check existing JavaScript libraries. | Omitting declarations weakens type checking. |
| Pin ESLint 10.17.0, typescript-eslint 8.75.0, and Vitest 5.1.2 for linting and unit tests. | The owner explicitly approved pinned ESLint dependencies; Vitest is the specified test runner. | No linting or using an unspecified test framework. |
| Pin TypeScript 6.0.3. | `typescript-eslint@8.75.0` does not support TypeScript 7; 6.0.3 is inside its supported peer range. | TypeScript 7 produced an npm peer-dependency conflict. |
| Use Git-linked feature previews in Vercel; do not use direct deployment API calls. | An earlier API deployment with no explicit target was classified as production. | Direct deployment API calls could repeat the target-classification incident. |
| Keep astronomy calculations as pure TypeScript modules, with published values checked against independent JPL Horizons and USNO services. | The core requires no network calls or rendering imports and can be tested independently. | Hard-coded positions or model-generated reference numbers. |
| Use geometric altitude for position/reference comparisons and expose apparent altitude separately for display. | This preserves independent airless reference comparisons while providing refracted display coordinates. | Comparing refracted values directly to airless ephemerides. |
| Use a single Astronomy Engine EQJ-to-HOR rotation per star frame; omit annual aberration and document it. | It handles Earth orientation consistently and aberration is below display precision. | Per-star frame rotations or silently omitting the correction. |
| Phase 3 is based on `phase-2-astro-core`; later phase branches stack sequentially. | The owner directs stacked feature branches and hand-pushed publication. | Branching every phase from `main`. |
