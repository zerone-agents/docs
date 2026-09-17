import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const root = fileURLToPath(new URL('..', import.meta.url))

function check(mutate) {
  const fixture = mkdtempSync(join(tmpdir(), 'zerone-navigation-test-'))
  try {
    mkdirSync(join(fixture, 'scripts'))
    for (const path of ['docs.json', '.mintignore', 'validation', 'zh', 'en', 'scripts/check-navigation.mjs']) {
      cpSync(join(root, path), join(fixture, path), { recursive: true })
    }
    const config = JSON.parse(readFileSync(join(fixture, 'docs.json'), 'utf8'))
    mutate?.(config, fixture)
    writeFileSync(join(fixture, 'docs.json'), JSON.stringify(config))
    return spawnSync(process.execPath, [join(fixture, 'scripts/check-navigation.mjs')], { encoding: 'utf8' })
  } finally {
    rmSync(fixture, { recursive: true, force: true })
  }
}

test('complete bilingual navigation passes', () => {
  assert.equal(check().status, 0)
})

test('nested SDK tab cannot replace a top-level product tab', () => {
  const result = check((config) => {
    const en = config.navigation.languages[1]
    en.tabs = en.tabs.filter((tab) => tab.tab !== 'SDK')
    en.tabs[0].nested = { tab: 'SDK' }
  })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /exactly one top-level SDK/)
})

test('missing translated page is rejected', () => {
  const result = check((config, fixture) => rmSync(join(fixture, 'en/sdk/query.mdx')))
  assert.equal(result.status, 1)
  assert.match(result.stderr, /en\/sdk\/query has no/)
})

test('wrong legacy redirect is rejected', () => {
  const result = check((config) => { config.redirects.find((r) => r.source === '/').destination = '/en' })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /legacy route \/ must redirect/)
})

test('localized GitHub override must match the organization', () => {
  const result = check((config) => { config.navigation.languages[1].navbar.links[0].href = 'https://example.com' })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /global GitHub link must target/)
})

test('allowlisted reserved routes are rejected', () => {
  const result = check((config, fixture) => {
    writeFileSync(join(fixture, 'validation/public-page-allowlist.json'), JSON.stringify(['en/foo/api/bar']))
  })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Mintlify-reserved \/api/)
})

test('cross-language links are rejected', () => {
  const result = check((config, fixture) => {
    writeFileSync(join(fixture, 'en/sdk/query.mdx'), '[Tools](/zh/sdk/tools)')
  })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /cross-language or unprefixed/)
})

test('each locale requires matching navigation pages', () => {
  const result = check((config) => {
    const group = config.navigation.languages[1].tabs.find((tab) => tab.tab === 'SDK').groups[0]
    group.pages.pop()
  })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /missing counterpart/)
})
