import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const requiredTabs = ['首页', 'Zerone App', 'Agent Hub', 'Runtime', 'SDK']
const requiredIgnoredPaths = ['AGENTS.md', 'README.md', 'docs/agents/**', 'docs/superpowers/**']
const requiredSources = [
  'zerone-agents/zerone-app',
  'zerone-agents/agent-hub',
  'zerone-agents/agent-runtime',
  'zerone-agents/agent-sdk',
]
const githubUrl = 'https://github.com/zerone-agents'
const ignoredDirectories = new Set([
  '.git',
  '.mintlify',
  'docs',
  'node_modules',
  'snippets',
])
const ignoredFiles = new Set(['AGENTS.md', 'CONTRIBUTING.md', 'README.md'])

function fail(message) {
  console.error(`navigation validation failed: ${message}`)
  process.exitCode = 1
}

function readJson(relativePath) {
  const absolutePath = join(projectRoot, relativePath)
  if (!existsSync(absolutePath)) {
    fail(`missing ${relativePath}`)
    return undefined
  }

  try {
    return JSON.parse(readFileSync(absolutePath, 'utf8'))
  } catch (error) {
    fail(`${relativePath} is not valid JSON: ${error.message}`)
    return undefined
  }
}

function readOptionalJson(relativePath, fallback) {
  if (!existsSync(join(projectRoot, relativePath))) return fallback
  return readJson(relativePath)
}

function normalizedPagePath(page) {
  return page.replace(/^\/+/, '').replace(/\.(md|mdx)$/u, '')
}

function collectNavigationPages(value, insidePages = false, pages = new Set()) {
  if (typeof value === 'string') {
    if (insidePages && !value.startsWith('http://') && !value.startsWith('https://')) {
      pages.add(normalizedPagePath(value))
    }
    return pages
  }

  if (Array.isArray(value)) {
    for (const item of value) collectNavigationPages(item, insidePages, pages)
    return pages
  }

  if (!value || typeof value !== 'object') return pages

  for (const [key, child] of Object.entries(value)) {
    collectNavigationPages(child, insidePages || key === 'pages', pages)
  }
  return pages
}

function validateTopLevelTabs(navigation, expectedTabs = requiredTabs) {
  if (!Array.isArray(navigation.tabs)) {
    fail('docs.json navigation.tabs must be a top-level array')
    return
  }

  const labels = navigation.tabs.map((tab) => tab?.tab)
  if (labels.some((label) => typeof label !== 'string' || label.length === 0)) {
    fail('every top-level navigation.tabs entry must be an object with a non-empty tab label')
    return
  }

  for (const requiredTab of expectedTabs) {
    const occurrences = labels.filter((label) => label === requiredTab).length
    if (occurrences !== 1) {
      fail(`docs.json navigation.tabs must contain exactly one top-level ${requiredTab} tab`)
    }
  }

  const unexpectedTabs = labels.filter((label) => !expectedTabs.includes(label))
  if (unexpectedTabs.length > 0) {
    fail(`docs.json navigation.tabs contains unexpected top-level tabs: ${unexpectedTabs.join(', ')}`)
  }
}

function validateLanguages(docsConfig) {
  const languages = docsConfig.navigation.languages
  if (!Array.isArray(languages) || languages.length !== 2 ||
      languages[0]?.language !== 'zh' || languages[1]?.language !== 'en') {
    fail('navigation.languages must contain zh then en, exactly once each')
    return
  }
  if (languages[0].default !== true || languages[1].default === true) {
    fail('Chinese must be the only default language')
  }
  if (docsConfig.navigation.tabs) fail('product tabs must live inside each language')
  const localizedPages = new Map()
  for (const entry of languages) {
    const locale = entry.language
    validateTopLevelTabs(entry, locale === 'zh' ? requiredTabs : ['Home', ...requiredTabs.slice(1)])
    if (entry.navbar) validateGithubNavbar(entry)
    const pages = collectNavigationPages(entry)
    for (const page of pages) {
      if (!page.startsWith(`${locale}/`)) fail(`${locale} navigation references another locale: ${page}`)
    }
    localizedPages.set(locale, new Set([...pages].map((page) => page.slice(3))))
  }
  const allRoutes = new Set([...localizedPages.get('zh'), ...localizedPages.get('en')])
  for (const route of allRoutes) {
    for (const locale of ['zh', 'en']) {
      if (!localizedPages.get(locale).has(route)) fail(`${locale} navigation is missing counterpart ${route}`)
    }
    const source = route === 'index' ? '/' : `/${route}`
    const destination = route === 'index' ? '/zh' : `/zh/${route}`
    const matches = (docsConfig.redirects ?? []).filter((redirect) => redirect.source === source)
    if (matches.length !== 1 || matches[0].destination !== destination) {
      fail(`legacy route ${source} must redirect exactly once to ${destination}`)
    }
  }
}

function collectGroupLabels(value, labels = new Set()) {
  if (Array.isArray(value)) {
    for (const item of value) collectGroupLabels(item, labels)
    return labels
  }

  if (!value || typeof value !== 'object') return labels
  if (typeof value.group === 'string') labels.add(value.group)

  for (const child of Object.values(value)) collectGroupLabels(child, labels)
  return labels
}

