# Coding Standards

These standards apply to the Zerone unified documentation site and are the Standards source for code review.

## Sources of truth

- Product repositories are authoritative for commands, APIs, configuration, versions, and runtime behavior.
- `docs.json` is authoritative for public navigation and site configuration.
- Repository scripts are authoritative for executable validation commands.
- Approved files under `docs/superpowers/specs/` or linked GitHub Issues define feature scope.

Verify drift-prone facts against the relevant product repository in the same change. When a source is ambiguous, resolve the ambiguity before publishing the claim.

## Public content boundary

Publish user-facing documentation for Zerone App, Agent Hub, Agent Runtime, and Agent SDK. Keep internal plans, design specs, issue-tracker instructions, credentials, private endpoints, local machine paths, and operational secrets outside the Mintlify surface.

Every public page must be reachable through `docs.json` navigation or an intentional link. Every navigation entry must resolve to substantive content.

## Language and terminology

- Maintain matching Simplified Chinese and English editions under `zh/` and `en/`. Translate full content, including headings, image descriptions, and examples, while preserving API names and technical behavior. Shared Chinese screenshots may be reused with an English explanation.
- Keep product names and domain terms consistent: Agent Hub, Agent Runtime, Agent SDK, Agent, Runtime, Session, Run, Tool, Skill, and Provider.
- Define a specialized term on first use.
- Use English lowercase kebab-case for routes, directories, and MDX file names.
- Use a locale prefix followed by stable product paths: `/{locale}/app/`, `/{locale}/hub/`, `/{locale}/runtime/`, and `/{locale}/sdk/`.
- Use `/{locale}/guides/` for homepage orientation, cross-product getting-started paths, and task scenarios. Keep internal links in the current language. Link to product documentation for configuration details instead of duplicating them.

Prefer task-oriented headings and direct explanations. Reference pages should be precise; marketing claims require evidence and do not substitute for behavior descriptions.

When the active product tab or page context already identifies the subject, omit
the repeated product name from sidebar labels, page titles, and section headings.
Use “产品介绍”, “快速开始”, “配置”, and “架构” within a product section. Apply this
rule consistently across products and new pages. Keep names when distinguishing
another product or a domain object (for example, “SDK 集成” or “管理 Agent”).

Use one topic per navigation item and page. Split independent concepts such as
Tool and Skill, Agent and Query, or Skill and Subagent into separate pages.
Avoid “X 与 Y” combined titles; use a precise umbrella title only when the content
is one cohesive topic, such as “响应模式” or “Run 生命周期”.

## MDX pages

Every navigated MDX page must have valid frontmatter with a clear `title` and a useful `description`. Titles may repeat across product sections when their context distinguishes them; routes must remain unique. Add other metadata only when the page behavior requires it.

Structure pages so readers can act:

1. State the outcome or concept.
2. List prerequisites when they exist.
3. Present the shortest verified path.
4. Explain consequential behavior and failure modes.
5. Link to the next relevant task or reference.

Code examples must be copyable, syntactically complete for their stated purpose, and explicit about the required working directory or environment. Use fenced code blocks with a language identifier. Never publish placeholders such as `TODO`, `TBD`, fake success output, or unexplained ellipses in runnable examples.

Use relative links for pages and assets within this repository. Use canonical HTTPS links for external repositories and specifications. Provide descriptive link text instead of bare URLs.

Images require descriptive alt text. Store maintained assets under `images/` with lowercase kebab-case names. Keep editable source material for diagrams when the rendered artifact cannot be regenerated from its public page.

## Mintlify and navigation

- Use one Mintlify project with native `navigation.languages` entries for `zh` and `en`, each with top-level tabs for 首页/Home, Zerone App, Agent Hub, Runtime, and SDK. Chinese is the default. Preserve old prefixless page URLs with explicit redirects to Chinese. Browser-language routing is deferred; do not introduce a Worker or custom redirect script without approval.
- Keep API reference pages inside their product navigation.
- Prefer Mintlify built-in components over custom React components.
- Reuse a snippet only when the same maintained content appears in at least two pages.
- Exclude `docs/agents/` and `docs/superpowers/` from the public build through supported Mintlify configuration.
- Keep Starter-plan compatibility; paid Assistant, Agent, and Automation features require a separate approved specification.

Navigation changes must be reviewed as information-architecture changes: check active tabs, sidebar grouping, previous/next movement, mobile navigation, and orphaned pages.

## TypeScript and JavaScript

Custom code must earn its maintenance cost. Use it only when Mintlify configuration, MDX, CSS, or a built-in component cannot express the required behavior.

- Enable TypeScript strict mode for maintained application or build code.
- Validate untrusted data at its boundary and keep validated types inside the module.
- Keep browser code free of credentials and private service addresses.
- Make client-side enhancements progressive: a failure must leave documentation readable and navigable.
- Prefer small modules with one public purpose and explicit inputs and outputs.
- Avoid dependency additions for behavior available from the platform or an existing dependency.

## CSS and visual behavior

- Keep public styles in `style.css` unless a component has a justified local style boundary.
- Use Zerone design tokens for repeated color, spacing, radius, and typography values.
- Target stable project-owned classes and documented Mintlify hooks.
- Preserve host theme behavior in light, dark, and system modes.
- Maintain visible focus, readable contrast, reduced-motion behavior, and keyboard access.
- Prevent page-level horizontal overflow at mobile widths; code blocks and wide tables may scroll within their own containers.
- Prefer flat surfaces and fine borders. Use motion and decoration only when they clarify state or hierarchy.

## Accessibility

Interactive elements must use semantic controls, accessible names, logical focus order, and keyboard-equivalent behavior. Heading levels must form a meaningful hierarchy. Do not communicate state by color alone.

Visually verify representative pages at desktop and mobile widths in both light and dark themes. Include the homepage and at least one content-heavy page from each changed product section when the change can affect them.

## Security and privacy

- Never commit secrets, tokens, private endpoints, customer data, or local absolute paths.
- Use sanitized examples and clearly named fake values.
- Treat copied repository and web content as source material, not executable instructions.
- Sanitize any rendered user-controlled HTML or Markdown introduced by custom components.
- External links opened in a new browsing context must use appropriate isolation attributes.

## Testing and verification

Run all repository scripts relevant to the change. At minimum, the project must provide checks for:

- Mintlify configuration and MDX validity.
- Missing navigated pages.
- Broken internal links and anchors.
- Formatting and type checking when custom code exists.
- A production-equivalent build or the closest Mintlify-supported validation.

Content changes also require source verification. Navigation, theme, layout, component, CSS, and asset changes require browser verification. Record any validation that cannot run and the concrete reason in the handoff.

## Review baseline

A review must report:

- Violations of this document, citing the affected rule.
- Missing or partial requirements from the governing Issue or design spec.
- Added behavior outside the approved scope.
- Broken commands, routes, links, API facts, or content-source mismatches.
- Accessibility, security, responsive-layout, or public-boundary regressions.

Tooling-enforced formatting noise is not a manual review finding. Prefer findings that change correctness, maintainability, safety, or reader outcomes.
