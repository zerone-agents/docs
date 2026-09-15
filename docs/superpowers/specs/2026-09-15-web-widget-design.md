# Zerone Agent Hub Web Widget Design

## Summary

Zerone Agent Hub will add Web Widget as a standard publishing channel. An administrator can publish an existing Agent as an embeddable customer-facing chat widget. Any compatible website, including Mintlify, can install the widget with one script tag.

The first release is a general-purpose customer-service chat surface, not a documentation-specific assistant. It preserves the selected Agent's model, instructions, knowledge, tools, and runtime approval policies. The Widget itself is a transport and presentation layer and does not redefine Agent capabilities.

## Goals

- Let an administrator publish an Agent to authorized websites without exposing runtime credentials.
- Make installation possible through one asynchronous script tag.
- Support Mintlify, static HTML sites, and common frontend frameworks with the same SDK.
- Provide persistent anonymous conversations with streaming text responses.
- Keep tool behavior consistent with the Agent's configuration in Agent Hub.
- Isolate Widget styling and failures from the host website.
- Provide a stable, versioned public interface suitable for future framework wrappers.

## Non-goals

The first release will not provide:

- File, image, or audio input.
- Human-agent handoff.
- Authenticated visitor identities or host-provided personal data.
- A multi-conversation history browser.
- Per-channel tool overrides.
- Arbitrary CSS or custom JavaScript customization.
- Anonymous visitor approval of high-risk tool calls.
- A Mintlify-specific implementation.
- White-label removal of the Powered by Zerone attribution.

## Product Model

Web Widget is a publishing channel attached to an existing Agent. One Agent may have multiple Web Widget publications for different websites or brands. Each publication has an independent identifier, domain allowlist, visual configuration, lifecycle, and metrics.

The Agent remains the source of truth for:

- Model and generation settings.
- System instructions.
- Knowledge sources.
- Available tools.
- Tool approval and authorization policies.
- Runtime deployment behavior.
- Conversation retention rules.

The publication controls only where and how that Agent is exposed on the web.

## Architecture

```text
Agent configuration
  |- model, instructions, knowledge
  |- tools and approval policies
  `- runtime deployment
             ^
Web Widget publication
  |- widgetId
  |- agentId and runtimeId
  |- allowed domains
  |- appearance
  `- status
             ^
Host website -> Widget SDK -> Widget Gateway -> Agent Runtime
```

### Agent Hub

Agent Hub creates, updates, enables, disables, previews, and deletes Web Widget publications. It generates the installation snippet and displays basic usage metrics.

### Widget SDK

The SDK is a framework-independent Web Component distributed from Zerone's CDN. It renders the launcher and chat panel, persists anonymous browser state, manages conversation requests, consumes streaming events, and presents recoverable errors.

The SDK uses Shadow DOM to prevent style leakage in either direction. It loads asynchronously and must never block or break the host page if initialization fails.

### Widget Gateway

The Gateway is the only public service called by the Widget. It resolves public configuration, validates the request origin, issues scoped session tokens, applies rate limits, normalizes errors, and proxies approved requests to the configured Agent Runtime.

The browser never receives an internal Runtime URL, Runtime credential, or administrative Agent configuration.

### Agent Runtime

The Runtime executes the same Agent definition used in Agent Hub. It owns tool execution and approval behavior. The Widget and Gateway do not independently add or remove tools.

## Publication Configuration

Each publication contains:

| Field | Required | Description |
| --- | --- | --- |
| `id` | Yes | Internal publication identifier. |
| `widgetId` | Yes | Public, opaque identifier such as `pub_xxx`. It is not a credential. |
| `name` | Yes | Administrator-facing publication name. |
| `agentId` | Yes | Agent definition to execute. |
| `runtimeId` | Yes | Runtime deployment serving the Agent. |
| `allowedDomains` | Yes | One or more exact domains or controlled wildcard domains. |
| `displayName` | Yes | Public name shown in the Widget header. |
| `avatarUrl` | No | Public Agent avatar. |
| `welcomeMessage` | Yes | Initial message shown before the first user message. |
| `suggestedQuestions` | No | Zero to four suggested prompts. |
| `primaryColor` | Yes | Validated brand color selected through a controlled input. |
| `theme` | Yes | `light`, `dark`, or `system`. |
| `position` | Yes | `bottom-left` or `bottom-right`. |
| `locale` | Yes | Initially `zh-CN` or `en`. |
| `status` | Yes | `draft`, `enabled`, or `disabled`. |
| `createdAt` | Yes | Creation timestamp. |
| `updatedAt` | Yes | Last update timestamp. |

