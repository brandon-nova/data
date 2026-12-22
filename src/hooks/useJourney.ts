import { useEffect, useState } from 'react'
import { chapters } from '../content/chapters'
import { cssRgb, journeyPalette } from '../utils/color'

const chapterSpan = 1.65

export const timeline = {
  heroSpan: 1,
  chapterSpan,
  compositionSides: [1, 1, -1, 1, 1, -1, 1],
  darkStops: [
    [0, 0],
    [1 + chapterSpan * 0.4, 0],
    [1 + chapterSpan * 1.4, 1],
    [1 + chapterSpan * 4.3, 1],
    [1 + chapterSpan * 5.7, 0],
    [1 + chapterSpan * 7, 0],
  ],
} as const

export function darknessAt(value: number) {
  const stops = timeline.darkStops
  for (let i = 1; i < stops.length; i++) {
    if (value <= stops[i][0]) {
      const t = Math.max(
        0,
        (value - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]),
      )
      const smooth = t * t * (3 - 2 * t)
      return stops[i - 1][1] + (stops[i][1] - stops[i - 1][1]) * smooth
    }
  }
  return 0
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

export function useJourney() {
  const [active, setActive] = useState(-1)
  useEffect(() => {
    document.documentElement.style.setProperty(
      '--chapter-span',
      String(timeline.chapterSpan),
    )
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      const height = window.innerHeight
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>('[data-chapter]'),
      )
      let index = -1
      sections.forEach((section, i) => {
        if (section.offsetTop <= y + height * 0.48) index = i
        section.style.setProperty(
          '--chapter-progress',
          String((y - section.offsetTop) / height),
        )
      })
      setActive(index)
      const total = document.documentElement.scrollHeight - height
      document.documentElement.style.setProperty(
        '--progress',
        `${total > 0 ? (y / total) * 100 : 0}%`,
      )
      const position = y / height
      const dark = darknessAt(position)
      const palette = journeyPalette(dark)
      document.documentElement.style.setProperty(
        '--page-bg',
        cssRgb(palette.background),
      )
      document.documentElement.style.setProperty('--ink', cssRgb(palette.ink))
      document.documentElement.style.setProperty(
        '--muted',
        cssRgb(palette.muted),
      )
      document.documentElement.dataset.dark = String(dark > 0.5)
      const hero = document.querySelector<HTMLElement>('.hero-copy')
      if (hero) {
        hero.style.opacity = String(Math.max(0, 1 - position * 1.6))
        hero.style.transform = `translateY(${-Math.min(position, 1) * 55}px)`
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    update()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])
  return { active, chapter: chapters[Math.max(0, active)] }
}
