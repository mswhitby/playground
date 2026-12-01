# Ms. Whitby's Playground — canonical project handoff

**Updated:** 2026-12-01 (America/Chicago)  
**Canonical project:** `mswhitby/playground`  
**Standing instructions:** [../AGENTS.md](../AGENTS.md)
**Curriculum repository guide:** [CURRICULUM-REPOSITORIES.md](CURRICULUM-REPOSITORIES.md)

This is the **master handoff for the whole platform**, not just the React redesign. Always recheck current GitHub PRs, workflow runs, main branch and deployed site; every SHA and PR status below is a snapshot.

## Current update — 2026-12-01: Signal Relay browser replay verification (draft)

- Continue [draft PR #37](https://github.com/mswhitby/playground/pull/37) in canonical `feature/codingame-sdk-spike-20261201` from `d3927143fdd90ed122ad3a4f66111a891312ff0d`. No changes to React, student content, grades, or site publisher.
- Dedicated CI now launches the pinned SDK using a full JVM classpath, loads its actual local developer viewer in headless Chromium, checks the real game data and rendered canvas colors/position, verifies replay playback, records screenshot/report artifacts, and intercepts external browser requests (known scripts supplied from exact SHA-256-checked copies; system fonts). Upstream SDK server runs only within an ephemeral Actions job using a fixed trusted fixture; its authoring endpoints are not student-safe. Do not expose this server publicly.
- Browser verification is pending until the new CI run finishes; preceding SDK run 46707015577, curated Python integration run 46707015607, and read-only integration run 46707015820 passed. A separate preceding production build 46706777248 failed; do not conflate this spike with production readiness. Existing classroom main `34c23babff1935b8f3eaa49db669b7fa0bb0c59a` remains unchanged.
- Next after successful rendered playback: build a C# developer fixture/learner adapter under the same trusted runner boundary and a student-facing replay interface. Do not merge or deploy without explicit approval.

## Current update — 2026-12-01: CodinGame feasibility and license audit (draft review only)

- Approved direction: explore reusable noncommercial CodinGame infrastructure for original interactive game challenges alongside curated Exercism learning support. See [CODINGAME-SOURCE-AUDIT.md](CODINGAME-SOURCE-AUDIT.md) for initial 26-repository root-license/README/POM scan. Results: 3 repository licenses, 2 asset README notices, 21 unconfirmed; no wholesale game imports.
- Canonical [draft PR #37](https://github.com/mswhitby/playground/pull/37), branch `feature/codingame-sdk-spike-20261201` is based on the current Exercism integration review branch at `a6009e1c3abc0aba67c12df2110fe67bed8e1752`. New isolated `experiments/codingame-signal-relay/` developer spike pins SDK 4.6.0, supplies original game rules, geometric viewer, fixed trusted Java agent, five rules tests, one SDK replay smoke test and separate least-privilege CI. No student-code execution, no production/isolated-site publish, no React/student data, curriculum or grading changes.
- Verification: local POM XML parsed successfully; GitHub Actions [SDK run 46706777505](https://github.com/mswhitby/playground/actions/runs/46706777505) succeeded on code commit `781beee7000e5039e03e22cfe8c23fd35b71886b`: JDK 17/Maven compilation, 5 rules tests and 1 real SDK simulation test passed (6/6, zero failures/errors/skips); simulation asserted win and multiple replay frames. Local viewer browser rendering is not yet manually verified. Broader inherited CI was still running when last checked. Prior Exercism tested and deployed commits remain pinned.
- Next: manually inspect local replay, then build C# learner adapter and isolated React Solve/Learn viewer after review. Preserve verified grading boundary and avoid using in-JVM runner for untrusted student code. Do not merge or deploy without explicit approval.

## Current update — 2026-11-30: curated curriculum integration pilot

- **Approved direction:** Curate openly licensed content from multiple providers, starting with Exercism, rather than replacing existing course records or writing every lesson from scratch. External learning support is optional; no video copies or runtime upstream dependency.
- **Source authoring:** [CS1 draft PR #6](https://github.com/mswhitby/computer-science-1/pull/6), SHA `69082dfaad79db669b114c67a83a10cb49f595fd`, provides the pinned Python importer with MIT notices and reviewed public examples. Upstream SHA `479f11b44b02337b0413e805b948491c2179615a`.
- **Interface:** [React draft PR #17](https://github.com/mswhitby/playground-react/pull/17), SHA `e6954717892e977d7f221cabacff1ea82fa1d8c0`, adds provider-neutral source/link fields, Solve/Learn tabs, seven supplemental concept lessons and one challenge, via the existing local Python checker. Pilot lessons use a separate supplemental shelf and shared practice workspace; original course progress denominator and 24 original challenge contracts remain unchanged.
- **Canonical integration:** Branch `feature/exercism-curated-integration-20261130` stacked on Playground #35. New isolated workflow pins the two review commits, packages the original catalog separately, generates the optional pilot artifact, runs reference/public-check and UI regression checks, and builds a review artifact. No production release is authorized; teacher approved isolated integration publication on 2026-11-30.
- **Verification:** Prior React #16 workflow and isolated canonical #35 workflow succeeded; separate prior canonical production build failed. Pilot CI [run 46532604356](https://github.com/mswhitby/playground/actions/runs/46532604356) succeeded: 8 activities, 61 CPython reference checks, 100 React tests, 9 adapter tests and browser smoke passed; review artifact generated. Production build run 46532604049 failed at redesigned Chromium workspaces. No authenticated student or district-device testing. Submit remains disabled, pilot points are zero, no grades/assignments/student records are written.
- **Isolated publication:** Classroom main commit `9817afc82e80abcf83138119017ed02e9ec7be07` pins the verified pilot commits and preserves `external-practice.json` across CS1-only refreshes. [Publisher run 46534481373](https://github.com/mswhitby/classroom/actions/runs/46534481373) succeeded, including the staged browser smoke and isolated publication. Generated classroom commit `34c23babff1935b8f3eaa49db669b7fa0bb0c59a` changes only the integration entry, asset and supplemental JSON (8 activities, 61 checks). [Pages deployment 46534618023](https://github.com/mswhitby/classroom/actions/runs/46534618023) succeeded. Curriculum refresh run 46534481494 also succeeded. Public URL is https://www.mswhitby.com/playground/integration/; district-device/manual authenticated review remains outstanding. No app PR merged. 
- **Next:** Review the isolated integration URL on teacher and district devices after publication is verified; investigate the separate production Chromium failure before any production release. Keep actual source/license metadata and independently validated server grading contracts before expanding to graded or multi-language activities.

## Current update — 2026-11-17: CS1 Python challenge continuity in isolated React integration

- **Priority from teacher:** Defer teacher-only solutions. Prioritize preserving instruction continuity for existing Computer Science I students before enabling official submissions, assignments, or integrating other languages.
- **Source of truth:** Original `mswhitby/computer-science-1/challenges/` and its published `docs/challenges/data-*.js` already provide **24 authentic Python challenges (255 published assignment points)**. Canonical `scripts/package-python.mjs` already publishes them into `data/computer-science-1/course.json`; the isolated classroom integration site has the same 24 original IDs. The private `mswhitby/challenges` shared multi-language bank remains a separate, not-yet-live source and must not replace this proven Python material.
- **React review PR:** Open draft [`mswhitby/playground-react#16`](https://github.com/mswhitby/playground-react/pull/16), branch `feature/cs1-python-challenge-bank-20261117` stacked on React #15. Feature-flagged only for the isolated `/playground/integration/` build: enables one universal Challenge Bank page, Python-only notice, stable deep links, search/topic/difficulty/course filters and original published Python starter/public examples with browser Run/Check. Uses a student-safe field allowlist; no hidden tests, protected solutions, student mutations or official grade awarding.
- **Draft and score preservation:** Retain original `challenge:<id>` identities for verified historical grades and `cs1:challenges:2026-10-26:draft:<id>` browser draft keys; do not overwrite student work or change published activity IDs. The existing GitHub challenge grading/submission procedure remains authoritative until the secure React Submit flow is completed.
- **Verification:** React PR #16 CI [run 44165538956](https://github.com/mswhitby/playground-react/actions/runs/44165538956) passed 98 tests and build at tested code SHA `351a91fa40dba069906caa1a99f72ace082b0e89`. `mswhitby/classroom/.github/workflows/publish-react-cs1-integration.yml` now pins that SHA; publisher [run 44165774089](https://github.com/mswhitby/classroom/actions/runs/44165774089) passed and validated 24 source challenge contracts. Final [GitHub Pages deployment run 44165863348](https://github.com/mswhitby/classroom/actions/runs/44165863348) succeeded. Authenticated browser/school-device testing has not been performed.
- **Next practical action:** Open `https://www.mswhitby.com/playground/integration/#/challenges` and verify real 24-card catalog, deep links, 3+ difficulty filters, Run/Check on representative function/dictionary/list challenges, draft persistence, and no unexpected API writes. Then connect verified Submit/grading and assignment targeting; defer teacher solutions until after CS1 student continuity works end-to-end. Do not merge review PRs or deploy production `/playground/` without approval.

## Current update — 2026-11-16: isolated React CS1 production integration (read-only)

- **Source:** Open draft [Playground PR #34](https://github.com/mswhitby/playground/pull/34) (`feature/react-cs1-readonly-integration-20261116`) and stacked [React PR #14](https://github.com/mswhitby/playground-react/pull/14) (`feature/cs1-readonly-production-bridge-20261116`). Neither is merged. The separate all-course React UI preview and the existing live app remain untouched.
- **Integration:** The canonical GET-only account reader is `public/integration/account-bridge.js`, bundled through `frontend/integration-readonly.js`. It reads an existing signed-in session from the same origin without refreshing it, verifies identity with Auth GET and fetches only that user's existing CS1 submission/verified grade metadata through RLS-protected REST GETs. No Supabase client auto-sync, classroom activity tracking, submission, teacher RPC, or background write is mounted.
- **Scoring:** Highest valid verified graded score per activity (even archived IDs); weekly credit is positive increases by the **submission week in America/Chicago**, as in the existing SQL teacher weekly points logic. Client checks never earn verified points.
- **React scope:** Integration-only build flag limits navigation to CS1 lessons and Grades. Real teacher/admin/journals/challenges remain disabled, manual Mark Complete does not fabricate a grade, Python Run/Check remains practice-only, and Submit is disabled.
- **Checks:** Canonical isolated integration [CI 43917176024](https://github.com/mswhitby/playground/actions/runs/43917176024) and full [Build 43917175934](https://github.com/mswhitby/playground/actions/runs/43917175934) passed for tested code SHA `2f86b24bd097172be23d535b343bc4fd0a8f6172`. React [CI 43917034641](https://github.com/mswhitby/playground-react/actions/runs/43917034641) passed; isolated publisher [43917588077](https://github.com/mswhitby/classroom/actions/runs/43917588077) passed, pinning vetted code under `/playground/integration/`. Published classroom bundle was inspected and has no POST/session-refresh routines. Latest GitHub Pages delivery still requires verification.
- **Release guard:** A signed-in authorized test account has not yet completed a manual browser comparison of grades/RLS with the current live app. This is a **read-only staging milestone**, not a fully integrated submission system or approval to replace production. The previous superseded CS1 staging publisher was retired to avoid stale re-publication.
- **Next:** Confirm the final Pages deployment and signed-in grade/history, cross-account isolation and school-network checks, then design a separate opt-in staging submission adapter with no production student writes. See [REACT-CS1-INTEGRATION.md](REACT-CS1-INTEGRATION.md).

## Current update — 2026-11-13: Test Prep expansion (staged, React preview only)

- **Architecture:** Test Prep is the intended top-level public area for existing TSI Math plus ASVAB, SAT and ACT. Keep the published `tsi-math` course ID and direct URLs unchanged; do not delete/recreate its 20-day curriculum, diagnostic work or existing learning history. A repository rename from `mswhitby/TSI` to `mswhitby/test-prep` is proposed, **not yet performed**.
- **React design lab:** [draft PR #11](https://github.com/mswhitby/playground-react/pull/11) from branch `feature/test-prep-hub-20261113`, stacked on open PR #10. A Test Prep home card and hub link to the existing TSI course; original ASVAB/SAT/ACT samples cover 10 subject topics/20 formative MCQs with explanations and browser-only practice progress. New test-prep lesson pages are custom practice UI, not coding lessons; 75/75 React tests and build passed in [CI run 43504385667](https://github.com/mswhitby/playground-react/actions/runs/43504385667). These are not official items, tests or scaled scores.
- **TSI source repo:** [draft PR #3](https://github.com/mswhitby/TSI/pull/3), branch `feature/test-prep-curriculum-20261113`, adds `test-prep.json`, new exam `track.json` files, a catalog validator and a rename/migration plan. Existing `course.json`, 20-day TSI assets and scripts remain unchanged. TSI validation including the newly added Test Prep catalog check passed [CI run 43504449529](https://github.com/mswhitby/TSI/actions/runs/43504449529). This is **not** a completed test-prep migration or a new GitHub repository.
- **Hosted preview:** `mswhitby/classroom/.github/workflows/publish-react-cs1-preview.yml` now pins React SHA `710a71b25e1bdb75614168890e3d5d7d021ac124` for `https://www.mswhitby.com/playground/preview/`. Preview publisher [run 43504615471](https://github.com/mswhitby/classroom/actions/runs/43504615471) succeeded; subsequent [GitHub Pages deployment run 43504672618](https://github.com/mswhitby/classroom/actions/runs/43504672618) also succeeded. This workflow only updates isolated `/playground/preview` files, **not production** `/playground/`.
- **Next:** (1) review preview with the other teacher, (2) migrate TSI and new exam catalogs into the shared source/packager with ID compatibility and student-safe filtering, (3) complete TSI 20-day differentiated content, (4) update all CI and provenance references and rename TSI repo only after dependencies are verified and approval is given. Do not merge draft PRs automatically or treat browser demo quiz attempts as verified grades.

## Curriculum authoring — now documented

The canonical [curriculum repository guide](CURRICULUM-REPOSITORIES.md) records each source repository's authoring files, manifest format, build integration, private/public content boundary, validators and release workflow. **Read it before editing course lessons or challenges.** Do not update generated copies in `classroom` or React snapshots as the primary source. The guide was verified against the current course repository trees and manifest/README contents on 2026-11-06. No curriculum or student data was changed as part of this documentation work.

## Source of truth and deployment map

| Purpose | Repo | What belongs there |
| --- | --- | --- |
| **Real app / central project** | `mswhitby/playground` | Shared frontend, backend/identity integration, authenticated teacher/student dashboard, grades and points, schema migrations, grading, build and tests |
| **Real website / published artifacts** | `mswhitby/classroom` | Serves **`https://www.mswhitby.com/playground/`** by publishing built `playground/dist/` artifacts. It is **not** a second application source repo |
| **Temporary frontend design lab** | `mswhitby/playground-react` | React UI experiments, prototypes and sample data; previews at **`https://www.mswhitby.com/playground/preview/`** |
| **Content authoring** | `computer-science-1`, `game-programming`, `mobile-app-dev`, `uil`, `TSI` | Curriculum lesson Markdown, published activity metadata, course-specific contracts. Some shared challenge solutions and tests reside in private repositories |

**Important:** `playground-react` changes do not automatically become production features. The long-term goal is to migrate accepted React frontend designs **into the central `playground` repo while retaining its existing auth, grading, student history, course runtimes and submission systems**. Do not deploy prototype mock data to real students.

## Production today

- Real app source `mswhitby/playground`, built and published at `/playground/` using `mswhitby/classroom`.
- Production currently includes GitHub sign-in, Supabase PKCE account synchronization, classroom/teacher-scoped APIs, stored hand-ins and grades, weekly verified point calculations and real curriculum. Read `public/account*.js`, `public/account*.mjs`, `public/classroom-client.mjs`, `public/teacher-*.mjs`, `public/classroom-page.mjs` and `supabase/migrations/` before proposing a new auth/roster system.
- The `.github/workflows/build.yml` build checks out course repos, tests contracts, database access, student pages and runtimes, then uploads the combined `playground-site` artifact. `classroom/playground/` is a deployment destination, not source to edit for permanent product features.
- Computer Science I has 10 units and 40 authentic lessons in the redesigned content bundle. Production preserves original lesson IDs, grade history and archived lessons; `docs/python-curriculum-archiving.md` governs archiving and point preservation.
- At the time of this handoff, **no open PRs were returned by GitHub for `mswhitby/playground`**. Verify when starting a new task.

## Frontend React redesign — current work

- **Repo:** `mswhitby/playground-react`. **PR #10**: `https://github.com/mswhitby/playground-react/pull/10`, branch `course-accents-editor-teacher-catalog`. **OPEN, not merged** at the time recorded here.
- Latest React PR #10 commit at documentation time: `a98b2066c570efdc41c4763d2cf267f5a04bd911` (includes a React-local `AGENTS.md` and handoff). Confirm the actual PR head before editing; further commits may have landed.
- PR #9 (original published CS1 data, original unit/lesson titles/IDs and legacy links) **was merged to React `main`**, not production `playground/main`.
- React site at `https://www.mswhitby.com/playground/preview/` is published through `mswhitby/classroom/.github/workflows/publish-react-cs1-preview.yml`, which **pins an exact React commit** and copies React entry/assets without deleting other journal/challenge standalone previews.
- PR #10 preview last verified by GitHub Actions: React tests + build succeeded at run `42311186343`; preview publisher succeeded at run `42311348962`; Pages build/deploy succeeded at run `42311397738`. Reverify on later commits.
- Real CS1 **public** curriculum is integrated in the React preview (10 units, 40 lessons, original Markdown, hints, starter code, published examples, Python Run and browser-only public Check). Other courses still use mock datasets.
- UI decisions: students can customize each course color; no global red/purple accent selector. The lesson-number backgrounds keep course color even when an item is complete/assigned/overdue. Status badge/dot colors: green=complete, amber=assigned, red=overdue. The sidebar green dot, overview lesson card and preview progress are synchronized, but **manual completion is visual-only**.
- Solve and Learn tabs; numbered or titled Markdown step pagination; plain course-colored chevron Prev/Next links, previous/next lesson names, hidden at boundaries; brighter yellow inline code. Bundled CodeMirror editor with highlighting, auto-pairs, local completion and resizable console.
- Teacher Dashboard: current public CS1 catalog (units, names, published points, starters) plus **browser-local demonstration** of assigning to an entire section or selected fictional students, due dates, override points, remove/edit assignments. These are **not live assignments**.
- React **Solution** tab is deliberately locked—do not serve private answer keys in public JS.
- Accounts moved out of class-specific Teacher Dashboard to a separate **Admin Dashboard mock**. Section setup button sits next to section selector. Neither the demo Admin Dashboard nor mock teacher roster is authenticated live student data.

## NEXT — priority workflow

1. **Review React PR #10** and confirm desired teacher controls, course colors, editor and navigation. Do **not** automatically merge or replace production until user approves.
2. **Integrate the accepted frontend changes into `mswhitby/playground`**, which owns the real product. Use the React preview for UX reference, not as a separate permanent backend or replacement for existing production. Preserve route IDs, archived history and points earned.
3. Connect React-based teacher/admin screens to the **existing production GitHub/Supabase login and permissioned teacher/class RPCs**; verify ownership, membership and role guards from actual SQL. GitHub login **alone** is not sufficient to authorize teacher/admin data.
4. Use authorized backend endpoints to fetch real students, class rosters, historical grades and weekly points. Replace sample assignment editor with real, class-scoped assignment writes; verify whether current schema supports **whole-class vs selected-student targeting, due dates and point overrides** before writing migrations. Keep test mode separate from live data.
5. Build **teacher-only** solution retrieval behind server authentication/authorization, without exposing answer keys or hidden tests in static assets. Apply real role checks before showing Admin Accounts.
6. Keep `docs/HANDOFF.md` in **this production repo** current after every major development session, including frontend-lab work; update the React-local handoff as a pointer/secondary record when its code changes.

## Design and safety constraints

- User's courses: CS1 Python, Game Programming & Design (Unity/C#), Mobile App & Web, Capstone, UIL, and TSI. Only real CS1 is loaded in the current React preview; don't mistake demo content for production reality.
- Real progress comes from **verified earned points**; never convert a prototype `Mark complete` click to a real grade or overwrite existing scoring/submissions. Weekly points are positive score improvements measured in **America/Chicago**.
- Existing course lesson IDs are permanent. Archives retain original names/content, available points and historical scores. Preserve old bookmarks.
- Keep teacher information scoped to authorized sections; never expose student personal information, Sheets tokens, privileged Supabase secrets, hidden tests or private solutions in public GitHub/static assets.
- Production should remain at `https://www.mswhitby.com/playground/`; the React test build remains at `https://www.mswhitby.com/playground/preview/`.
- User prefers **copyable raw URLs in fenced code blocks** when sharing preview and GitHub links from a phone.
- Deployments and merges require explicit consent; verify CI and website deployment before reporting them complete.

## Key paths

**Main `playground` repo:** `.github/workflows/build.yml`, `public/` (production app, auth, teacher/student views), `frontend/` (shared UI), `grading/`, `supabase/migrations/`, `scripts/build.py`, `tests/`, `docs/python-curriculum-archiving.md`.

**React design lab:** `AGENTS.md`, `docs/HANDOFF.md` (secondary), `src/data/liveCs1/`, `src/components/course/`, `src/components/teacher/TeacherCurriculum.jsx`, `src/pages/{TeacherDashboard,AdminDashboard}.jsx`, `src/lib/previewAssignments.js`.

**Classroom publisher:** `.github/workflows/publish-react-cs1-preview.yml` (React preview), `playground/` (production build files).

## Always update this file when work changes

Write: date, owning repo and branch, approved decision, exact open/merged PR state, tests performed and outcome, deployment verified or not, mock vs real data boundary, then a **specific next step**. Do not merely update a React-specific handoff and leave the canonical product handoff stale.

For a new ChatGPT conversation, ask: **"Read `AGENTS.md` and `docs/HANDOFF.md` from `mswhitby/playground/main`, verify open PRs and deployed previews, and continue our Playground work."**

## TSI 20-day existing-UI integration (in progress, 2026-11-06)

PR #27 (`tsi-20-day-existing-ui`) adds a 20-day schedule view and four interactive draft strand lessons under the existing `#/course/tsi-math/study` route. Existing five-day IDs and local practice results are retained. `scripts/package_tsi.py` copies the new plan, locator profiles, lesson Markdown and answer explanations when `--tsi-source` is provided. `public/app.js` bumps the TSI module cache version. **Not yet tested or deployed.** Next: verify build/browser tests, update the classroom workflow to check out TSI and build from the verified Playground commit, then verify production; the schedule is not a complete 20-day authored curriculum. Longer-term direction: independent curriculum bundle deployment without duplicating the shared app.

## TSI replacement (2026-11-06)

Branch `tsi-clean-replacement` replaces the TSI-only UI and package with the 20-day plan, 81-code strand placement, and a new 12-item four-strand free-response diagnostic. No old TSI browser demo data, UI, or lessons are retained in the new experience. Four authored draft strand lessons provide multiple-choice practice; other scheduled days and all level-specific content remain incomplete and are explicitly labeled. No TSI database or real student records exist. This is **not** a completed 20-day curriculum; do not describe it as such. Tests and production publication must be verified before marking complete. Next: author differentiated Learn/Practice/Simulation content for each day/level, teacher integration, and independent TSI-only deployment.

## TSI-only production publishing status (2026-11-06)

PR #28 merged as `58f31c5269235dfab09681659845f8e54c53a104`. The latest PR build/browser smoke run #42337543949 passed, including free-response diagnostic, 20-day schedule, MC practice, and draft simulation navigation. `mswhitby/classroom/.github/workflows/publish-tsi-curriculum.yml` publishes only `playground/data/tsi-math/`, `playground/tsi.mjs`, and the shared `playground/app.js` module version; coding course repositories and published course folders are untouched. The TSI-only publish run #42337653352 succeeded; GitHub Pages final deployment must be verified separately. The 20-day outline is NOT a completed 20-day curriculum: only four draft strand practices and a 16-item draft simulation are authored, and level-specific lesson content remains to be developed. TSI student records and earned points do not exist in a database.