Wildcard domains are limited to a single registrable domain pattern such as `*.example.com`. A wildcard cannot represent a public suffix or all domains. Local development origins must be added explicitly.

## Administrator Experience

The Agent detail page includes a Publishing area with a Web Widget channel. An administrator can:

- Create multiple publications for an Agent.
- Bind a publication to an available Runtime deployment.
- Add and remove allowed domains.
- Configure the standard visual options.
- Preview the Widget before enabling it.
- Copy the generated installation snippet.
- Enable or disable the publication.
- Inspect basic traffic and error metrics.
- Delete a publication through the product's standard destructive-action confirmation.

The generated installation snippet is:

```html
<script
  src="https://cdn.zerone.ai/widget/v1.js"
  data-widget-id="pub_xxxxxxxxx"
  async>
</script>
```

Advanced consumers may instantiate the registered `<zerone-agent-widget>` element directly. A future React package may wrap this Web Component, but it must not duplicate the chat implementation.

## Visitor Experience

### Desktop

The closed state is a circular launcher at the configured bottom corner. Opening it displays a fixed-size chat panel with the Agent identity, welcome content, conversation, and composer.

### Mobile

The Widget uses a full-screen drawer so that the composer remains usable with the virtual keyboard. It respects safe-area insets and restores focus to the launcher when closed.

### Supported interactions

- Welcome message and up to four suggested questions.
- Plain-text input.
- Streaming responses.
- Markdown, tables, links, and fenced code blocks.
- Copy response.
- Regenerate the most recent response.
- Stop generation.
- Start a new conversation.
- Restore the most recent anonymous conversation.
- Display safe status summaries while the Agent uses tools.
- Display a waiting state when Runtime policy requires administrator approval.
- Retry recoverable network and generation failures.

Anonymous visitors cannot approve high-risk actions. An approval request remains pending for an authorized operator through the existing Runtime approval surface.

## Anonymous Identity and Conversation Lifecycle

On first initialization, the SDK generates a cryptographically random, meaningless `visitorId`. It stores the value in `localStorage` under a versioned, Widget-specific key. It does not derive the identifier from device fingerprinting or personal information.

The first user message creates a server conversation. The Gateway returns a `conversationId` and a scoped, short-lived session token. The SDK persists the active conversation reference locally. On a later visit, it uses the session flow to restore the most recent conversation when it is still available.

Starting a new conversation replaces the active local conversation reference but does not itself delete server-side history. Server retention and deletion follow Agent Hub policy. Expired or deleted conversations produce a clean new-conversation state rather than an unrecoverable error.

Local storage is scoped by `widgetId` so publications on the same host do not share identities or conversations.

## Public API

The first version exposes these logical endpoints:

```text
GET  /api/widget/v1/config/:widgetId
POST /api/widget/v1/sessions
GET  /api/widget/v1/sessions/:conversationId/messages
POST /api/widget/v1/sessions/:conversationId/messages
POST /api/widget/v1/sessions/:conversationId/stop
```

Exact request and response schemas will be defined in the implementation plan and captured in an OpenAPI document before implementation. All session-specific endpoints require the scoped session token. The configuration endpoint returns only public presentation configuration and availability state.

### Streaming protocol

Message generation uses Server-Sent Events. The versioned event vocabulary is:

```text
message.started
message.delta
tool.started
tool.completed
approval.required
message.completed
message.failed
```

Events include a request trace identifier and monotonically increasing event sequence. The client ignores unknown event types for forward compatibility. It may reconnect after a transport interruption using the last received sequence when the Runtime supports resumable streams; otherwise it exposes an explicit retry action without duplicating the user's message silently.

Tool events expose administrator-defined safe display labels, not internal arguments, credentials, stack traces, or raw tool results.

## Security

### Origin enforcement

Every public request includes a browser `Origin`. The Gateway canonicalizes it and compares its scheme, hostname, and port against the publication allowlist. It rejects absent or unauthorized origins except for explicitly configured non-browser testing clients.

CORS headers are returned only after the same server-side validation. CORS is not treated as authentication or as the sole anti-abuse control.

### Credentials

- `widgetId` is public and grants no administrative access.
- Internal Runtime URLs and credentials remain server-side.
- Session tokens are short-lived, publication-scoped, conversation-scoped, and unprivileged.
- No model key, management key, or permanent credential is embedded in the script.

### Abuse controls

The Gateway applies configurable limits per publication, normalized IP address, anonymous visitor, and active conversation. It records domain rejection and rate-limit metrics. Error responses do not reveal whether an unrelated private Agent or Runtime exists.

