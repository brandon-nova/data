import { expect, it } from 'vitest'
import { contrastRatio, journeyPalette } from './color'

it('keeps both primary and secondary text readable throughout the continuous background transition', () => {
  for (let step = 0; step <= 100; step++) {
    const palette = journeyPalette(step / 100)
    expect(
      contrastRatio(palette.ink, palette.background),
    ).toBeGreaterThanOrEqual(4.5)
    expect(
      contrastRatio(palette.muted, palette.background),
    ).toBeGreaterThanOrEqual(4.5)
  }
})
