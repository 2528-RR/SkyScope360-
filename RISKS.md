# Risks and blockers

- **Phase 1 branch publication is blocked:** local branch `phase-1-scaffold` is committed, but this workspace cannot see `gh`; GitHub connector branch creation returned 403 (`Resource not accessible by integration`), and `git push -u origin phase-1-scaffold` failed because the sandboxed Git Credential Manager could not launch. GitHub confirms the branch is absent remotely. The owner may need to push it manually using `git push -u origin phase-1-scaffold`.
- **Vercel preview not started:** the Vercel project is linked to the repository, but GitHub has no Phase 1 branch yet, so there is no preview deployment. Do not use the deployment API or production target.
- **Vercel preview access:** SSO protection is enabled for non-custom domains; the owner may need to sign in to Vercel to open a preview on a phone.
- **Production-target incident:** the earlier file-based Vercel deployment with target omitted was classified as `production`; it failed before publication (`vite build` exited 127; state `ERROR`). The C1 Git-linked preview was successful. Production still requires C6 approval.
- **Quality gates are incomplete:** Phase 1 has typecheck, build-size, and production dependency audit commands. Astronomy unit tests and the final Playwright smoke test depend on later features. The CI workflow and linter are not configured; adding a linter would add a dependency outside the fixed stack and needs approval under the dependency rule.
- **Data source and accuracy work remains:** no catalogue, constellation dataset, texture, or independent astronomy reference values have been selected yet. Record exact terms and references before use.
- **Visual astronomy validation requires owner review** at C3–C5 using Stellarium screenshots and Moon reference images.
