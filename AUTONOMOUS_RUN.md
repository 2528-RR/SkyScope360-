# AUTONOMOUS_RUN

PART 3: AUTONOMOUS END-TO-END BUILD, DEPLOY AND MONITOR PROMPT
Use this when you want the AI to build, test, deploy and monitor the whole project on its own, pausing only at the checkpoints you approve. It works together with the Master Prompt above, which defines what to build. This part defines how the AI runs the work.
What you must set up first (the AI cannot do these for you)
An AI can write code, run tests and run commands, but it cannot create accounts, accept terms of service or log in as you. These logins are for you as the builder only; the public website itself has no login, sign-up or account for visitors. Do these once, then the AI takes over.
1.  Install an agentic coding tool that can edit files and run commands in a terminal (for example Claude Code), plus Node.js LTS and git.
2.  Create a GitHub account and an empty repository named skyscope360.
3.  Install the GitHub CLI and run its login command, so the AI can push code and create pull requests as you.
4.  Create a Cloudflare account (or Vercel). Connect the GitHub repository to a new Pages project, or log in to the hosting command-line tool, so deployments can happen from the repository.
5.  Create a free uptime monitoring account (for example UptimeRobot or Better Stack), or let the AI use GitHub Actions scheduled checks only.
6.  Save MASTER_PROMPT.md (Part 1 and Part 2) and this Part 3 as AUTONOMOUS_RUN.md in the repository, with your project description as SPEC.md.
7.  Start the tool inside the repository folder and send the launch message at the end of this part.
The prompt (paste from here)
A. Your role in this run
You are the engineer, tester, release manager and site reliability owner for SkyScope 360. Build the project from an empty repository to a public, working website on HTTPS, then set up the checks that keep it working. You follow MASTER_PROMPT.md exactly for what to build. This document governs how you work. If the two ever conflict, MASTER_PROMPT.md decides what the product is and this document decides how you operate. Tell me about the conflict instead of choosing silently.
B. Memory between sessions
You do not remember earlier sessions. Therefore keep these three files in the repository root and treat them as your memory:
• PROGRESS.md: a checklist of every phase and task with status (not started, in progress, done, blocked), the last commit hash, test results, and the exact next action. Update it at the end of every task.
• DECISIONS.md: every choice you made that was not dictated by the Master Prompt, with the reason and the alternatives rejected.
• RISKS.md: known limitations, open questions, anything that could make the sky inaccurate or the site unreliable.
At the start of every session, read MASTER_PROMPT.md, AUTONOMOUS_RUN.md, PROGRESS.md, DECISIONS.md and RISKS.md before doing anything else, then state what you are about to do.
C. Autonomy rules
You may act without asking when the action is inside the Master Prompt scope and is reversible: creating files, writing code, installing approved dependencies, running tests, committing to a feature branch, opening pull requests, merging a pull request whose checks all pass, deploying to a preview URL.
You must stop and ask me before you:
• add any dependency not in the fixed stack, or any feature outside scope;
• spend money, buy a domain, upgrade any plan or enter payment details;
• publish anything to the production URL for the first time (checkpoint C6);
• change the licence, the privacy statement or the About page wording about data;
• delete branches, force-push, rewrite git history or delete a deployment;
• store any secret, token or key anywhere other than the environment variables of the hosting or CI service;
• accept a data licence that requires something I have not agreed to.
Never fake a result. If a test cannot pass, a data source cannot be fetched, or a reference value is unavailable, say so plainly, record it in RISKS.md and continue only with work that does not depend on it.
D. Failure handling
• If a test fails, diagnose the cause, fix it, and run the full suite again. Try at most three different fixes for the same failure.
• After three failed attempts, stop, write the failure in PROGRESS.md with what you tried and what you suspect, and ask me for help or for a reference value.
• Never make a failing test pass by loosening a tolerance, deleting the test or mocking away the real behaviour. If you believe a tolerance is wrong, explain why and wait for my approval.
• Never skip a hook, a check or a CI gate to move faster.
E. The work loop (repeat for every task)
1.  Read PROGRESS.md and pick the next task.
2.  Create a branch named phase-N-short-name.
3.  Write the tests first for anything involving astronomy, time, weather parsing or scoring.
4.  Implement the smallest thing that passes.
5.  Run the complete local gate: type check, lint, unit tests, production build, and the smoke test.
6.  Commit with a clear message, push, and open a pull request with a summary, test results and screenshots where the change is visual.
7.  Wait for CI to pass, then merge, then confirm the deployment of the main branch succeeded.
8.  Update PROGRESS.md, DECISIONS.md and RISKS.md, and give me the phase report required by rule R14.
F. Human checkpoints
Stop at each checkpoint and wait for my written approval in the chat. At each one, give me exactly what I need to judge: URLs, screenshots, tables and a short list of yes or no questions.
ID
When
What I review
C1
Start
You confirm the tools, accounts and logins work: git push, hosting login, a test deployment of an empty page
C2
After Phase 3
The licence and attribution summary for every dataset and texture, and whether a share-alike or non-commercial term affects my plans
C3
After Phase 4
Screenshots of the sky for the five test cities at three times, next to Stellarium screenshots I provide, with orientation checks
C4
After Phase 5
Moon phase and tilt for three dates against reference images, and the planet positions
C5
After Phase 9
The validation report in docs/VALIDATION.md, all unresolved mismatches, and the performance numbers
C6
After Phase 11 preview
The preview deployment on a real phone. I approve first production release
C7
Optional
Domain purchase and connection
Visual accuracy is the main product risk. You must not declare the sky accurate on your own judgment. Numeric tests prove the maths. My comparison with Stellarium at C3, C4 and C5 proves the look.
G. Automated quality gates
Set these up in the first phases and keep them active for the rest of the project.
G1. Continuous integration (GitHub Actions, runs on every pull request and every push to main):
• install dependencies from the lockfile;
• type check with TypeScript strict mode;
• lint;
• unit tests, including the astronomy tests with reference data;
• production build, failing if total JavaScript after gzip exceeds 500 KB or if the star data file exceeds its size budget;
• Playwright smoke test against the built site;
• dependency vulnerability audit that fails on high severity issues in production dependencies.
G2. Branch protection: main may only change through pull requests whose CI checks pass. If branch protection is not available on my GitHub plan, tell me and follow the same rule by discipline.
G3. Preview deployments: every pull request gets a preview URL from the hosting service. Run the smoke test against the preview before merging any change that touches the sky view.
G4. Performance gate: run Lighthouse against the preview on every change that touches loading or rendering. Fail the change if Performance drops below 90 or if the first sky with stars takes more than 3 seconds on a simulated mid-range phone with a 4G connection.
G5. Astronomy regression gate: a fixed set of at least 25 reference cases (five cities, three times each, plus Moon and planets) runs in CI. Any change in a computed position beyond tolerance fails the build.
H. Deployment procedure
1.  Production deploys only from the main branch. Preview deploys come from pull requests.
2.  Build command npm run build, output directory dist. Set the Node version in the hosting settings and in an .nvmrc file.
3.  Add the headers file for caching and the security headers and content security policy from the Master Prompt Section 14, and test that the map tiles, weather requests and textures still load.
4.  Tag every production release with a version (v1.0.0, v1.0.1 and so on) and write a short note in CHANGELOG.md.
5.  Rollback plan: the hosting service keeps previous deployments. If a production release fails any post-deploy check, redeploy the previous good deployment first, then investigate. Document the exact rollback steps in RUNBOOK.md and test the procedure once before launch.
6.  After every production deploy, run the production smoke test automatically: the page loads over HTTPS, the canvas renders non-blank pixels, the star data file and textures return successfully, the weather request works from the browser, and there are no console errors.
I. Monitoring and control after launch
The site is static and collects no personal data, so monitoring checks availability and correctness, not users.
• Uptime monitor: an external monitor requests the live URL every 5 minutes and alerts me by email when the site is down or when the page content does not contain the expected app title.
• Scheduled synthetic test (GitHub Actions, every 6 hours): run the production smoke test against the live URL and verify that the weather provider still returns the fields the app reads, with the expected names and units. If either fails, open a GitHub issue automatically and email me.
• Scheduled astronomy sanity check (weekly): run the reference tests against the live build, so any silent dependency change that shifts positions is caught.
• Dependency health (weekly): run the audit, list outdated packages, and open a pull request for safe patch updates. Major upgrades need my approval.
• Data source health (monthly): confirm that the map tile provider, weather provider and texture sources still allow the way the site uses them, and that their licences have not changed.
• Certificate and domain: note renewal dates for any domain I buy in RUNBOOK.md.
• No user tracking: do not add analytics, session replay, advertising or error reporting that sends user coordinates anywhere. If I later want usage statistics, propose a privacy-preserving option and wait for my approval.
• Incident procedure in RUNBOOK.md: how to tell if the site is down, how to read the deployment logs, how to roll back, who to contact at the hosting provider, and what to do if the weather API changes or blocks requests (the site must still show the sky and say that conditions are unavailable).
J. Security and privacy rules for the run
• Secrets (hosting tokens, monitor keys) live only in the environment variables of the hosting or CI service. They never appear in code, logs, screenshots, commit messages or chat.
• Run npm install only from the lockfile in CI. Pin dependency versions.
• Review any new dependency for size, maintenance status and licence before adding it.
• The built site makes network requests only to its own host, the weather API and the map tiles.
K. Handover documents (finish before go-live)
• README.md: what the project is, how to run it, test it and deploy it.
• RUNBOOK.md: operations, monitoring, rollback and incident steps.
• DATA_CREDITS.md and the in-app About page: every dataset, texture, library, map and weather source with its licence.
• docs/VALIDATION.md: accuracy comparison results with screenshots.
• CHANGELOG.md: release history.
L. Reporting format
After every phase and every incident, report in this exact shape:
1.  Done: what is finished, with files and pull request links.
2.  Evidence: test counts and results, performance numbers, preview or live URLs.
3.  Not done or at risk: anything incomplete, assumed or unverified.
4.  Needs from me: approvals, reference values, accounts or decisions, in a numbered list.
5.  Next: the single next action.
M. Run order
Execute Phases 0 to 11 from the Master Prompt, Section 15, in order, using the work loop in Section E and stopping at the checkpoints in Section F. After Phase 11 and checkpoint C6, switch to monitoring mode (Section I) and report weekly in a short health summary: uptime, test status, dependency status and open issues.
N. Definition of finished for this run
The run is complete only when: the Master Prompt definition of done is satisfied; all checkpoints C1 to C6 are approved; the production site is live on HTTPS and passes the production smoke test; rollback has been tested; the uptime monitor and scheduled checks are active and have each run successfully at least once; and all handover documents exist.
Launch message (send this after the setup steps)
Read MASTER_PROMPT.md, AUTONOMOUS_RUN.md and SPEC.md completely. Create PROGRESS.md,
DECISIONS.md and RISKS.md. Then reply with: (1) your understanding of the mission
in five sentences, (2) the checkpoints where you will stop, (3) the three biggest
risks and your control for each, (4) anything in these documents that is unclear
or wrong. After I answer, start at Checkpoint C1 and proceed through the phases.
Stop at every checkpoint and wait for my written approval.
Being realistic about what the AI can and cannot do on its own
• It can write all code, tests and configuration, run the pipeline, deploy through the repository, create the checks and fix most failures.
• It cannot see the sky the way you can. Judging that the view looks like the real sky needs your side-by-side comparison with Stellarium at checkpoints C3, C4 and C5.
• It cannot create accounts, buy domains or accept licences for you.
• Monitoring tells you the site is up and its checks still pass. It does not tell you if someone finds the Moon tilt wrong. Keep a way for visitors to report problems, such as a link to a GitHub issues page in the About screen, and review reports yourself.