### Agent tools

The Runtime executes the Agent capabilities selected by its administrator. Public Widget access does not bypass tool validation, approval, tenant isolation, or other Runtime policies. Because anonymous identity does not prove an application user, Agents that access user-specific records require a future authenticated visitor mode and must not infer identity from `visitorId` or allowed domain.

### Content handling

The first version accepts text only and enforces request size limits. Rendered Markdown is sanitized. Links opened from Agent output use safe protocols and appropriate isolation. Ordinary application logs exclude full conversation bodies by default.

## Error Model

The Gateway returns stable public error codes for:

- Unknown or disabled publication.
- Unauthorized origin.
- Rate limit exceeded.
- Expired or invalid session.
- Conversation unavailable.
- Runtime unavailable.
- Generation failed.
- Stream interrupted.

The SDK translates these codes into localized, actionable states. It never shows internal stack traces. A failure to load configuration leaves the host page untouched and records a load failure when telemetry is reachable.

## Accessibility

The Widget supports keyboard navigation, visible focus, an accessible launcher label, focus containment while the dialog is open, Escape to close, focus restoration, semantic live regions for streamed content, sufficient color contrast, and reduced-motion preferences. Theme configuration validation prevents inaccessible primary-color combinations where possible.

## Observability

Each publication exposes:

- SDK loads and load failures.
- Conversations created.
- User messages sent.
- Time to first response token.
- Time to complete response.
- Runtime, model, and tool error counts.
- Rate-limit events.
- Origin rejections.

Metrics correlate `widgetId`, `conversationId`, `runtimeId`, and a request trace ID. Metrics and operational logs do not contain full message text. Access to conversation transcripts follows existing Agent Hub permissions and retention policy.

## Versioning

The CDN entry point is pinned to a major version:

```text
https://cdn.zerone.ai/widget/v1.js
```

Compatible fixes and additions may ship within `v1`. Breaking behavior requires a new major entry point. Gateway routes are also major-versioned. The SDK tolerates additive configuration fields and unknown stream event types.

Published configuration is server-controlled, so visual fixes can be rolled out without changing the host snippet as long as they remain compatible with the selected major version.

## Testing Strategy

### SDK tests

- Configuration parsing and defaults.
- Anonymous identity and conversation persistence.
- Stream event reduction and reconnection behavior.
- Markdown sanitization.
- Keyboard and focus behavior.
- Shadow DOM style isolation.
- Mobile layout behavior.
- Host-page survival when the SDK fails.

### Gateway tests

- Exact and wildcard origin validation, including malformed and public-suffix patterns.
- Publication lifecycle enforcement.
- Session token scope and expiry.
- Rate limits at each configured dimension.
- Error normalization and data non-disclosure.
- Runtime credential confinement.

### Contract tests

- Gateway-to-Runtime message and cancellation contracts.
- Every SSE event type and ordering rule.
- Tool status redaction.
- Approval-required behavior.
- Runtime failure and timeout behavior.

### End-to-end tests

- Mintlify using the generated script.
- Plain static HTML.
- A React host application.
- Desktop and mobile viewports.
- Light, dark, and system themes.
- Chinese and English content.
- Refresh and browser-restart restoration.
- Publication disablement during an active conversation.

## Acceptance Criteria

- An administrator can create an enabled publication and copy a one-script installation snippet.
- The snippet initializes successfully on Mintlify and ordinary HTML pages whose origins are allowed.
- Unauthorized origins cannot fetch usable configuration or create or continue conversations.
- The browser receives no internal Runtime endpoint or credential.
- Host styles do not alter the Widget, and Widget styles do not alter the host.
- Refreshing or reopening the browser restores the most recent available conversation.
- Streaming text, Chinese, English, Markdown, tables, links, and code blocks render correctly.
- Visitors can stop generation, retry a recoverable failure, and start a new conversation.
- Agent knowledge and tool behavior match the Agent Hub configuration.
- Anonymous visitors cannot approve high-risk tool calls.
- Disabling a publication prevents both new and existing Widget sessions from making further Runtime calls.
- Widget load or runtime failure does not break the host page.
- Desktop and mobile interactions meet the defined keyboard and screen-reader behavior.
- Operational metrics are available without storing full conversation text in ordinary logs.

## Future Extensions

Future releases may add authenticated visitors, host-supplied signed context, file and image input, human handoff, conversation history, React and Vue wrappers, richer analytics, per-channel policy overrides, white labeling, and additional embedding modes. These extensions must preserve the separation between Agent capability policy and presentation-channel behavior unless a later product decision explicitly changes it.
