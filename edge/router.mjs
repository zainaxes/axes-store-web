const pagesOrigin = 'https://axes-store-web.pages.dev'
const files = new Set(['/', '/index.html', '/favicon.ico', '/figma.svg', '/store.svg', '/roblox.svg'])

export function isStorefront(method, pathname) {
  if (method !== 'GET' && method !== 'HEAD') return false
  return (
    files.has(pathname) ||
    /^\/assets\/index-[\w-]+\.(?:css|js)$/.test(pathname) ||
    /^\/media\/[a-z0-9]+\/[a-z0-9]+\.webp$/.test(pathname) ||
    /^\/rail\/[a-z]+-(?:regular|filled)\.svg$/.test(pathname)
  )
}

export default {
  async fetch(request) {
    const { pathname } = new URL(request.url)
    // On a Cloudflare Route, fetch(request) reaches the existing Custom Domain Worker.
    if (!isStorefront(request.method, pathname)) return fetch(request)
    const url = new URL(pagesOrigin)
    url.pathname = pathname === '/index.html' ? '/' : pathname
    if (pathname === '/favicon.ico') url.pathname = '/store.svg'
    const headers = new Headers()
    for (const name of ['If-None-Match', 'If-Modified-Since', 'Range']) {
      if (request.headers.has(name)) headers.set(name, request.headers.get(name))
    }
    try {
      const response = await fetch(url, { method: request.method, headers, redirect: 'manual' })
      if (response.status < 500) return response
    } catch (error) {
      console.error('Pages fetch failed', error.message)
    }
    return fetch(request)
  },
}
