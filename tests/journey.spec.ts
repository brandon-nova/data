import { test, expect, type Page } from '@playwright/test'
import { chapters } from '../src/content/chapters'

async function capture(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready)
  await expect
    .poll(
      async () => {
        const screenshot = await page.screenshot({
          path: `test-results/screenshots/${test.info().project.name}/${name}.png`,
          animations: 'disabled',
        })
        return page.evaluate(async (base64) => {
          const image = new Image()
          image.src = `data:image/png;base64,${base64}`
          await image.decode()
          const canvas = document.createElement('canvas')
          canvas.width = 100
          canvas.height = 100
          const context = canvas.getContext('2d')!
          context.drawImage(image, 0, 0, 100, 100)
          const pixels = context.getImageData(0, 0, 100, 100).data
          const colors = new Set<string>()
          for (let i = 0; i < pixels.length; i += 4)
            colors.add(`${pixels[i]},${pixels[i + 1]},${pixels[i + 2]}`)
          return colors.size
        }, screenshot.toString('base64'))
      },
      {
        timeout: 15000,
        message: `${name} must contain painted content, not an empty compositor frame`,
      },
    )
    .toBeGreaterThan(50)
}

test('navigation, detail tabs, focus restoration, and experience index', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/?no-webgl')
  await expect(
    page.getByRole('heading', { name: 'Brandon Nova', exact: true }),
  ).toBeVisible()
  await expect(page.locator('.hero-statement')).toHaveText(
    'End to End Case Studies',
  )
  await expect(
    page.locator(
      '.hero-coordinate, .hero-edition, .chapter-baseline, .stage-caption, .diagram-key',
    ),
  ).toHaveCount(0)
  await expect(
    page.getByText('Still asking better questions.', { exact: true }),
  ).toHaveCount(0)
  await page.getByRole('button', { name: 'Journey', exact: true }).click()
  await page
    .locator('#chapter-menu')
    .getByRole('link', { name: /05.*Validation/ })
    .click()
  await expect(page).toHaveURL(/#validation$/)
  const trigger = page.locator('#validation .case-link')
  await trigger.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  for (const tab of ['ask', 'decide', 'investigate', 'build']) {
    await page
      .locator('.detail-tabs')
      .getByRole('button', { name: tab, exact: true })
      .click()
    await expect(page).toHaveURL(new RegExp(`#validation/${tab}$`))
    await expect(page.locator('.technical-content')).toBeVisible()
  }
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(trigger).toBeFocused()
  await page.getByRole('button', { name: 'Experience', exact: true }).click()
  await page
    .locator('.experience-list summary')
    .filter({ hasText: 'AEP / IBM Consulting' })
    .click()
  await expect(
    page.getByText('Python configuration generation', { exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Close panel' }).click()
  await expect(page.locator('#validation .data-scene')).toHaveAttribute(
    'data-static',
    'true',
  )
  await expect(page.locator('#validation .data-diagram')).toBeVisible()
  expect(errors).toEqual([])
})

test('validation correction, configuration allowlists, and reset', async ({
  page,
}) => {
  await page.goto('/?no-webgl#validation/build')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('QUARANTINED / UNIT MISMATCH')).toBeVisible()
  await dialog.getByRole('button', { name: 'Validation', exact: true }).click()
  await expect(dialog.getByText('×1,000', { exact: true })).toBeVisible()
  await dialog.getByRole('button', { name: 'Apply correction & rerun' }).click()
  await expect(dialog.getByText('CORRECTED / CHECKS PASSED')).toBeVisible()
  await expect(page.locator('.corrected-plate')).toContainText('13,800 V')
  await expect(dialog.getByText('×1', { exact: true })).toBeVisible()
  await dialog
    .getByRole('combobox', { name: 'Attribute', exact: true })
    .selectOption('rated_power_va')
  await expect(dialog.locator('pre').last()).toContainText(
    '"expected_unit": "VA"',
  )
  await dialog
    .getByRole('combobox', { name: 'Expected unit' })
    .selectOption('V')
  await expect(dialog.getByRole('alert')).toContainText(
    'Expected unit must match',
  )
  await dialog
    .getByRole('combobox', { name: 'Expected unit' })
    .selectOption('VA')
  await dialog
    .getByRole('combobox', { name: 'Validation rule' })
    .selectOption('positive_value')
  await dialog.getByRole('button', { name: 'View corresponding SQL' }).click()
  await expect(dialog.locator('pre').last()).toContainText(
    'rated_power_va <= 0',
  )
  await dialog.getByRole('button', { name: 'Reset synthetic failure' }).click()
  await expect(dialog.getByText('QUARANTINED / UNIT MISMATCH')).toBeVisible()
})

test('schema, representations, cycle handling, XML, and transformations', async ({
  page,
}) => {
  await page.goto('/?no-webgl#modeling/build')
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'terminals many' }).click()
  await expect(dialog.getByRole('table')).toContainText('T-02')
  await dialog
    .locator('.detail-tabs')
    .getByRole('button', { name: 'decide' })
    .click()
  await dialog.getByRole('button', { name: 'Typed columns' }).click()
  await expect(dialog.locator('pre')).toContainText('13800')
  await dialog
    .locator('.detail-tabs')
    .getByRole('button', { name: 'investigate' })
    .click()
  await dialog.getByRole('button', { name: 'Traverse next reference' }).click()
  await dialog.getByRole('button', { name: 'Traverse next reference' }).click()
  await expect(dialog.locator('p[role="status"]')).toContainText(
    'Already visited TX-00427',
  )
  await dialog.getByRole('button', { name: 'Close panel' }).click()
  await page.goto('/?no-webgl#ingestion/build')
  await expect(dialog.locator('pre')).toContainText(
    '<PowerTransformer id="TX-00427">',
  )
  await dialog.getByRole('button', { name: 'Copy XML code' }).click()
  await expect(dialog.getByRole('status')).toHaveText(/Copied|Copy unavailable/)
  await dialog
    .locator('.architecture')
    .getByRole('button', { name: /Snowpipe/ })
    .click()
  await expect(dialog.locator('.architecture-note')).toContainText(
    'file-ingestion',
  )
  await dialog.getByRole('button', { name: 'Close panel' }).click()
  await page.goto('/?no-webgl#transformation/build')
  for (const tab of ['Python', 'SQL', 'Output', 'Input']) {
    await dialog.getByRole('button', { name: tab, exact: true }).click()
    await expect(dialog.locator('pre')).not.toBeEmpty()
  }
  await expect(dialog.locator('.computed-output')).toContainText('13,800 V')
})

