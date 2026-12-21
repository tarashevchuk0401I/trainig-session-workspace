# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repository is

A Vite + React + TypeScript app scaffold (`src/App.tsx` is still the default Vite template) that has the **Frontend Accelerator** toolset installed on top of it. The actual product goal lives in `frontend-accelerator-onboarding/TASK.md`: build a small workspace where a trainer can view, filter, and create training sessions against a mocked HTTP boundary (no real backend).

This is a training/onboarding exercise repo. The point is not just to produce working code, but to practice a **manual, role-by-role agent workflow** — see "Accelerator workflow" below before jumping straight to implementation.

## Commands

```bash
npm run dev       # start Vite dev server
npm run build      # tsc -b && vite build
npm run lint       # oxlint
npm test           # vitest run (single run, not watch)
npm run preview    # preview a production build
```

- Run a single test file: `npx vitest run src/path/to/file.test.tsx`
- Run tests in watch mode: `npx vitest`
- Test environment is `jsdom` with `src/setupTests.ts` loading `@testing-library/jest-dom/vitest` (configured in `vite.config.ts`).
- Linting is via **oxlint**, not ESLint — config is `.oxlintrc.json` (plugins: react, typescript, oxc). There is no separate type-aware lint step enabled.
- Runtime doctor check for the accelerator toolchain: `node ./toolchain/bin/doctor.mjs --json`.

## Accelerator workflow (read before coding)

This repo is wired for a **manual multi-role workflow**, not single-shot "just implement it" requests:

```
developer selects a role -> isolated agent performs one skill -> agent reports and STOPs -> developer reviews -> developer selects next role
```

Roles are defined as both Claude subagents (`.claude/agents/*.md`, invoked via `.claude/commands/*.md` slash commands) and as skills (`.claude/skills/*/SKILL.md`, mirrored under `.agents/skills/` for Codex). Each role invokes exactly one skill, stays inside its declared tool/path authority, and **must STOP** after reporting rather than auto-chaining into the next role. The canonical role sequence for a task is:

`requirements-analyst -> writing-plans -> coder -> code-reviewer -> verify`

(`architect`, `api-integration`, `ui-designer`, `test-generator`, `debugger`, `browser-verify` are optional, used only when the task needs them.)

Durable artifacts for a task go under `tasks/<task-id>/`: `requirements.md`, `implementation-plan.md`, `review.md`, `verification.md`, `workflow-log.md`. For this repo's current task that's `tasks/training-sessions/`. Each role invocation and developer decision should be logged in that task's `workflow-log.md` (template: `frontend-accelerator-onboarding/workflow-log.template.md`).

When acting as one of these roles (invoked via its slash command/subagent), stay inside that role's authority — e.g. `code-reviewer` and `verify` are read-only/non-repairing, `coder` should not expand scope into architecture or review decisions, and no role should invoke the next role itself. If asked to just "implement the feature" end-to-end outside of this workflow, that's a deliberate departure from how this repo is meant to be used — flag it rather than silently chaining roles.

## Rulesets

Role skills pull layered project guidance from `rulesets/`, read in this order of increasing specificity:

- `rulesets/common/<skill>/` — framework-neutral rules (e.g. `coder/rules/essential-behavior-tests.md`, `architect/rules/frontend-boundaries.md`). Includes vendored `shared/web-interface-guidelines`.
- `rulesets/framework/<skill>/` — React/TS-specific, replaceable if the stack changes. Includes vendored `shared/react-best-practices` and `shared/composition-patterns` (hooks rules, compound components, no `forwardRef` under React 19, avoiding boolean props, etc.).
- `rulesets/project/` — repo-specific rules, currently empty placeholders; populated through normal review, never auto-inferred from source.

Each level may have an `INDEX.md` for task-sensitive routing; rules in a more specific layer specialize but never override skill authority, safety boundaries, or STOP behavior from a less specific layer.

## Toolchain internals

`toolchain/` implements the accelerator's runtime support and is not meant to be hand-edited during normal feature work:

- `toolchain/bin/doctor.mjs` — environment/readiness check (git root, Node version, manifest validity, installed capabilities, hook activation status, existing lint script detection).
- `toolchain/hooks/runtime-hook.mjs` + `toolchain/lib/lint-gate.mjs` — a changed-file lint gate wired into Claude Code hooks (`.claude/settings.json`: `SessionStart`/`PreToolUse`/`PostToolUse`/`Stop`) that tracks files touched during a session and lints them on Stop.
- `toolchain/manifest.json` — declares required/optional external capabilities (`agent-browser` for browser automation, `ctx7` for docs) with pinned versions/integrity hashes.
- `.frontend-accelerator/installation.json` — a checksum manifest of every file the accelerator installer placed in this repo (`.agents/`, `.claude/`, `rulesets/`, `toolchain/`). Treat these paths as generated/managed by the installer rather than freely restructured.
- `.agents/codex-agents.toml` is generated from `.claude/agents/*.md` (regenerate via `npm run sync:agents` if that script exists upstream) — edit the `.claude/agents` source, not the generated TOML.

## Notes

- `frontend-accelerator-onboarding/` contains the training brief for this exercise (`TASK.md` required flow/constraints, `PASS_CRITERIA.md` grading rubric, `README.md` process instructions). Treat its constraints as binding scope: mock data behind a replaceable HTTP boundary, no real backend, no features beyond the required list/filter/create flow until onboarding is complete.
- Do not use anything from a `frontend-accelerator-assessment/` directory if one appears — that belongs to a separate, more advanced assessment track.
