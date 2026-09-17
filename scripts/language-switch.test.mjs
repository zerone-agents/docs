import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const { localizedPath } = createRequire(import.meta.url)('../language-switch.js')

test('switches locale while preserving the page path', () => {
  assert.equal(localizedPath('/zh/sdk/tools', 'en'), '/en/sdk/tools')
  assert.equal(localizedPath('/en/runtime/endpoints/runs', 'zh'), '/zh/runtime/endpoints/runs')
})
test('supports locale roots and trailing slashes', () => {
  assert.equal(localizedPath('/zh', 'en'), '/en')
  assert.equal(localizedPath('/en/', 'zh'), '/zh/')
})
test('does not rewrite non-locale paths or later path segments', () => {
  assert.equal(localizedPath('/english', 'zh'), '/english')
  assert.equal(localizedPath('/en/guides/en', 'zh'), '/zh/guides/en')
})
