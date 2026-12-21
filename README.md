# Training Sessions Workspace

A small frontend workspace that lets a trainer view, filter, and create training sessions. Built as a practice exercise for the Frontend Accelerator's manual, role-by-role agent workflow.

## What it does

- Loads training sessions from a mocked HTTP boundary on open.
- Filters the list by status (`All`, `Scheduled`, `Completed`, `Cancelled`).
- Opens a create form to add a new session (title + future date/time), which appears in the list immediately, with no real backend.

Shows a loading state while the request is pending, and a recoverable error state (with "Try again") if it fails.

## Stack

Vite + React 19 + TypeScript, Vitest + React Testing Library for tests, oxlint for linting. No backend — mock data lives behind a replaceable client module at `src/features/sessions/api/sessionsClient.ts`.

## Running it

```bash
npm install
npm run dev        # start the dev server (http://localhost:5173)
```

Other commands:

```bash
npm run build       # type-check and build for production
npm run preview     # preview a production build
npm run lint         # oxlint
npm test            # run the test suite once (vitest run)
npx vitest          # run tests in watch mode
```

## Project structure

```
src/features/sessions/
  api/          mock HTTP boundary (listSessions, createSession)
  model/        types and validation
  hooks/        useSessionsWorkspace — state and data flow
  components/   SessionsWorkspace, SessionsList, SessionsStatusFilter, CreateSessionForm
  __tests__/    behavior-level tests
```

## Accelerator workflow

This repo was built using the Frontend Accelerator's manual role workflow (`requirements-analyst → writing-plans → coder → code-reviewer → verify`). See `tasks/training-sessions/` for the requirements, plan, review, verification, and workflow log produced along the way, and `CLAUDE.md` for how the workflow itself works.
