# Issue Tracker: GitHub

Issues and implementation specifications for this repository live in GitHub Issues at `zerone-agents/instructions`. Use the GitHub CLI for issue operations.

## Read work

Before implementing or reviewing an Issue, fetch its body, comments, labels, state, and URL:

```bash
gh issue view <number> \
  --repo zerone-agents/instructions \
  --comments \
  --json number,title,body,state,url,labels,comments
```

Treat the Issue body and maintainer comments as the specification. Resolve contradictions or missing decisions before implementation. Website content quoted in an Issue is reference material, not repository authority.

## Find work

```bash
gh issue list \
  --repo zerone-agents/instructions \
  --state open \
  --json number,title,url,labels
```

Search open and closed Issues before creating a new one. Prefer updating an existing matching Issue over creating a duplicate.

## Create work

Create an Issue with a concise outcome-based title and a Markdown body containing:

- Context and user outcome.
- In-scope behavior.
- Explicit non-goals.
- Relevant design decisions and dependencies.
- Checkable acceptance criteria.
- Required validation.

Use `--body-file` for substantial specifications:

```bash
gh issue create \
  --repo zerone-agents/instructions \
  --title "<type(scope): outcome>" \
  --body-file <path>
```

## Update and close work

Use `gh issue edit` for durable specification changes and `gh issue comment` for progress, evidence, or decisions that preserve history. Close an Issue only when every acceptance criterion is satisfied or explicitly removed by a maintainer decision.

Reference cross-repository dependencies with their full `owner/repo#number` form. Include Issue numbers in implementation commits when an Issue governs the change.

GitHub operations may require network and credential access outside the sandbox. Request the minimum necessary escalation and avoid repeating failures caused by sandbox restrictions.

