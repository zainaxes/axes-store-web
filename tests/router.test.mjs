import test from 'node:test'
import assert from 'node:assert/strict'
import { relative } from 'node:path'
import { readdir } from 'node:fs/promises'
import { isStorefront } from '../edge/router.mjs'

test('all Vite output and app artwork goes to Pages', async () => {
  const files = await readdir('dist', { recursive: true, withFileTypes: true })
  for (const file of files.filter(item => item.isFile() && item.name !== 'LICENSE.txt')) {
    const path = relative('dist', file.parentPath + '/' + file.name)
    assert.ok(isStorefront('GET', '/' + path.replaceAll('\\', '/')), path)
  }
  assert.ok(isStorefront('GET', '/'))
  assert.ok(isStorefront('HEAD', '/'))
  assert.ok(isStorefront('GET', '/favicon.ico'))
})

test('existing API, update checks, app pages and icons stay on the origin Worker', () => {
  for (const path of ['/api/catalog', '/catalog.json', '/app/lawaih', '/app/savebin',
    '/api/check-update', '/api/download/savebin/android', '/assets/apps/savebin/icon.png',
    '/app.js', '/styles.css', '/api/health']) {
    assert.equal(isStorefront('GET', path), false, path)
  }
  assert.equal(isStorefront('POST', '/'), false)
})
