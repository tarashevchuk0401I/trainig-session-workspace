# training-sessions: Trainer Sessions Workspace

## Goal

Let a trainer open the workspace, see training sessions loaded from a mocked API, filter them by status, and create a new session that then appears in the list — as the required practice flow for the Frontend Accelerator onboarding exercise.

## Users And Outcome

- **User**: a trainer managing their own training sessions.
- **Outcome**: the trainer can see what sessions exist, narrow the list to one status, and add a new session without leaving the page, with clear feedback while a request is pending or if it fails.

Source: `frontend-accelerator-onboarding/TASK.md` (Objective, Required User Flow, Required Behavior). Pass criteria: `frontend-accelerator-onboarding/PASS_CRITERIA.md`.

## Acceptance Criteria

- [ ] On load, the workspace requests sessions from a mocked HTTP boundary and, once resolved, lists each session's title, status, and start date/time.
- [ ] While the sessions request is pending, a loading state is shown in place of the list.
- [ ] If the sessions request fails, one understandable, recoverable error state is shown (the user can tell what happened and is not left with a silent failure or a crash).
- [ ] A filter control offers `All` plus exactly one status filter; selecting the status narrows the visible list to sessions with that status; `All` shows every loaded session.
- [ ] A control opens a create-session form.
- [ ] Submitting the create form with a title that, once trimmed, is shorter than 3 or longer than 80 characters is blocked and shows a useful validation message.
- [ ] Submitting the create form with a date/time that is not in the future is blocked and shows a useful validation message.
- [ ] While a create submission is pending, repeat submission (e.g., double-click/double-submit) is prevented.
- [ ] On successful creation, the new session appears in the visible sessions list (title, status, start date/time) without a full page reload.
- [ ] Mock session data and requests sit behind an HTTP client or equivalent boundary that could later be swapped for a real backend, rather than being inlined ad hoc into UI components.
- [ ] At least one automated behavior-level test exists and passes under the repository's existing test command (`npm test`), covering either the filter flow or the successful-creation flow.
- [ ] The application starts via a documented repository command, and the list → filter → create flow has been manually exercised in a browser with the actual observation recorded.

## Constraints

- Use the repository's existing framework, package manager, scripts, and test stack (Vite + React 19 + TypeScript, npm scripts, Vitest + React Testing Library) — do not introduce a different stack.
- Do not implement a real backend; keep the mock boundary client-side.
- Do not rewrite unrelated code or configuration (e.g. leave the unrelated default Vite scaffold content alone except where the new feature needs to replace it).
- Do not add product scope beyond the required flow until onboarding is complete.
- Report incomplete or unverified behavior honestly rather than claiming an unperformed check.

## Non-Goals

Explicitly out of scope for this task (per `TASK.md`):

- Session detail views, drawers, or deep links.
- Search or multiple simultaneous filters.
- Pagination.
- A complete/contract-tested mock API or full scenario matrix.
- Desktop/mobile screenshot sets or a full responsive pass.
- Exhaustive accessibility validation.
- Full test coverage (beyond the one required behavior-level test).
- CI, deployment, or a public URL.
- Strict TypeScript `strict` migration or unrelated refactoring.

## Facts

- `src/App.tsx` is still the unmodified Vite React+TS scaffold (counter demo) — no sessions feature exists yet.
- No HTTP client, mock library, or mocking setup (e.g. MSW) is present in `package.json` or `src/` — the mock boundary described in `TASK.md` does not yet exist in this repo, so there is no "existing mock mechanism" to reuse.
- Test tooling is already wired: `vitest` + `jsdom` + `@testing-library/react` + `@testing-library/user-event` + `@testing-library/jest-dom` (`src/setupTests.ts`, `vite.config.ts`). `npm test` runs `vitest run` (single run).
- Lint is `oxlint` (`npm run lint`), not ESLint.
- No design system, UI library, or component library is installed.

## Assumptions

- A minimal closed set of statuses is enough to satisfy "filter sessions by one status" (e.g. something like Scheduled / Completed / Cancelled) — the exact taxonomy is a data-modeling detail, not a requirements blocker, and can be fixed during planning/implementation.
- A session's minimal shape is `{ id, title, status, startAt }`; no other fields (duration, trainer, location, etc.) are required by the stated flow.
- Since no existing mock mechanism exists, the implementer may choose either a hand-rolled fake HTTP client (in-memory data + simulated latency/failure) or MSW — `TASK.md` explicitly allows either; this is an architecture/implementation choice, not something this document decides.
- "Future" means strictly after the moment of submission, compared on the client.
- The created session only needs to be visible in the current in-memory session/list; no persistence across page reload is implied by the required flow.
- The status filter is single-select (`All` or exactly one status at a time), matching the singular "one status filter" wording.

## Open Questions

1. Exact status taxonomy/labels for a training session are undefined in `TASK.md` — confirm if a specific set is required, otherwise the assumption above stands.
2. Choice of mock mechanism (hand-rolled client vs MSW) is left open by `TASK.md`; this is an architecture/implementation decision, not a requirements gap, but should be made explicitly during planning rather than defaulted silently.
3. Exact UX for the error-state (e.g. a retry action vs. instructions to reload) is unspecified beyond "understandable, recoverable" — a UI decision, not a requirements blocker.
4. Exact input UX for date/time (native `datetime-local` input vs. separate date + time fields) is unspecified — a UI decision, not a requirements blocker.

None of the open questions block moving to planning; they are narrow implementation/UI/architecture decisions that the next roles can resolve, confirmed with the developer as needed.

## Readiness

Ready for `writing-plans`. The required flow, states, and constraints are fully specified by `TASK.md`/`PASS_CRITERIA.md`; remaining open questions are narrow data-shape/UX/architecture choices, not missing product requirements. No `brainstorm` or specialist round is required before planning, though `writing-plans` (or the developer) should pick explicit answers to the open questions above and record them rather than leaving them implicit.
