# Decisions

| Decision | Reason | Alternatives not chosen |
|---|---|---|
| Use the exact repository URL supplied by the product owner, cloned into `work/SkyScope360` within this workspace. | The current workspace parent is an unrelated, uncommitted repository with existing backend/frontend files and no remote. The supplied GitHub URL resolves to an empty repository. | Reusing the workspace parent would mix this project with unrelated files. |
| Use the autonomous run prompt as the execution contract, with its checkpoints taking precedence for workflow. | The user supplied Part 3 to enable an autonomous end-to-end run and it explicitly requires approval at C1–C7. | Continuing without stopping at checkpoints would conflict with the newly supplied workflow. |