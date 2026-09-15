# Zerone Unified Documentation Site Design

## Summary

The `instructions` repository will become the source for Zerone's unified public documentation site. The site will use one Mintlify project on the free Starter plan and present Agent Hub, Agent Runtime, and Agent SDK as three related products under one domain.

The information architecture follows the useful pattern demonstrated by Agno's documentation: a persistent top-level product switcher, a product-specific left navigation, a focused article column, and a current-page table of contents. The visual design will use Zerone's own identity and will not reproduce Agno's styling pixel for pixel.

Zerone App is explicitly outside the first release.

## Goals

- Publish a complete, usable Chinese documentation site for Agent Hub, Runtime, and SDK.
- Explain how the three products fit together before sending readers into product-specific details.
- Let readers switch products from a persistent top navigation without leaving the documentation site.
- Give each product an independent, task-oriented sidebar.
- Curate existing repository documentation into consistent public-facing MDX rather than mirror internal Markdown automatically.
- Keep routes, navigation, and content structure ready for a future English edition.
- Stay within Mintlify Starter capabilities and avoid paid Assistant, Agent, or Automation dependencies.
- Validate every published page, link, command, and API path against current source repositories.

## Non-goals

The first release will not include:

- Zerone App documentation.
- Mintlify's paid Assistant, writing Agent, or Automations.
- Zerone Agent Widget; it will be integrated after that product feature exists.
- An English translation.
- Automatic content synchronization from product repositories.
- Internal issue-tracker guidance, implementation plans, design specs, or operational secrets.
- A separately hosted site for each product.
- A custom documentation framework or custom search backend.
- Pixel-perfect cloning of Agno's documentation.

## Audience and Language

The primary audiences are:

- Developers evaluating the Zerone stack.
- Platform administrators configuring and deploying Agent Hub.
- Application developers running Agents through Runtime HTTP/SSE APIs.
- Node.js developers embedding Agent capabilities through the SDK.

Chinese is the only authored language in the first release. Stable routes and navigation identifiers use English slugs so a future language layer can introduce English content without renaming product URLs.

## Product Model

The homepage and cross-product navigation consistently describe the products as:

| Product | Role |
| --- | --- |
| Agent Hub | Configure, deploy, govern, and manage Agents. |
| Agent Runtime | Run deployed Agents through HTTP and streaming interfaces. |
| Agent SDK | Build and embed Agents directly in Node.js applications. |

The site must make clear that Hub is the control plane, Runtime is the service execution layer, and SDK is the in-process construction layer. A reader should be able to choose a starting point based on their desired integration style.

## Information Architecture

### Global navigation

The persistent top navigation is:

```text
Zerone | 首页 | Agent Hub | Runtime | SDK | GitHub
```

`首页`, `Agent Hub`, `Runtime`, and `SDK` are Mintlify navigation tabs or their equivalent supported top-level navigation construct. The active product uses Zerone's accent color and a thin underline. `GitHub` links to the Zerone organization or a product-appropriate repository entry page and opens as an external link.

Search covers every published product. Theme selection supports light, dark, and system preferences.

### Homepage

The homepage uses a wide layout and contains:

1. A concise Zerone platform statement.
2. Three product entry cards with audience-oriented descriptions.
3. A simple architecture relationship diagram.
4. A "choose your path" section:
   - Manage and deploy Agents -> Agent Hub quickstart.
   - Expose Agents over HTTP/SSE -> Runtime quickstart.
   - Build Agents in Node.js -> SDK quickstart.
5. Source repository and community links.

The homepage prioritizes orientation over exhaustive feature lists.

### Agent Hub navigation

```text
Agent Hub
|- 产品介绍
|- 快速开始
|- 核心能力
|  |- Agent 管理
|  |- Tool 与 Skill
|  `- Provider 配置
|- 运维与部署
|  |- 部署
|  |- 配置
|  `- 安全
|- 深入了解
|  |- 数据模型
|  |- API Reference
|  `- 本地开发
```

Source material includes the Hub README and its public architecture, deployment, configuration, security, data-model, API-reference, and development documents.

### Runtime navigation

```text
Runtime
|- 产品介绍
|- 快速开始
|- 配置与运行
|  |- Agent 配置
|  |- 运行与流式响应
|  |- Session
|  `- Run 生命周期与取消
|- API
|  |- Runs API
|  |- Agent API
|  `- Files API
|- 集成
|  `- 与 SDK 集成
|- 深入了解
|  |- API Reference
|  `- 合规说明
```

Source material includes the Runtime README and its configuration, runs, agent-detail, files, SDK-usage, and compliance documents.

### SDK navigation

```text
SDK
|- 产品介绍
|- 安装与快速开始
|- 核心概念
|  |- Agent 与 Query
|  |- Provider
|  |- Tools
|  |- Skills 与 Subagents
|  `- Sessions
|- 使用指南
|  |- 流式响应
|  `- 示例
|- Reference
|  |- API Reference
|  `- 架构
```

