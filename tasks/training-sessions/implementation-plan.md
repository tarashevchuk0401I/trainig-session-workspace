# training-sessions: Implementation Plan

Source requirements: `tasks/training-sessions/requirements.md`. Source brief: `frontend-accelerator-onboarding/TASK.md`, `PASS_CRITERIA.md`.

## Current Behavior

`src/App.tsx` renders the unmodified Vite React+TS scaffold: a hero image, framework logos, a `count` state button, and "Explore Vite" / social links sections, styled by `src/App.css`. There is no sessions data, no HTTP/mock client, and no feature code under `src/`. Tests only have the Vitest/RTL/jsdom wiring (`vite.config.ts`, `src/setupTests.ts`); no test files exist yet.

## Intended Behavior

`App` renders a single-page sessions workspace: a status filter (`All` + one status filter control), a list of sessions showing title/status/start date-time with loading and recoverable-error states, and a create-session form (title + future date/time) that adds the created session to the visible list. All session data and request simulation live behind one small client module so the UI never talks to `fetch`/mock data directly.

## Preconditions And Confirmed Decisions

The requirements doc left four narrow choices open and said the next role should resolve them explicitly rather than leave them implicit. Resolving them here so coder has no silent gaps:

- **Status taxonomy**: closed set `scheduled | completed | cancelled`. The filter control is a single-select of `All | Scheduled | Completed | Cancelled` (one status active at a time, matching "an `All` option and one status filter").
- **Mock mechanism**: a hand-rolled in-memory client (`sessionsClient.ts`), not MSW. Rationale: `TASK.md` allows either, the repo has no existing mock mechanism and no HTTP library, and `rulesets/common/coder/rules/typescript-and-project-fit.md` says not to add a dependency without an explicit decision — a plain module satisfies the "replaceable request boundary" requirement without one.
- **Error-state UX**: an inline message plus a "Try again" action that re-runs the same load request. Kept deterministic for testing via a module-level mock rather than random failure injection in the client itself.
- **Date/time input UX**: a native `<input type="datetime-local">`, compared against `new Date()` at submit time for the "future" check — no new date library needed.

These are implementation-level decisions within writing-plans' authority (not an architecture/API-contract question), recorded here so they're visible and overridable rather than silently assumed by coder.

## Ordered File Changes

1. **`src/features/sessions/types.ts`** (new) — `SessionStatus` union and `Session` shape (`id`, `title`, `status`, `startAt` as ISO string). Shared by every other file below.
2. **`src/features/sessions/sessionsClient.ts`** (new) — the replaceable mock HTTP boundary:
   - `listSessions(): Promise<Session[]>` — resolves seeded in-memory sessions after a short simulated delay.
   - `createSession(input: { title: string; startAt: string }): Promise<Session>` — assigns an `id` and `status: 'scheduled'`, appends to the in-memory store, resolves after a simulated delay.
   - No UI code imports anything else from this file; swapping to a real backend later only means rewriting this module's internals.
3. **`src/features/sessions/validation.ts`** (new) — pure functions `validateTitle(raw: string): string | null` (trimmed length 3–80) and `validateStartAt(raw: string): string | null` (must parse and be strictly after `Date.now()`), each returning `null` or a user-facing message. Kept pure and dependency-free so they're cheap to unit test and reusable by the form.
4. **`src/features/sessions/useSessionsWorkspace.ts`** (new) — the one state owner for this feature (per `rulesets/common/architect/rules/state-and-failure-flow.md`, "each state one clear owner"):
   - Load lifecycle: `'idle' | 'loading' | 'error' | 'success'` populated by calling `sessionsClient.listSessions()` on mount, plus a `reload()` used by both the initial load and the error state's "Try again".
   - Derived `filteredSessions` from `sessions` + `statusFilter` (derived, not duplicated state).
   - Create lifecycle: `createStatus: 'idle' | 'submitting' | 'error'`, a `submitCreate(input)` that rejects re-entrancy while `submitting` (satisfies "prevent duplicate submission"), calls `sessionsClient.createSession`, and on success appends the returned session to `sessions`.
   - Depends on steps 1–3.
5. **`src/features/sessions/SessionsStatusFilter.tsx`** + co-located `SessionsStatusFilter.css` (new) — renders the `All`/status control; receives `value`/`onChange` as props, owns no state itself.
6. **`src/features/sessions/SessionsList.tsx`** + `.css` (new) — renders one of: loading indicator, error message + retry button, empty-list message, or the session rows (title, status, formatted start date/time). Pure presentational component driven entirely by props from the hook.
7. **`src/features/sessions/CreateSessionForm.tsx`** + `.css` (new) — title text input + `datetime-local` input + submit button; runs `validation.ts` on submit, shows the first blocking message, disables the submit control while `createStatus === 'submitting'`, calls the `onSubmit` prop (wired to `submitCreate`).
8. **`src/features/sessions/SessionsWorkspace.tsx`** + `.css` (new) — composes `useSessionsWorkspace` with the three components above; this is the only export `App` needs.
9. **`src/App.tsx`** (modify) — replace the scaffold body with `<SessionsWorkspace />`; drop the now-unused `count` state, hero/logo imports, and the "Explore Vite"/social sections. Keep `main.tsx`/`StrictMode` wiring untouched.
10. **`src/App.css`** (modify) — remove the rules that only existed for the removed scaffold markup (`.hero`, `.counter`, `#next-steps`, `#docs`, `#social`, `#spacer`, `.ticks`); this is in-scope cleanup of the file the edited component owns, not an unrelated rewrite. `src/index.css` (root theme tokens, `#root` shell) is unrelated to this feature and is left untouched.
11. **`src/features/sessions/__tests__/SessionsWorkspace.test.tsx`** (new) — the essential behavior test(s); see below. Depends on steps 1–8 existing.

