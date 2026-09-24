# Runtime HTTP documentation — Issue #11

Verified on 2026-09-24. This record is internal and excluded by `.mintignore`.

## Source snapshots

- Specification: https://github.com/zerone-agents/instructions/issues/11 (baseline updated before implementation).
- Runtime: `zerone-agents/agent-runtime`, tag `runtime-v2.8.2`, commit `51cf183c56b0e0b493c70ab37f783f667a331ce0`.
- SDK: `@zerone-agent/agent-sdk@3.3.1`, resolved by that Runtime release's lockfile (manifest range `^3.3.1`). Published package types inspected, rather than a fresh range resolution.
- SDK tarball integrity: `sha512-QYYY7h3w7svuJO+98kDNME6Qu4/HGV8a3vAuVryeyAH/1T2C6shPVR/o/Ysxz3wMN291DebQuOo61z+AAS54GA==`.
- Hub gateway corroboration: `zerone-agents/agent-hub` commit `39fbfbea4ed4f782e25ff9289b4c96dc9610b146`, `internal/application/services/kong_gateway.go` and `agent_deployer.go`.

## Evidence map

| Documentation | Sources |
| --- | --- |
| Request fields, Accept negotiation, JSON variants, attachment errors | Runtime `src/router/agent.ts`, `src/attachments.ts`, `src/container-id.ts`, `src/runs.ts` |
| SSE types, decoration, terminal behavior | Runtime `src/sse.ts`; SDK `dist/types.d.ts` |
| Sessions and message blocks | Runtime `src/router/session.ts`; SDK `dist/session.d.ts`, `dist/session.js`, `dist/types.d.ts` |
| Agent list and detail | Runtime `src/registry.ts`, `src/skills.ts` |
| Authentication, metrics, health | Runtime `src/auth.ts`, `src/metrics.ts`, `src/router/health.ts`, `src/router/index.ts` |
| Shutdown and cancellation | Runtime `src/cli.ts`, `src/runtime.ts`, `src/router/runs.ts`, `src/runs.ts` |
| Generated-content labels | Runtime `src/aigc.ts`, `src/sse.ts`, `src/router/agent.ts` |
| Context-query threshold | SDK `dist/types.d.ts`, `dist/engine.js` |

## Corrections to historical assumptions

- `maxSessionTurns` is rejected; `maxSessionQueries` preserves configured defaults when omitted.
- `X-Run-ID` exists after registration, not on pre-registration errors.
- All top-level system events and result are decorated; nested subagent events are not.
- SDKMessage also includes a user event without user text.
- Cancelled JSON responses may omit all four result fields when prompt throws.
- SSE failures/cancellations with final usage can be recorded in metrics; JSON failures/cancellations are not.
- Health uptime is a timestamp; metrics uptime is elapsed time. Health's ready-only list does not prove every configured Agent loaded.
- Sessions are scoped to shared SDK storage, not Agent or end-user identity.
- CLI serve handles SIGINT/SIGTERM through RuntimeHost; the previous lifecycle statement was obsolete.
- Agent detail now returns subagent references as an array; Skill paths use `.agents`; additional runtime diagnostics are documented.
- AIGC cross-references now use the actual SSE snake_case payload, not JSON response field names.

## Validation

- `npm run validate` covers Mintlify, internal links/anchors/redirects/snippets, navigation, test files, and script type checks.
- `scripts/runtime-http-examples.test.mjs` executes the published Node examples against mocked fetch responses: success, HTTP errors, JSON cancellation, byte-split UTF-8/CRLF, unknown events, SDK/transport errors, cancellation precedence, premature EOF, and missing result. It also parses all 21 sample SSE payloads.
- Python sample compiled successfully with Python 3; no real model or tool execution was performed.
- Browser checks: Chinese Runs at 1440×1000 in dark theme; English Runs/client tabs at desktop in light theme; English Runs and Chinese Sessions at 390×844. No page-level horizontal overflow; tables/code scroll within containers. Node SSE tab selection verified.
- Local validation environment: Node 24.14.1, Mint CLI 4.2.890. The repository pins Node 24.21.0; exact pinned-runtime CI validation remains for the future PR. No dependency changes are included in this task.
- Issue remains open until reviewed and delivered; no push or merge performed.