Source material includes the SDK README and its getting-started, API, tools, examples, and architecture documents.

## Route Design

Routes are stable, lowercase English slugs:

```text
/
/hub/introduction
/hub/quickstart
/hub/agents
/hub/tools-and-skills
/hub/providers
/hub/deployment
/hub/configuration
/hub/security
/hub/data-model
/hub/api-reference
/hub/development

/runtime/introduction
/runtime/quickstart
/runtime/configuration
/runtime/runs
/runtime/sessions
/runtime/run-lifecycle
/runtime/api/runs
/runtime/api/agents
/runtime/api/files
/runtime/sdk-integration
/runtime/api-reference
/runtime/compliance

/sdk/introduction
/sdk/quickstart
/sdk/agents-and-query
/sdk/providers
/sdk/tools
/sdk/skills-and-subagents
/sdk/sessions
/sdk/streaming
/sdk/examples
/sdk/api-reference
/sdk/architecture
```

Future English localization will add a language layer using Mintlify's supported localization mechanism. The product slug beneath that layer remains unchanged.

## Repository Structure

The public site source is organized as:

```text
docs.json
index.mdx
hub/
  introduction.mdx
  quickstart.mdx
  agents.mdx
  tools-and-skills.mdx
  providers.mdx
  deployment.mdx
  configuration.mdx
  security.mdx
  data-model.mdx
  api-reference.mdx
  development.mdx
runtime/
  introduction.mdx
  quickstart.mdx
  configuration.mdx
  runs.mdx
  sessions.mdx
  run-lifecycle.mdx
  api/
    runs.mdx
    agents.mdx
    files.mdx
  sdk-integration.mdx
  api-reference.mdx
  compliance.mdx
sdk/
  introduction.mdx
  quickstart.mdx
  agents-and-query.mdx
  providers.mdx
  tools.mdx
  skills-and-subagents.mdx
  sessions.mdx
  streaming.mdx
  examples.mdx
  api-reference.mdx
  architecture.mdx
snippets/
images/
style.css
scripts/
```

The existing `docs/superpowers/` directory remains internal and is not included in Mintlify navigation. Mintlify configuration must not make internal specs discoverable as public pages. If the platform builds every MDX file regardless of navigation, internal design files must be excluded through the supported ignore mechanism.

## Content Ownership and Curation

The unified site owns public product narrative, tutorials, navigation, terminology consistency, and cross-product links. Product repositories remain authoritative for implementation and release behavior.

Content is curated rather than automatically copied:

1. Read the current product README and relevant public documents.
2. Extract user-facing facts, commands, API behavior, constraints, and examples.
3. Rewrite them into the unified page structure and voice.
4. Verify commands and paths against repository files.
5. Link each page to its source repository.

Internal planning documents, issue instructions, private deployment details, local credentials, and implementation-only notes are excluded.

Each product page includes an unobtrusive source link such as "在 GitHub 查看 Agent Runtime". Source links go to stable repository pages when possible, not local filesystem paths.

## Writing Style

- Lead with the task or outcome the reader can achieve.
- Use plain Chinese and define product-specific terms on first use.
- Prefer runnable examples over abstract descriptions.
- Keep commands copyable and state their expected result.
- Distinguish evaluation quickstarts from production requirements.
- Use consistent terms: Agent, Runtime, Session, Run, Tool, Skill, Provider.
- Use callouts only for meaningful notes, warnings, and security boundaries.
- Avoid marketing superlatives in reference and operational pages.
- Cross-link related Hub, Runtime, and SDK concepts rather than duplicate long explanations.

## Visual Design

### Layout

Desktop documentation pages use four persistent regions:

1. Top header with Zerone mark, search, GitHub, and theme control.
2. Product tab row.
3. Product-specific left sidebar.
4. Main article with a right current-page table of contents.

The article column has a maximum readable width near 760 px. Sidebars are sticky within the viewport. Long code blocks scroll horizontally without widening the article.

On mobile:

- Product tabs remain reachable at the top and may horizontally scroll.
- The left navigation becomes a drawer.
- The right table of contents collapses into an in-page control.
- Code blocks and tables remain usable without causing whole-page horizontal overflow.

### Style

