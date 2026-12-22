import { useEffect, useRef } from 'react'
import { chapters } from '../content/chapters'
import { device } from '../data/synthetic'
import { timeline } from '../hooks/useJourney'
import { StageDiagram } from './PipelineDiagrams'
import './pipeline.css'

type Props = { reduced: boolean; corrected: boolean; stage: number }

export default function PipelineScene({ reduced, corrected, stage }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const route = useRef<SVGPathElement>(null)
  const record = useRef<SVGGElement>(null)
  const parameters = new URLSearchParams(location.search)
  const staticMode =
    reduced || parameters.has('static') || parameters.has('no-webgl')

  useEffect(() => {
    const element = host.current
    if (!element) return
    let frame = 0
    let position = -1
    let disposed = false
    let visible = false
    const section = document.getElementById(chapters[stage].id)
    if (!section) return
    const update = () => {
      frame = 0
      if (disposed || !visible || document.hidden) return
      const pinnedDistance = section.offsetHeight - element.offsetHeight
      const progress =
        pinnedDistance > 0
          ? (Math.round(scrollY) - section.offsetTop) / pinnedDistance
          : 1
      const local = Math.max(0, Math.min(1, (progress - 0.1) / 0.78))
      position =
        staticMode || position < 0 || local === 0 || local === 1
          ? local
          : position + (local - position) * 0.22
      if (Math.abs(local - position) < 0.001) position = local
      element.style.setProperty('--flow', String(position))
      element.dataset.progress = position.toFixed(3)
      const path = route.current
      if (path && record.current) {
        const point = path.getPointAtLength(path.getTotalLength() * position)
        record.current.setAttribute(
          'transform',
          `translate(${point.x} ${point.y})`,
        )
      }
      if (!staticMode && Math.abs(local - position) > 0.001)
        frame = requestAnimationFrame(update)
    }
    const invalidate = () => {
      if (!frame && visible && !document.hidden)
        frame = requestAnimationFrame(update)
    }
    const visibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame)
        frame = 0
      } else invalidate()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) invalidate()
      else {
        cancelAnimationFrame(frame)
        frame = 0
      }
    })
    observer.observe(section)
    window.addEventListener('scroll', invalidate, { passive: true })
    window.addEventListener('resize', invalidate)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      disposed = true
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', invalidate)
      window.removeEventListener('resize', invalidate)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [stage, staticMode])

  return (
    <div
      className="data-scene scene-ready"
      ref={host}
      data-stage={chapters[stage].id}
      data-side={timeline.compositionSides[stage] === -1 ? 'left' : 'right'}
      data-static={staticMode}
      aria-hidden="true"
    >
      <div className="pipeline-focus">
        <svg className="data-diagram" viewBox="0 0 800 520">
          <StageDiagram stage={stage} corrected={corrected} routeRef={route} />
          <g
            className="traveling-record"
            ref={record}
            data-record-id={device.device_id}
          >
            <rect
              x="-10"
              y="-10"
              width="20"
              height="20"
              rx="3"
              className="record-halo"
            />
            <rect
              x="-4"
              y="-4"
              width="8"
              height="8"
              rx="1"
              className="record-core"
            />
          </g>
        </svg>
      </div>
    </div>
  )
}