test('staffing filtering, profile inspection, lineage, and replay', async ({
  page,
}) => {
  await page.goto('/?no-webgl#consumption/build')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('status')).toContainText(
    '2 fictional profiles match',
  )
  await dialog.getByRole('button', { name: /Avery Chen/ }).click()
  await expect(dialog.locator('.profile-detail')).toContainText('January')
  await dialog.getByLabel('Find expertise').fill('SQL retail February')
  await expect(dialog.getByRole('status')).toContainText(
    '1 fictional profiles match',
  )
  await dialog.getByRole('button', { name: /Morgan Reed/ }).click()
  await expect(dialog.locator('.profile-detail')).toContainText('Retail')
  await dialog
    .locator('.asset-values')
    .getByRole('button', { name: /Rated power/ })
    .click()
  await expect(dialog.locator('.lineage-trace')).toContainText('2.5 MVA')
  await dialog.getByRole('button', { name: "When I don't know yet" }).click()
  await expect(
    dialog.getByRole('heading', { name: 'Verify and document' }),
  ).toBeVisible()
  await dialog.getByRole('button', { name: 'Close panel' }).click()
  await page.getByRole('link', { name: 'Replay journey' }).click()
  await expect(page).toHaveURL(/#top$/)
})

test('all chapters and all technical sections render with no horizontal overflow', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?no-webgl')
  for (const chapter of chapters) {
    await page.goto(`/?no-webgl#${chapter.id}/ask`)
    const dialog = page.getByRole('dialog')
    for (const tab of ['ask', 'build', 'decide', 'investigate']) {
      await dialog
        .locator('.detail-tabs')
        .getByRole('button', { name: tab, exact: true })
        .click()
      await expect(dialog.locator('.technical-content')).toBeVisible()
      expect(
        await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true)
    }
    await dialog.getByRole('button', { name: 'Close panel' }).click()
  }
  for (const width of [375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
  }
})

