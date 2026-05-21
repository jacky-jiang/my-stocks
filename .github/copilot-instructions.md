# GitHub Copilot Instructions

This project uses:

- vite
- typescript
- tailwind
- axios
- vitest
- react + zustand
- tanstack-query

Follow these rules:

- Use layer-based architecture.
- Respect dependency direction: app → pages → features → shared.
- Put business logic inside `features/*/services`.
- Put reusable utilities inside `shared`.
- Do not call APIs directly from UI-only components.
- Use Axios for REST API calls.
- Normalize API errors.
- Add unit tests for business logic.
- Do not modify forbidden files listed in `docs/forbidden-files.md`.
- Use Conventional Commits for commit messages.
