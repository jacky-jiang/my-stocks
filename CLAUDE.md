# CLAUDE.md

## Working Agreement

Before making code changes:

1. Read relevant files first.
2. Explain the intended change briefly.
3. Avoid broad rewrites unless requested.
4. Preserve existing architecture boundaries.
5. Add tests for business logic.

## Project Context

- Framework: react
- Package manager: pnpm
- State manager: zustand
- HTTP client: axios
- Test runner: vitest

## Project Architecture

Allowed dependency direction:

```txt
app → pages → features → shared
```

Do not introduce reverse dependencies.

## Claude Code Behavior

- Prefer small, reviewable diffs.
- Do not reformat unrelated files.
- Do not change package dependencies without explicit approval.
- Do not modify lock files unless dependency changes are requested.
- Do not read or modify .env files.
- Do not introduce new architectural patterns without explaining the reason.
- Use docs/workflows/change-plan.md before substantial edits.

## Review Checklist

Before finishing, verify:

- TypeScript strict mode is respected.
- No forbidden files were modified.
- Tests were added for business logic.
- Loading, error, empty, and success states are handled.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build` pass.