test('data lineage renders and scrolling is reversible; capture chapter and mobile compositions', async ({
  page,
  browser,
}) => {
  test.setTimeout(120000)
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('/')
  await expect(page.locator('.hero .pipeline-overview')).toBeVisible({
    timeout: 15000,
  })
  await capture(page, 'hero')
  for (const chapter of chapters) {
    await page.evaluate(
      (id) =>
        document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }),
      chapter.id,
    )
    await page.waitForTimeout(700)
    await capture(page, chapter.id)
  }
  await page.locator('#about').scrollIntoViewIfNeeded()
  await capture(page, 'closing')
  await page.goto('/#validation/build')
  await expect(page.locator('.validation-lab')).toBeVisible()
  await capture(page, 'technical-panel')
  await page.getByRole('button', { name: 'Close panel' }).click()
  for (const chapter of [...chapters].reverse()) {
    await page.evaluate(
      (id) =>
        document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }),
      chapter.id,
    )
    await expect(
      page.locator(`.journey-progress a[href="#${chapter.id}"]`),
    ).toHaveAttribute('aria-current', 'step')
  }
  for (const width of [375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
  }
  await page.close()
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
  })
  const mobile = await mobileContext.newPage()
  mobile.on('pageerror', (error) => errors.push(error.message))
  mobile.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await mobile.goto('http://127.0.0.1:4173/')
  await expect(mobile.locator('.hero .pipeline-overview-mobile')).toBeVisible({
    timeout: 15000,
  })
  await mobile.waitForTimeout(1200)
  await capture(mobile, 'mobile-hero')
  await mobile.goto('http://127.0.0.1:4173/#validation')
  await expect(mobile.locator('.mobile-stage')).toContainText('Validation')
  await mobile.waitForTimeout(1200)
  await capture(mobile, 'mobile-chapter')
  await mobile.locator('#validation .case-link').click()
  await expect(mobile.locator('.validation-lab')).toBeVisible()
  await capture(mobile, 'mobile-panel')
  await mobile.keyboard.press('Escape')
  await mobile.emulateMedia({ reducedMotion: 'reduce' })
  await mobile.goto('http://127.0.0.1:4173/#modeling')
  await expect(mobile.locator('#modeling .data-diagram')).toBeVisible()
  await expect(mobile.locator('#modeling .data-scene')).toHaveAttribute(
    'data-static',
    'true',
  )
  await mobileContext.close()
  expect(errors).toEqual([])
})

test('scrolling moves the record along real lineage without a camera or WebGL', async ({
  page,
}) => {
  await page.goto('/#transformation')
  const scene = page.locator('#transformation .data-scene')
  await expect(scene).toHaveAttribute('data-stage', 'transformation')
  await expect
    .poll(() =>
      page.evaluate(() =>
        Math.abs(
          scrollY - document.getElementById('transformation')!.offsetTop,
        ),
      ),
    )
    .toBeLessThanOrEqual(1)
  await expect(scene).toHaveAttribute('data-progress', '0.000')
  const before = await scene
    .locator('.traveling-record')
    .getAttribute('transform')
  await page.evaluate(() =>
    scrollBy({ top: innerHeight * 0.3, behavior: 'instant' }),
  )
  await expect
    .poll(async () => Number(await scene.getAttribute('data-progress')))
    .toBeGreaterThan(0.2)
  expect(
    await scene.locator('.traveling-record').getAttribute('transform'),
  ).not.toBe(before)
  await page.evaluate(() =>
    document
      .getElementById('transformation')
      ?.scrollIntoView({ behavior: 'instant' }),
  )
  await expect(scene).toHaveAttribute('data-progress', '0.000')
  await expect(scene.locator('.traveling-record')).toHaveAttribute(
    'transform',
    before!,
  )
  await expect(scene.locator('canvas')).toHaveCount(0)
  await expect(scene.locator('.data-diagram')).toContainText('13.8')
  await expect(scene.locator('.data-diagram')).toContainText('13,800')
})

