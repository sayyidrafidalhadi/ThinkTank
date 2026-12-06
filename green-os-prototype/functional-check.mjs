import { chromium } from 'playwright'

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
const page = await context.newPage()
const errors = []
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
})
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))

const results = []
const check = (name, condition, detail = '') => {
  results.push({ name, pass: Boolean(condition), detail })
  if (!condition) errors.push(`FAILED: ${name} ${detail}`)
}

await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' })
await page.evaluate(() => document.fonts.ready)

// Seed count and reset baseline.
await page.getByRole('button', { name: 'Botanical Registry' }).click()
const seedCount = await page.locator('article, button').filter({ hasText: 'MDN-PNR-001' }).count()
check('Registry renders seeded tag MDN-PNR-001', seedCount > 0)

// Passport + audit.
await page.getByRole('button', { name: /Malabar Tamarind/ }).click()
const dialog = page.getByRole('dialog')
check('Passport drawer opens', await dialog.isVisible())
const original = await dialog.innerText()
check('Passport shows custodian', original.includes('Hostel Wing B — Room 204'))

await dialog.getByLabel('Audit health outcome').selectOption('Dry-Season Check')
await dialog.getByRole('button', { name: 'Log audit' }).click()
await page.waitForTimeout(300)
const afterAudit = await dialog.innerText()
check('Audit updates health status', afterAudit.includes('DRY-SEASON CHECK'))
check('Audit logs a new event', (afterAudit.match(/Watering & health audit/g) || []).length >= 2)

// Timeline view.
await dialog.getByRole('heading', { name: 'Stewardship record' }).scrollIntoViewIfNeeded()
await page.screenshot({ path: 'shots/08-passport-timeline.png' })

// Handover.
await dialog.getByLabel('Incoming batch').selectOption('Eco Club Core Team 2026–27')
await dialog.getByRole('button', { name: 'Handover', exact: true }).click()
await page.waitForTimeout(300)
const afterHandover = await dialog.innerText()
check('Handover updates custodian', afterHandover.includes('Eco Club Core Team 2026–27'))
check('Handover logs an event', afterHandover.includes('Annual stewardship handover executed'))
await page.getByRole('button', { name: 'Done' }).click()

// Persistence across reload.
await page.reload({ waitUntil: 'networkidle' })
await page.getByRole('button', { name: 'Botanical Registry' }).click()
await page.getByRole('button', { name: /Malabar Tamarind/ }).click()
const persisted = await page.getByRole('dialog').innerText()
check('Status persists after reload', persisted.includes('DRY-SEASON CHECK'))
check('Custodian persists after reload', persisted.includes('Eco Club Core Team 2026–27'))
await page.getByRole('button', { name: 'Done' }).click()

// Register a new tag.
await page.getByRole('button', { name: 'Register QR tag' }).click()
const addDialog = page.getByRole('dialog')
await addDialog.getByPlaceholder('e.g. Garcinia gummi-gutta').fill('Ficus benghalensis')
await addDialog.getByPlaceholder('e.g. Malabar Tamarind (Kudampuli)').fill('Banyan (Aal)')
await addDialog.getByPlaceholder('e.g. Hostel Wing B — Room 204').fill('Hostel Wing E — Eco Club')
await addDialog.getByPlaceholder('Species story, soil conditions or care schedule…').fill('Live stage registration test.')
await addDialog.getByRole('button', { name: 'Register tag' }).click()
await page.waitForTimeout(500)
const newPassport = page.getByRole('dialog')
const newText = await newPassport.innerText()
check('New tag ID generated', newText.includes('MDN-PNR-043'), newText.slice(0, 120))
check('New tag passport opens', newText.includes('Banyan (Aal)'))
await page.screenshot({ path: 'shots/09-new-tag.png' })
await page.getByRole('button', { name: 'Done' }).click()
await page.waitForTimeout(200)
check('New tag card appears in registry', (await page.getByText('Banyan (Aal)').count()) > 0)

// Search filter.
await page.getByLabel('Search botanical registry').fill('sandalwood')
await page.waitForTimeout(200)
check('Search narrows registry', (await page.getByText('Sandalwood & Neem').count()) > 0)
check('Search hides non-matches', (await page.getByText('Malabar Tamarind (Kudampuli)').count()) === 0)
await page.getByRole('button', { name: 'Reset filters' }).click()

// Calculator.
await page.getByRole('button', { name: 'Circularity' }).click()
const before = await page.locator('main').innerText()
await page.getByLabel('Residential students on campus').evaluate((el) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  setter.call(el, '1200')
  el.dispatchEvent(new Event('input', { bubbles: true }))
  el.dispatchEvent(new Event('change', { bubbles: true }))
})
await page.waitForTimeout(300)
const after = await page.locator('main').innerText()
check('Calculator updates with student slider', before !== after)

// Audits + sort.
await page.getByRole('button', { name: 'PRISM Audits' }).click()
await page.selectOption('select', 'handover')
await page.waitForTimeout(200)
const tableText = await page.locator('table tbody').innerText()
check('Audit sort control renders table', tableText.length > 0)

// Persistence of new tag across reload.
await page.reload({ waitUntil: 'networkidle' })
await page.getByRole('button', { name: 'Botanical Registry' }).click()
check('New tag persists after reload', (await page.getByText('Banyan (Aal)').count()) > 0)
check('Registry count is 17', (await page.getByText('17', { exact: true }).count()) > 0)

// Reset.
page.on('dialog', (d) => d.accept())
await page.getByRole('button', { name: 'Reset demo data' }).click()
await page.waitForTimeout(400)
check('Reset removes new tag', (await page.getByText('Banyan (Aal)').count()) === 0)

console.log(JSON.stringify({ results, errors }, null, 2))
await browser.close()