Steps 1–3 have no dependency on each other and can be written in any order; step 4 depends on 1–3; steps 5–7 depend on 1 (types) and can be built in parallel; step 8 depends on 4–7; steps 9–10 depend on 8; step 11 depends on 8.

## Contracts And Dependencies

- `Session = { id: string; title: string; status: 'scheduled' | 'completed' | 'cancelled'; startAt: string /* ISO 8601 */ }`.
- `sessionsClient.listSessions(): Promise<Session[]>` and `sessionsClient.createSession(input: { title: string; startAt: string }): Promise<Session>` are the only two calls the feature makes against the mock boundary; the test suite mocks this module (`vi.mock`) rather than relying on real timers/delays.
- `validateTitle`/`validateStartAt` return `string | null`; `null` means valid. The create form and (optionally) a future server-side check share these.
- No new runtime dependency is added; no existing script, config, or `package.json` entry changes.

## Essential Tests

Required by `tasks/training-sessions/requirements.md` ("at least one automated behavior-level test... covering either the filter flow or the successful-creation flow") and `rulesets/common/coder/rules/essential-behavior-tests.md` ("cover the success path and the most damaging failure/boundary"):

- Render `SessionsWorkspace` with `sessionsClient` mocked to resolve a small fixed list → assert the loading state appears first, then the resolved sessions render with their title/status/start date-time.
- From that rendered state, select the one status filter value → assert only matching sessions remain visible, then switch back to `All` → assert the full list returns.
- Fill the create form with a valid title and a future date/time, submit, with `createSession` mocked to resolve → assert the new session appears in the list and the submit control is not left stuck disabled.

These three can live in one test file/`describe` block sharing a render setup; together they already cover both flows named in the requirement, so no second test file is required to satisfy the essential-test criterion.

## Additional Risk-Based Tests

Not required to pass onboarding, but cheap and high-value if time remains (per `rulesets/common/test-generator/rules/risk-based-tests.md`, "cheapest level that proves the behavior"):

- Unit tests for `validateTitle`/`validateStartAt` boundary cases (2 chars, 3 chars, 80 chars, 81 chars; past vs. future timestamp) — pure functions, no rendering needed.
- `SessionsList` renders the "understandable, recoverable" error state when `listSessions` rejects, and that "Try again" re-invokes the load.
- Submitting the create form twice quickly only results in one `createSession` call (duplicate-submission guard).

## Verification Commands

Existing project scripts only, run from the repository root:

- `npm run lint` — oxlint.
- `npm test` — `vitest run` (single run); or `npx vitest run src/features/sessions/__tests__/SessionsWorkspace.test.tsx` to target just the new test file during development.
- `npm run build` — `tsc -b && vite build`; confirms the TypeScript types in `types.ts`/`sessionsClient.ts`/components hold together.
- `npm run dev` — manual browser pass of list → filter → create, to be recorded in `tasks/training-sessions/workflow-log.md` per the onboarding instructions.

## Risks And Rollback

Low risk: all changes are additive new files under `src/features/sessions/` plus a scoped edit to `App.tsx`/`App.css`; nothing outside this feature is touched, there is no backend, and no dependency or config changes are made. If something regresses, reverting the commit(s) that introduce `src/features/sessions/` and the `App.tsx`/`App.css` edits fully restores current behavior — no feature flag or staged rollout is warranted for an onboarding exercise with no deployment target.

## Revision (Post-Review)

The initial implementation placed all 8 `src/features/sessions/*` files flat in one folder. Code review found this gave no separation between UI rendering, domain logic, external integration, and wiring. The files were reorganized, with no behavior, contract, or test change, into:

- `api/sessionsClient.ts` — external integration (the mock HTTP boundary)
- `model/types.ts`, `model/validation.ts` — domain behavior
- `hooks/useSessionsWorkspace.ts` — application wiring / state ownership
- `components/SessionsStatusFilter.tsx`, `SessionsList.tsx`, `CreateSessionForm.tsx`, `SessionsWorkspace.tsx` (+ co-located `.css`) — UI rendering
- `__tests__/SessionsWorkspace.test.tsx` — unchanged at the feature root

per `rulesets/common/architect/rules/frontend-boundaries.md` ("keep UI rendering, domain behavior, external integration, and application wiring separable"). `npm run lint` and `npm test` both still pass (3/3 tests) after the move.
