Work on Jira issue $ARGUMENTS end to end:

1. Use the Atlassian MCP to fetch issue $ARGUMENTS (summary, description, acceptance criteria).
2. Summarize the task back to me in 3 bullets.
3. git checkout main && git pull, then create a branch per CLAUDE.md naming rules.
4. Implement the change. Keep it minimal and focused on the ticket.
5. Run the tests. If they fail, fix them before continuing.
6. Commit with message "$ARGUMENTS: <summary>".
7. git push -u origin <branch>.
8. Create a PR with `git pr create`:
   - Title: "$ARGUMENTS: <issue summary>"
   - Body: what changed, how it was tested, and a link to the Jira issue.
9. Add a comment on the Jira issue with the PR link, and move it to "In Review".
10. Report the PR URL to me.
