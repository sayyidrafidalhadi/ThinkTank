import { chromium } from 'playwright'

const browser = await chromium.launch()
const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
const page = await desktop.newPage()
const errors = []
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
})
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))

await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(500)
await page.screenshot({ path: 'shots/01-dashboard.png', fullPage: true })

await page.getByRole('button', { name: 'Botanical Registry' }).click()
await page.waitForTimeout(400)
await page.screenshot({ path: 'shots/02-registry.png', fullPage: true })

await page.getByRole('button', { name: /Malabar Tamarind/ }).click()
await page.waitForTimeout(500)
await page.screenshot({ path: 'shots/03-passport.png' })
await page.keyboard.press('Escape')
await page.waitForTimeout(300)

await page.getByRole('button', { name: 'Register QR tag' }).click()
await page.waitForTimeout(300)
await page.screenshot({ path: 'shots/04-add-tag.png' })
await page.keyboard.press('Escape')
await page.waitForTimeout(300)

await page.getByRole('button', { name: 'Circularity' }).click()
await page.waitForTimeout(400)
await page.screenshot({ path: 'shots/05-calculator.png', fullPage: true })

await page.getByRole('button', { name: 'PRISM Audits' }).click()
await page.waitForTimeout(400)
await page.screenshot({ path: 'shots/06-audits.png', fullPage: true })

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
const mobilePage = await mobile.newPage()
mobilePage.on('pageerror', (error) => errors.push(`mobile pageerror: ${error.message}`))
await mobilePage.goto('http://localhost:5173/', { waitUntil: 'networkidle' })
await mobilePage.evaluate(() => document.fonts.ready)
await mobilePage.waitForTimeout(500)
await mobilePage.screenshot({ path: 'shots/07-mobile.png', fullPage: true })

console.log(JSON.stringify({ errors, title: await page.title() }, null, 2))
await browser.close()
