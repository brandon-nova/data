import { chromium } from '@playwright/test'

const browser = await chromium.launch()
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  })
  await page.goto('http://127.0.0.1:5173')
  await page.locator('.hero .pipeline-overview-wide').waitFor()
  await page.addStyleTag({
    content:
      '.navigation,.journey-progress,.hero-ground{display:none!important}.hero{min-height:0}.hero-copy{top:12%}.hero h1{font-size:94px}.hero-role{font-size:23px;margin-top:18px}.hero-statement{font-size:34px;margin-top:23px}',
  })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(2000)
  await page.screenshot({ path: 'public/og-image.png' })
} finally {
  await browser.close()
}