function resolvePageFile(page) {
  const candidates = [`${page}.mdx`, `${page}.md`, join(page, 'index.mdx'), join(page, 'index.md')]
  return candidates.find((candidate) => existsSync(join(projectRoot, candidate)))
}

function walkPublicPages(directory = projectRoot) {
  const pages = []
  for (const entry of readdirSync(directory)) {
    const absolutePath = join(directory, entry)
    const relativePath = relative(projectRoot, absolutePath)
    const topLevel = relativePath.split(sep)[0]

    if (ignoredFiles.has(relativePath)) continue

    if (statSync(absolutePath).isDirectory()) {
      if (!ignoredDirectories.has(topLevel)) pages.push(...walkPublicPages(absolutePath))
      continue
    }

    if (!['.md', '.mdx'].includes(extname(entry))) continue
    pages.push(normalizedPagePath(relativePath.split(sep).join('/')))
  }
  return pages
}

function validateMintIgnore() {
  const mintIgnorePath = join(projectRoot, '.mintignore')
  if (!existsSync(mintIgnorePath)) {
    fail('missing root .mintignore')
    return
  }

  const patterns = new Set(
    readFileSync(mintIgnorePath, 'utf8')
      .split(/\r?\n/u)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#')),
  )

  for (const requiredPath of requiredIgnoredPaths) {
    if (!patterns.has(requiredPath)) fail(`.mintignore must contain ${requiredPath}`)
  }
}

function validateSourceRevisions() {
  const evidence = readJson('validation/source-revisions.json')
  if (!evidence) return

  const sources = Array.isArray(evidence.sources) ? evidence.sources : []
  for (const repository of requiredSources) {
    const source = sources.find((candidate) => candidate.repository === repository)
    if (!source) {
      fail(`validation/source-revisions.json is missing ${repository}`)
      continue
    }
    if (!/^[0-9a-f]{40}$/u.test(source.commit ?? '')) {
      fail(`${repository} must use a full 40-character commit SHA`)
    }
    if (!/^\d{4}-\d{2}-\d{2}$/u.test(source.verifiedAt ?? '')) {
      fail(`${repository} must include verifiedAt in YYYY-MM-DD format`)
    }
  }
}

function validateGithubNavbar(docsConfig) {
  const links = Array.isArray(docsConfig.navbar?.links) ? docsConfig.navbar.links : []
  const githubLinks = links.filter((link) => link?.label === 'GitHub')

  if (githubLinks.length !== 1) {
    fail('docs.json navbar.links must contain exactly one link labeled GitHub')
    return
  }

  const [githubLink] = githubLinks
  if (githubLink.href !== githubUrl) {
    fail(`the global GitHub link must target exactly ${githubUrl}`)
    return
  }

  try {
    const target = new URL(githubLink.href)
    if (target.protocol !== 'https:' || target.origin !== 'https://github.com') {
      fail('the global GitHub link must be an external HTTPS GitHub URL')
    }
  } catch {
    fail('the global GitHub link href must be a valid external URL')
  }
}

function main() {
  validateMintIgnore()
  validateSourceRevisions()

  const docsConfig = readJson('docs.json')
  if (!docsConfig) return
  validateGithubNavbar(docsConfig)

  const navigation = docsConfig.navigation
  if (!navigation) {
    fail('docs.json is missing navigation')
    return
  }

  validateLanguages(docsConfig)

  const navigatedPages = collectNavigationPages(navigation)
  const groupLabels = collectGroupLabels(navigation)
  if (groupLabels.has('API')) {
    fail('docs.json navigation must not use the Mintlify-reserved group title API')
  }

  for (const page of navigatedPages) {
    if (!resolvePageFile(page)) fail(`navigation page ${page} has no .md or .mdx file`)
  }

  const allowlist = readOptionalJson('validation/public-page-allowlist.json', [])
  if (!Array.isArray(allowlist) || allowlist.some((page) => typeof page !== 'string')) {
    fail('validation/public-page-allowlist.json must be an array of page paths')
    return
  }
  const intentionalPages = new Set(allowlist.map(normalizedPagePath))
  const publicPages = new Set([...navigatedPages, ...intentionalPages, ...walkPublicPages()])

  for (const page of publicPages) {
    if (!/^(zh|en)\//u.test(page)) fail(`public page ${page} must have a zh/ or en/ prefix`)
    if (normalizedPagePath(page).split('/').includes('api')) {
      fail(`public page ${page} must not use the Mintlify-reserved /api path segment`)
    }
  }

  for (const page of publicPages) {
    const file = resolvePageFile(page)
    if (file) {
      const content = readFileSync(join(projectRoot, file), 'utf8')
      const locale = page.split('/')[0]
      for (const match of content.matchAll(/(?:\]\(|href=["'])\/(zh|en|app|hub|runtime|sdk|guides)(?:\/|[)#"'])/gu)) {
        if (match[1] !== locale) fail(`${page} has a cross-language or unprefixed internal link: ${match[0]}`)
      }
    }
    if (!navigatedPages.has(page) && !intentionalPages.has(page)) {
      fail(`public page ${page} is neither navigated nor intentionally allowlisted`)
    }
  }

  if (!process.exitCode) {
    console.log(`navigation validation passed: ${navigatedPages.size} navigated pages`)
  }
}

main()
