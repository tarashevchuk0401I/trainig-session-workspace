Code Review — src/features/sessions/ vs. requirements.md / implementation-plan.md

Scope: api/, model/, hooks/, components/, __tests__/ under src/features/sessions/, compared against tasks/training-sessions/requirements.md, tasks/training-sessions/implementation-plan.md, rulesets/common/architect/rules/frontend-boundaries.md, and the applicable rulesets/framework/coder rules (via rulesets/framework/coder/INDEX.md).

Findings (most severe first)

1. [Should-fix] Missing acceptance criterion: no control "opens" the create-session form
- File: src/features/sessions/components/SessionsWorkspace.tsx:25
- Issue: requirements.md acceptance criteria (line 20) states "A control opens a create-session form," mirroring TASK.md's Required User Flow step 3, "open a create form," as a distinct step before step 4, "create a session." The current implementation renders <CreateSessionForm /> unconditionally inside SessionsWorkspace — there is no button, toggle, or any other control that performs an "open" action. The form is simply always present.
- Failure scenario: A user (or evaluator) following the stated flow literally looks for something to click to "open" the create form and finds nothing — the form was never closed to begin with. This specific checkbox in requirements.md cannot be marked satisfied as written.
- Note: implementation-plan.md never explicitly decided this detail one way or the other (its "Preconditions And Confirmed Decisions" section resolves four other open questions but not this one), so this isn't a deliberate, documented departure — it's an unaddressed gap that slipped through from requirements → plan → implementation. None of the three tests in __tests__/SessionsWorkspace.test.tsx exercise an "open" action either, since the form is already present on render.

2. [Lower severity, plausible] No re-entrancy/sequencing guard on the load path — latent stale-response race
- File: src/features/sessions/hooks/useSessionsWorkspace.ts:19-39
- Issue: submitCreate correctly guards against concurrent calls via submittingRef (lines 41-60), but load/reload have no equivalent guard. reload is wired to the error state's "Try again" button (SessionsList.tsx:35-37) and to the mount effect. If reload() fires more than once before earlier listSessions() calls settle — e.g. a user double-clicking "Try again," or React 18 StrictMode's dev-mode double-invoke of the mount effect (the app is wrapped in <StrictMode> in main.tsx) — whichever promise resolves last wins and can silently overwrite a newer result with a stale one.
- Why it matters here specifically: sessionsClient.ts's fixed SIMULATED_DELAY_MS = 300 (line 8) currently makes responses resolve in call order, which masks this today. But the entire point of this module, per the plan's own rationale, is that it's the seam meant to be swapped for a real backend later — at which point response ordering is no longer guaranteed, and this becomes a live bug. rulesets/common/architect/rules/state-and-failure-flow.md explicitly calls for defining "stale-data" behavior at the integration boundary; this boundary currently doesn't.
- Not currently reproducible as a test failure given the fixed delay, so this is reported as a latent architectural gap rather than a reproducible defect today.

3. [Nit, no action required] Dead LoadState member
- File: src/features/sessions/hooks/useSessionsWorkspace.ts:7 and components/SessionsList.tsx:27
- LoadState still includes 'idle', and SessionsList still branches on it, but since loadState is now seeded as 'loading' (line 12) and the hook never transitions back to 'idle', that branch is unreachable. Harmless leftover from the earlier lint fix (set-state-in-effect), not a behavioral issue — flagging only for completeness, no fix needed.

What checks out

- Contracts vs. plan: Session, CreateSessionInput, listSessions/createSession signatures, and validateTitle/validateStartAt signatures all match implementation-plan.md's "Contracts And Dependencies" section exactly.
- Acceptance criteria otherwise met: loading state, recoverable error state + retry, status filter (All plus single-select among the three statuses — matches the explicit decision already recorded in implementation-plan.md's Preconditions section), title length validation (3–80, trimmed), future-date validation, duplicate-submission guard (defense in depth: submittingRef in the hook and disabled/early-return in the form), new session appended to the list without reload, and the mock boundary isolated in api/sessionsClient.ts with no component calling it directly for data (only a type-only import in CreateSessionForm.tsx).
- frontend-boundaries.md: the api/ / model/ / hooks/ / components/ split cleanly separates external integration, domain behavior, wiring, and UI rendering, consistent with the rule; no global abstraction or new library was introduced for this single-caller feature.
- Scope/dependency boundary: no new package.json/package-lock.json entries (verified via git show --stat on the implementing commit), no code outside src/features/sessions/ and the documented App.tsx/App.css edit, no non-goal functionality (no search, multi-filter, pagination, persistence, or detail view) was added.
- Tests: the three tests in __tests__/SessionsWorkspace.test.tsx match the plan's "Essential Tests" section exactly (load→render, filter narrowing, create-success) and satisfy the "at least one behavior-level test covering filtering or creation" criterion by covering both. The plan's "Additional Risk-Based Tests" (validation unit tests, error-state+retry test, duplicate-submit test) were correctly not added, per this task's explicit boundary.

Verdict

NEEDS-CHANGES — one should-fix finding (missing "open create form" control against an explicit, literal acceptance criterion). Everything else reviewed is correct; the race-condition and dead-state items are residual gaps worth tracking but not independently blocking.

Stopping here — no files modified, no other role invoked.