- White or near-white light background and a restrained near-black dark background.
- High-contrast neutral body text.
- Zerone accent color for active navigation, links, focus indicators, and small emphasis.
- A thin underline indicates the active product tab.
- The active sidebar item uses a subtle rounded neutral background.
- Cards are flat with fine borders; heavy shadows and large gradients are avoided.
- Notes, warnings, and errors use low-saturation semantic surfaces.
- Typography emphasizes article readability and clear heading hierarchy.

The result should feel related to Zerone products and structurally familiar to users of modern developer documentation, without copying Agno-specific branding or ornamental details.

## Mintlify Configuration

`docs.json` configures:

- Zerone name, logo, favicon, colors, and theme.
- The four global navigation tabs.
- Product-specific navigation groups.
- Search across all products.
- GitHub organization/repository links.
- Code-block appearance.
- Light and dark theme assets.
- SEO and social metadata.

The first release uses only Starter-plan capabilities. It does not configure Mintlify Assistant, writing Agent, or Automation. Mintlify's generated MCP server may remain enabled because it is included in Starter, but it is not a launch dependency.

## Shared Assets and Components

Reusable content lives in `snippets/` when two or more pages require the same maintained fact or sequence, including:

- Product relationship summary.
- Shared prerequisites.
- Common environment terminology.
- Cross-product next-step cards.

Images live under `images/` with descriptive file names and alt text. The architecture relationship diagram should be a maintainable vector or Mermaid diagram if Mintlify renders it reliably; otherwise it should be a checked-in optimized image with source material preserved.

Custom React components are avoided unless Mintlify's built-in MDX components cannot express the required layout. Static documentation must remain readable without client-side application state.

## Build and Publishing

Local development uses:

```bash
mint dev
```

The repository must include a concise contributor README with prerequisites, preview steps, link validation, and publication behavior. Publishing uses Mintlify's Git integration from the main branch once configured.

The first implementation plan must determine the exact CI validation command supported by the installed Mintlify CLI version. CI must at least reject invalid configuration, broken internal links, missing navigated pages, and malformed MDX.

## Validation Strategy

### Content verification

- Verify every installation command against the relevant package or repository.
- Verify every HTTP method and path against the Runtime or Hub implementation/docs.
- Verify current Node.js, Go, database, and deployment prerequisites.
- Check public pages for internal-only information and secrets.
- Check terminology consistency and cross-product descriptions.

### Structural validation

- Every `docs.json` navigation item resolves to an authored page.
- Every authored public page is reachable from navigation or an intentional link.
- Internal design specs are excluded from the published surface.
- Internal links and anchor links resolve.
- External repository links target the correct Zerone repository.

### Visual validation

- Review homepage and representative Hub, Runtime, and SDK pages in light and dark themes.
- Review desktop and mobile layouts.
- Verify active product tab, active sidebar item, and current-page table of contents.
- Verify long code, tables, callouts, and nested navigation.
- Verify sufficient focus visibility and color contrast.

### Build validation

- Mintlify local preview starts without configuration or MDX errors.
- Production-equivalent build or validation completes successfully.
- Browser console has no site-owned errors on representative pages.
- No page causes unintended horizontal viewport overflow.

## Acceptance Criteria

- [ ] The site is a single Mintlify project in the `instructions` repository.
- [ ] The persistent top navigation contains 首页, Agent Hub, Runtime, SDK, and GitHub.
- [ ] Switching products changes the active tab and product-specific sidebar.
- [ ] The homepage clearly explains the relationship among Hub, Runtime, and SDK.
- [ ] Every page in the defined route list contains substantive Chinese content and no placeholder text.
- [ ] Existing public source documentation is curated into the defined information architecture.
- [ ] Commands, prerequisites, links, and API paths are verified against current repositories.
- [ ] Internal issue guidance, plans, specs, credentials, and private addresses are not published.
- [ ] Desktop pages provide product sidebar, readable article column, and current-page table of contents.
- [ ] Mobile navigation, tables, and code blocks are usable without viewport overflow.
- [ ] Light and dark themes meet readability and focus requirements.
- [ ] Mintlify preview and production-equivalent validation complete without errors.
- [ ] The implementation uses no paid Mintlify Assistant, Agent, or Automation capability.
- [ ] Zerone App and Zerone Agent Widget remain outside the first release.

## Future Extensions

- English localization using the same product routes beneath a language layer.
- Zerone Agent Widget as the site's custom Ask Agent experience.
- Automated source-drift checks that open reviewable changes instead of publishing automatically.
- Generated API reference from reviewed OpenAPI specifications.
- Versioned product documentation and release-specific migration guides.
- Additional product tabs as the Zerone ecosystem grows.
