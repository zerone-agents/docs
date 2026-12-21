# Contributing to Zerone Documentation

Thank you for improving Zerone's documentation. This repository publishes the unified site for Zerone App, Agent Hub, Agent Runtime, and Agent SDK.

## Before you start

1. Find or create a GitHub Issue that defines the outcome and acceptance criteria.
2. Read [`docs/agents/coding-standards.md`](docs/agents/coding-standards.md).
3. Verify technical claims against the current product repository.
4. Keep internal design material outside public Mintlify navigation.

## Make a change

- Maintain matching Simplified Chinese (`zh/`) and English (`en/`) pages. Update both editions together and keep internal links within their locale.
- Use English lowercase kebab-case for paths.
- Add every public page to the corresponding product tab in both `navigation.languages` entries. Keep legacy prefixless redirects pointing to Chinese pages.
- Keep examples runnable and use clearly fake credentials and domains.
- Add links to the relevant Zerone source repository where they help readers verify implementation details.

Repository scripts are the source of truth for setup, preview, formatting, and validation commands. Once the Mintlify project scaffold is present, use the scripts declared by the repository rather than undocumented global commands.

## Validate

Run every relevant repository validation script. Check substantive content against its source repository. Visually review layout-affecting changes on desktop and mobile in light and dark themes.

A pull request is ready when:

- Mintlify configuration and MDX validation pass.
- Internal links and anchors resolve.
- Every changed navigation entry resolves to substantive content.
- Commands and API paths match the current product implementation.
- No internal plans, secrets, private endpoints, or local absolute paths are published.

## Commits and pull requests

Use Conventional Commits, for example:

```text
docs(runtime): explain SSE cancellation
feat(site): add product navigation tabs
fix(hub): correct deployment command
```

Keep commits focused. In the pull request, link the governing Issue, summarize reader-visible changes, and list the validation performed. Include screenshots for visual or navigation changes.

## Licensing and privacy

Submit only material you can share under the [applicable licenses](LICENSE).
Identify adapted material and retain upstream notices. Crop or redact screenshots
before committing them. Check for account names, credentials, private addresses
and customer information. Files excluded from Mintlify can still be read on
GitHub, including earlier revisions.
