# Decisions

| Decision | Reason | Alternatives not chosen |
|---|---|---|
| Use the exact repository URL supplied by the product owner, cloned into `work/SkyScope360` within this workspace. | The outer workspace parent is unrelated and uncommitted. | Mixing this project into the parent repository would include unrelated files. |
| Use the autonomous run prompt as the execution contract and pause at C1–C7. | The product owner supplied the checkpoint process and approved C1 before Phase 1. | Skipping checkpoints conflicts with the requested workflow. |
| Pin Vite 8.4.2 and `@vitejs/plugin-react` 6.3.1. | Current npm metadata confirms their Vite 8 peer compatibility and Node requirement. | Floating version ranges could make local and CI builds differ. |
| Pin React 19.3.1, React DOM 19.3.1, Three.js 0.187.0, and astronomy-engine 2.1.19. | These are the fixed Phase 1 product stack; exact versions are captured in the lockfile. | Substituting a different UI, renderer, or astronomy library would require approval. |
| Add `@types/react`, `@types/react-dom`, and `@types/three` for strict TypeScript compilation. | The app imports these JavaScript libraries from TypeScript; Three's package metadata has no bundled type entry, and the React packages need their declarations. | Leaving them out would prevent reliable strict type checking. |
| Keep Phase 1 to a blank Three.js canvas and app title. | Phase 1 asks for the scaffold and a black full-screen canvas; star positions and astronomy are deferred until their tested phases. | Adding unverified sky objects now would violate the tests-before-graphics rule. |
| Use Git-linked feature previews in Vercel, not direct deployment API calls. | The direct file API attempt in C1 was classified as production. | Avoids repeating the production-target hazard. |
| Keep the C1 documentation updates with the Phase 1 local work until GitHub branch write access is available. | C1 docs were local and uncommitted; the GitHub connector cannot create a new branch in this session. | Writing directly to `main` or changing the remote C1 branch would violate the branch workflow. |
