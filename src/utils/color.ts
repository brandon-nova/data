type Color = readonly [number, number, number]
const interpolate = (a: Color, b: Color, t: number): Color =>
  a.map((v, i) => Math.round(v + (b[i] - v) * t)) as [number, number, number]
const luminance = (color: Color) =>
  color
    .map((value) => {
      const channel = value / 255
      return channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4
    })
    .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0)

export function contrastRatio(a: Color, b: Color) {
  const values = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (values[1] + 0.05) / (values[0] + 0.05)
}

export function journeyPalette(darkness: number) {
  const background = interpolate([247, 248, 250], [8, 11, 16], darkness)
  const candidates: Color[] = [
    [23, 25, 29],
    [243, 245, 248],
    [0, 0, 0],
    [255, 255, 255],
  ]
  let ink = candidates
    .slice(0, 2)
    .sort(
      (a, b) => contrastRatio(b, background) - contrastRatio(a, background),
    )[0]
  if (contrastRatio(ink, background) < 4.5)
    ink = candidates
      .slice(2)
      .sort(
        (a, b) => contrastRatio(b, background) - contrastRatio(a, background),
      )[0]
  let muted: Color = luminance(ink) < 0.5 ? [100, 107, 118] : [163, 173, 188]
  const baseMuted = muted
  for (
    let step = 1;
    contrastRatio(muted, background) < 4.5 && step <= 20;
    step++
  )
    muted = interpolate(baseMuted, ink, step / 20)
  return { background, ink, muted }
}

export const cssRgb = (color: Color) => `rgb(${color.join(' ')})`
