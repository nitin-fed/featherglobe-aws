# Project conventions

## Git
- Default branch: `main`. It is protected: never commit to it, push to it, or force-push.
- Always branch from an up-to-date `main`: `git checkout main && git pull`, then create the new branch.
- Branch naming: `<type>/<JIRA-KEY>-short-description`, e.g. `feat/KAN-7-active-status-dot`, `fix/KAN-9-login-bug`.
  - Types: `feat`, `fix`, `chore`, `refactor`, `docs`, `test`.
- Commit format: `KAN-7: short summary` (imperative, under 72 characters).
- Stage only the files for the change, by name. Do not use `git add .` or `git add -A`.
- Keep unrelated uncommitted work out of the branch. Stash it first if needed.

## Jira first (required)
- Every change needs a Jira ticket in project KAN before any push.
- Create the ticket first and use its key in the branch name, commit message, and PR title.
- If there is no ticket key, do not push. Ask the user for one or offer to create it.

## Pull requests
- Open PRs against `main` with `gh pr create --base main`.
- PR title: `KAN-7: short summary`.
- PR body: a link to the Jira ticket, what changed, how it was tested, and the attribution line `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
- After the PR is open, comment on the Jira ticket with the PR URL.

## Attribution
- End commit messages with `Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>`.

## Working style
- Run the tests before committing. Fix failures or report them.
- Keep changes minimal and focused on the ticket.
