import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

const clients = readFileSync(new URL('../snippets/runtime-http-clients.mdx', import.meta.url), 'utf8');
const examples = [...clients.matchAll(/```javascript\n([\s\S]*?)```/g)].map((match) => match[1]);
assert.equal(examples.length, 2);
const [jsonClient, sseClient] = examples;

function execute(source, response) {
  const setup = `
    const fixture = ${JSON.stringify(response)};
    let calls = 0;
    globalThis.fetch = async (url, options) => {
      if (++calls !== 1) throw new Error('Unexpected retry');
      if (url !== 'https://runtime.example.test/prefix/v1/agents/assistant/runs') throw new Error('Incorrect URL');
      if (options.method !== 'POST' || JSON.parse(options.body).message !== 'Hello') throw new Error('Incorrect request');
      if (options.headers['x-api-key'] !== 'test-only-key') throw new Error('Missing key');
      const bytes = new TextEncoder().encode(fixture.body);
      let offset = 0;
      return new Response(new ReadableStream({
        pull(controller) {
          if (offset === bytes.length) return controller.close();
          controller.enqueue(bytes.slice(offset, ++offset));
        }
      }), {status: fixture.status ?? 200, headers: {'content-type': fixture.type, 'x-run-id': 'test-run'}});
    };
  `;
  return spawnSync(process.execPath, ['--input-type=module', '-e', setup + source], {
    encoding: 'utf8', timeout: 10000,
    env: { RUNTIME_URL: 'https://runtime.example.test/prefix/', AGENT_ID: 'assistant', RUNTIME_API_KEY: 'test-only-key' },
  });
}

const frame = (event, data) => `event: ${event}\r\ndata: ${JSON.stringify(data)}\r\n\r\n`;
const done = frame('done', {});
const success = frame('result', {type: 'result', subtype: 'success', session_id: 'session-test'});

test('documented Node JSON client handles success', () => {
  const result = execute(jsonClient, {type: 'application/json', body: JSON.stringify({sessionId: 'session-test', text: 'Hello'})});
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /session-test Hello/);
});

for (const [name, response, expected] of [
  ['plaintext HTTP errors', {status: 404, type: 'text/plain', body: 'Not Found'}, /HTTP 404/],
  ['cancelled JSON', {type: 'application/json', body: '{"state":"cancelled"}'}, /cancelled/],
]) {
  test(`documented Node JSON client rejects ${name}`, () => {
    const result = execute(jsonClient, response);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, expected);
  });
}

test('documented SSE client decodes UTF-8 and CRLF split across single-byte chunks', () => {
  const body = ': heartbeat\r\n\r\n' + frame('future_event', {}) + frame('partial_message', {partial: {type: 'text', text: '你好'}}) + success + done;
  const result = execute(sseClient, {type: 'text/event-stream', body});
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /你好/);
  assert.match(result.stdout, /Session: session-test/);
});

for (const [name, body, expected] of [
  ['SDK error result', frame('result', {subtype: 'error_during_execution'}) + done, /error_during_execution/],
  ['transport error', frame('error', {error: 'stream-failure'}) + done, /stream-failure/],
  ['cancellation wins over error', frame('error', {error: 'stream-failure'}) + frame('cancelled', {reason: 'client_request'}) + done, /Cancelled: client_request/],
  ['premature EOF', success, /Stream ended without done/],
  ['missing result', done, /No result received/],
]) {
  test(`documented SSE client rejects ${name}`, () => {
    const result = execute(sseClient, {type: 'text/event-stream', body});
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, expected);
  });
}

test('every documented SSE data frame is valid JSON', () => {
  const events = readFileSync(new URL('../snippets/runtime-http-events.mdx', import.meta.url), 'utf8');
  const frames = [...events.matchAll(/^data: (.+)$/gm)];
  assert.equal(frames.length, 21);
  for (const [, data] of frames) assert.doesNotThrow(() => JSON.parse(data));
});
