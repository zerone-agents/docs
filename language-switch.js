// @ts-check
// Mintlify loads root JavaScript on every page. Keep native locale navigation
// as the fallback; enhance only the known desktop/mobile header containers.
(() => {
  /** @param {string} pathname @param {'zh' | 'en'} locale */
  function localizedPath(pathname, locale) {
    return pathname.replace(/^\/(zh|en)(?=\/|$)/u, `/${locale}`)
  }

  // A small pure seam for routing regression tests; never used in the browser.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { localizedPath }
    return
  }

  /** @param {Element} host @param {string} locale */
  function mount(host, locale) {
    let group = host.querySelector(':scope > .zerone-language-switch')
    if (!group) {
      group = document.createElement('nav')
      group.className = 'zerone-language-switch'
      for (const [code, label] of [['zh', '中文'], ['en', 'EN']]) {
        if (code === 'en') {
          const divider = document.createElement('span')
          divider.textContent = '/'
          divider.setAttribute('aria-hidden', 'true')
          group.append(divider)
        }
        const link = document.createElement('a')
        link.textContent = label
        link.dataset.locale = code
        link.hreflang = code
        link.lang = code
        link.setAttribute('aria-label', code === 'zh' ? '切换到中文' : 'Switch to English')
        group.append(link)
      }
      host.append(group)
    }
    const label = locale === 'zh' ? '语言' : 'Language'
    if (group.getAttribute('aria-label') !== label) group.setAttribute('aria-label', label)
    for (const link of group.querySelectorAll('a')) {
      const code = link.dataset.locale === 'zh' ? 'zh' : 'en'
      // Translated heading slugs differ, so start at the corresponding page
      // rather than carrying a potentially broken fragment across languages.
      const href = localizedPath(location.pathname, code) + location.search
      if (link.getAttribute('href') !== href) link.setAttribute('href', href)
      if (code === locale) {
        if (!link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'page')
      } else if (link.hasAttribute('aria-current')) link.removeAttribute('aria-current')
    }
  }

  function update() {
    const locale = location.pathname.match(/^\/(zh|en)(?:\/|$)/u)?.[1]
    if (!locale) return
    const desktop = document.querySelector('#navbar #theme-preference-menu-trigger')?.parentElement?.parentElement
    const mobile = document.querySelector('#navbar #search-bar-entry-mobile')?.parentElement
    if (desktop) mount(desktop, locale)
    if (mobile) mount(mobile, locale)
  }

  let pending = false
  const observer = new MutationObserver(() => {
    if (pending) return
    pending = true
    requestAnimationFrame(() => {
      pending = false
      update()
    })
  })
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-current-path'],
  })
  window.addEventListener('popstate', update)
  update()
})()
