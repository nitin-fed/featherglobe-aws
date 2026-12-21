---
name: commit-and-pr
description: Ship a finished change in featherglobe-aws. Creates or confirms a Jira KAN ticket first, then branches from main, commits only the changed files, pushes, opens a GitHub PR against main, and comments the PR link on the Jira ticket. Use when the user asks to commit, push, or open a PR.
---

# Commit and open a PR

Follow the rules in CLAUDE.md. These steps run in order. Stop at any failed step and report it.

## 1. Check the change
- Run `git status` and `git diff`. If there are no changes, stop.
- List the files that belong to this change. Leave unrelated files alone.

## 2. Jira ticket first (required)
- Get a KAN ticket key. If the user gives one, use it. Otherwise create a ticket in project KAN (type Task) with a summary and description of the change.
- If no key exists, stop and ask. Never push without a key.

## 3. Branch from main
```bash
git checkout main && git pull
git checkout -b <type>/<KEY>-short-description
```
- Type is `feat`, `fix`, `chore`, `refactor`, `docs`, or `test`.
- If there are unrelated uncommitted changes, stash them first with `git stash push -u`.

## 4. Commit
```bash
git add <file1> <file2> ...        # by name, never git add . or -A
git commit -m "<KEY>: <short summary>" \
  -m "Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>"
```

## 5. Push
```bash
git push -u origin <branch>
```
- Never push to main. Never force-push.

## 6. Open the PR
```bash
gh pr create --base main \
  --title "<KEY>: <short summary>" \
  --body "Jira: <ticket URL>

<what changed and how it was tested>

🤖 Generated with [Claude Code](https://claude.com/claude-code)"
```

## 7. Link the PR on Jira
- Add a comment to the KAN ticket with the PR URL that `gh` printed.

## 8. Report
- Give the user the ticket key, the branch name, and the PR URL.