test('chapters finish their animation while pinned and leave together; closing contains the complete system', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?static')
  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport)
    for (const chapter of chapters) {
      const section = page.locator(`#${chapter.id}`)
      const scene = section.locator('.data-scene')
      const geometry = await section.evaluate((element) => ({
        start: (element as HTMLElement).offsetTop,
        hold:
          (element as HTMLElement).offsetHeight -
          element.querySelector<HTMLElement>('.chapter-inner')!.offsetHeight,
      }))
      expect(geometry.hold).toBeGreaterThan(viewport.height * 0.55)
      await page.evaluate(
        (y) => scrollTo({ top: y, behavior: 'instant' }),
        geometry.start + geometry.hold * 0.5,
      )
      await expect
        .poll(() =>
          scene.evaluate((element) =>
            Math.abs(element.getBoundingClientRect().top),
          ),
        )
        .toBeLessThanOrEqual(1)
      await expect
        .poll(async () => Number(await scene.getAttribute('data-progress')))
        .toBeGreaterThan(0.48)
      await expect
        .poll(async () => Number(await scene.getAttribute('data-progress')))
        .toBeLessThan(0.55)
      await page.evaluate(
        (y) => scrollTo({ top: y, behavior: 'instant' }),
        geometry.start + geometry.hold * 0.92,
      )
      await expect(scene).toHaveAttribute('data-progress', '1.000')
      await expect
        .poll(() =>
          scene.evaluate((element) =>
            Math.abs(element.getBoundingClientRect().top),
          ),
        )
        .toBeLessThanOrEqual(1)
      await page.evaluate(
        (y) => scrollTo({ top: y, behavior: 'instant' }),
        geometry.start + geometry.hold + viewport.height * 0.35,
      )
      const separation = await section.evaluate((element) => ({
        frame: element.querySelector('.chapter-inner')!.getBoundingClientRect()
          .top,
        scene: element.querySelector('.data-scene')!.getBoundingClientRect()
          .top,
      }))
      expect(separation.scene).toBeLessThan(-viewport.height * 0.3)
      expect(Math.abs(separation.frame - separation.scene)).toBeLessThanOrEqual(
        1,
      )
    }
    await page.locator('#about').scrollIntoViewIfNeeded()
    await expect(page.locator('#about #closing-title')).toHaveText(
      /A system,\s*understood\./,
    )
    await expect(page.locator('.system-reveal')).toHaveCount(0)
    await expect(page.locator('#about .pipeline-index a')).toHaveCount(7)
    const overlaps = await page
      .locator('#consumption .data-diagram')
      .evaluate(
        (element) =>
          element.getBoundingClientRect().bottom >
          document.getElementById('about')!.getBoundingClientRect().top,
      )
    expect(overlaps).toBe(false)
    await page.locator('#about .pipeline-index a[href="#modeling"]').click()
    await expect(page.locator('#modeling .case-link')).toBeInViewport()
  }
})

test('deployment branches, policy choices, and keyboard focus stay functional', async ({
  page,
}) => {
  await page.goto('/?no-webgl#deployment/build')
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: /W3 identity/ }).click()
  await expect(dialog.locator('.architecture-note')).toContainText(
    'recovery-access acceptance',
  )
  await dialog
    .locator('.service-branches')
    .getByRole('button', { name: /Object storage/ })
    .click()
  await expect(dialog.locator('.architecture-note')).toContainText(
    'independently of the container',
  )
  await page.keyboard.press('Tab')
  expect(
    await page.evaluate(() =>
      Boolean(document.activeElement?.closest('dialog')),
    ),
  ).toBe(true)
  await page.keyboard.press('Escape')
  await page.goto('/?no-webgl#validation/decide')
  await dialog.getByRole('button', { name: 'Quarantine', exact: true }).click()
  await expect(dialog.locator('.comparison')).toContainText(
    'preserving them for investigation',
  )
  await dialog.getByRole('button', { name: 'Warn', exact: true }).click()
  await expect(dialog.locator('.comparison')).toContainText('noncritical')
})
