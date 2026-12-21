import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

let server, browser, address
before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 4197 } })
  address = server.resolvedUrls.local[0]
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true })
})
after(async () => {
  await browser?.close()
  await server?.close()
})

async function open(t, width = 1366, height = 815) {
  const page = await browser.newPage({ viewport: { width, height } })
  const errors = []
  page.setDefaultTimeout(4000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await page.goto(address)
  const l = (selector) => page.locator(selector)
  const wait = (ms) => page.waitForTimeout(ms)
  const ready = () => l('.skeleton').waitFor({ state: 'detached' })
  const click = (name) => page.getByRole('button', { name, exact: true }).first().click()
  const nav = async (tab) => {
    await l('nav button[aria-label="' + tab + '"]').click()
    await l('.skeleton').waitFor({ state: 'attached' })
    await ready()
    assert.equal(await l('nav [aria-current]').getAttribute('aria-label'), tab)
  }
  const scroll = async (y) => {
    await page.mouse.move(3, 4)
    await l('main').evaluate((el, y) => (el.scrollTop = y), y)
    await wait(250)
  }
  await ready()
  return { page, l, wait, click, nav, scroll, ready }
}

test('every listing opens with a working gallery and every local image decodes', async (t) => {
  const { page, l } = await open(t)
  const records = JSON.parse(await readFile('src/metadata.json', 'utf8'))
  assert.ok(Object.keys(records).length >= 18)
  const images = (await readdir('dist/media', { recursive: true }))
    .filter((i) => i.endsWith('.webp'))
    .map((i) => '/media/' + i.replaceAll('\\', '/'))
  images.push('/store.svg', '/figma.svg', '/roblox.svg')
  images.push(
    ...(await readdir('dist/rail')).filter((name) => name.endsWith('.svg')).map((name) => '/rail/' + name),
  )
  const failures = await page.evaluate(async (paths) => {
    const bad = []
    for (let i = 0; i < paths.length; i += 8)
      await Promise.all(
        paths.slice(i, i + 8).map(async (path) => {
          const img = new Image()
          img.src = path
          try {
            await img.decode()
            if (!img.naturalWidth) bad.push(path)
          } catch {
            bad.push(path)
          }
        }),
      )
    return bad
  }, images)
  assert.deepEqual(failures, [])
  for (const [id, meta] of Object.entries(records)) {
    assert.ok(meta.publisher && meta.developer && meta.rating && meta.date && meta.size && meta.age, id)
    await page.goto(address + '#' + id)
    await page.waitForFunction(
      (name) => document.querySelector('.heroInfo img')?.src.includes('/' + name),
      id,
    )
    assert.equal(await l('.gallery img').count(), 4)
    assert.equal(await l('.compact').count(), 7)
    assert.equal(await l('.toggle').count(), 2)
    await page.evaluate(async () => {
      await Promise.all(Array.from(document.images, (img) => img.decode()))
    })
  }
  t.diagnostic(images.length + ' local images and ' + Object.keys(records).length + ' detail pages')
})

test('tab transitions, instant search, category results and history', async (t) => {
  const { page, l, nav, click, ready } = await open(t)
  for (const tab of ['Apps', 'AI Hub', 'Themes', "What's New", 'Library', 'Downloads', 'Home', 'Gaming'])
    await nav(tab)
  await click('Shooter')
  assert.equal(await l('h1').textContent(), 'Shooter')
  await l('.poster').first().click()
  await l('.discover .compact').first().click()
  await click('Back')
  await l('.identity h1').filter({ hasText: 'ARC Raiders' }).waitFor()
  await click('Back')
  await l('h1').filter({ hasText: 'Shooter' }).waitFor()
  await click('Back')
  await l('.categories').waitFor()
  await ready()
  const field = l('.search input')
  await field.fill('vs code')
  await l('.suggestions strong').filter({ hasText: 'Visual Studio Code' }).waitFor()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await l('.identity h1').filter({ hasText: 'Visual Studio Code' }).waitFor()
  await field.fill('Minecraft')
  await page.keyboard.press('Enter')
  await l('.gameGrid').waitFor()
  assert.ok((await l('.poster').count()) >= 4)
})

test('hover intent cancels on exit and scroll, previews accept input, back restores scroll', async (t) => {
  const { page, l, wait, scroll, click } = await open(t)
  const row = l('.listCard').first()
  await row.hover()
  await wait(90)
  await page.mouse.move(1, 1)
  await wait(320)
  assert.equal(await l('.preview').count(), 0)
  await row.hover()
  await l('.rowPreview').waitFor()
  await l('.rowPreview .action').click()
  await l('.rowPreview .progress').waitFor()
  await scroll(1200)
  assert.equal(await l('.rowPreview').count(), 0)
  const y = await l('main').evaluate((e) => e.scrollTop)
  await l('.poster').nth(2).hover()
  await l('.posterPreview').waitFor()
  await click('More info')
  await l('.bundle').waitFor()
  assert.equal(await l('.bundle .poster').count(), 3)
  await click('Back')
  await l('.trending').first().waitFor()
  assert.ok(Math.abs((await l('main').evaluate((e) => e.scrollTop)) - y) < 2)
})

test('pinned action, gallery, expanding panels and wish list', async (t) => {
  const { page, l, scroll, click, nav, wait } = await open(t)
  await l('.listCard').first().click()
  assert.equal(await l('.stickyBar').isVisible(), false)
  await scroll(325)
  assert.equal(await l('.stickyBar').isVisible(), true)
  assert.equal(Math.round((await l('.stickyBar').boundingBox()).y), 48)
  await click('Next screenshots')
  await wait(500)
  assert.ok((await l('.gallery').evaluate((el) => el.scrollLeft)) > 0)
  await l('.gallery button').nth(1).click()
  await page.keyboard.press('ArrowRight')
  assert.match(await l('dialog img').getAttribute('src'), /s2.webp/)
  await page.keyboard.press('ArrowLeft')
  assert.match(await l('dialog img').getAttribute('src'), /s1.webp/)
  await page.keyboard.press('Escape')
  assert.equal(await l('dialog').isVisible(), false)
  for (const control of await l('.toggle').all()) {
    await control.click()
    await wait(260)
    assert.match(await control.textContent(), /Show less/)
    await control.click()
    await wait(260)
  }
  await scroll(0)
  assert.equal(await l('.stickyBar').isVisible(), false)
  await click('More options')
  await click('Add to wish list')
  await nav('Library')
  await click('Wish list')
  assert.match(await l('.entry').textContent(), /Roblox/)
})

test('download, pause, resume after reload, completion and cancellation', async (t) => {
  const { page, l, scroll, click, nav, wait } = await open(t)
  await l('.listCard').nth(3).click()
  await click('Get')
  await scroll(340)
  assert.match(await l('.stickyBar .action').textContent(), /Downloading/)
  await nav('Downloads')
  await click('Pause')
  const status = await l('.transfer').textContent()
  await wait(300)
  assert.equal(await l('.transfer').textContent(), status)
  await page.reload()
  await l('.transfer').waitFor()
  assert.equal(await l('.transfer').textContent(), status)
  await click('Resume')
  await nav('Library')
  await l('.entry .line').click()
  await l('.heroInfo .action').filter({ hasText: 'Downloading 100%' }).waitFor({ timeout: 10000 })
  await l('.heroInfo .action').filter({ hasText: 'Open' }).waitFor()
  await nav('Downloads')
  assert.match(await l('.entry').textContent(), /WhatsApp.*Open/)
  await nav('Home')
  await l('.listCard').first().click()
  await click('Get')
  await nav('Downloads')
  await click('Cancel download')
  assert.equal(await l('.entry').count(), 1)
})

test('theme download applies locally and the shell can minimize and restore', async (t) => {
  const { l, nav, click } = await open(t)
  await nav('Themes')
  await l('.slide').click()
  await click('Get')
  await l('.heroInfo .action').filter({ hasText: 'Apply theme' }).waitFor({ timeout: 10000 })
  await click('Apply theme')
  await l('.desktop.themed').waitFor()
  await click('Minimize')
  await click('Restore Axes Store')
  await click('Remove theme')
  await l('.desktop.themed').waitFor({ state: 'detached' })
})

test('carousel advances after six seconds, pauses on hover and navigates manually', async (t) => {
  const { l, wait, click } = await open(t)
  await l('.carousel').hover()
  await wait(6200)
  assert.equal(await l('.slide-sale').count(), 1)
  await click('Next slide')
  await l('.slide-forza').waitFor()
  await click('Previous slide')
  await l('.slide-sale').waitFor()
  await l('.brand').hover()
  await l('.slide-forza').waitFor({ timeout: 7000 })
})

test('compact canvas keeps global and detail controls on screen', async (t) => {
  const { page, l, nav, scroll } = await open(t, 390, 844)
  await nav('Gaming')
  await l('.slide').click()
  await l('.bundle').waitFor()
  for (const y of [0, 480]) {
    await scroll(y)
    const bounds = await l((y ? '.pinned' : '.heroInfo') + ' .action').boundingBox()
    assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 390)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
})
