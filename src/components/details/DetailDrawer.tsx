import { lazy, Suspense, useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import {
  chapters,
  detailTabs,
  type ChapterId,
  type DetailTab,
} from '../../content/chapters'
import { projects } from '../../content/projects'

const TechnicalContent = lazy(() => import('./TechnicalContent'))

export type Panel =
  { kind: 'detail'; id: ChapterId; tab: DetailTab } | { kind: 'experience' }

export default function DetailDrawer({
  panel,
  close,
  navigate,
  corrected,
  onCorrect,
}: {
  panel: Panel | null
  close: () => void
  navigate: (id: ChapterId, tab: DetailTab) => void
  corrected: boolean
  onCorrect: (v: boolean) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const isOpen = panel !== null
  useEffect(() => {
    const element = dialog.current!
    if (isOpen && !element.open) {
      const focus = document.activeElement as HTMLElement | null
      const previousOverflow = document.body.style.overflow
      element.showModal()
      document.body.style.overflow = 'hidden'
      return () => {
        element.close()
        document.body.style.overflow = previousOverflow
        focus?.focus({ preventScroll: true })
      }
    }
  }, [isOpen])
  const panelKey =
    panel?.kind === 'detail' ? `${panel.id}/${panel.tab}` : panel?.kind
  useEffect(() => {
    scroller.current?.scrollTo(0, 0)
  }, [panelKey])
  const chapter =
    panel?.kind === 'detail' ? chapters.find((c) => c.id === panel.id)! : null
  return (
    <dialog
      ref={dialog}
      className="detail-drawer"
      aria-labelledby="drawer-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="drawer-shell">
        <header className="drawer-header">
          <span className="overline">
            {chapter
              ? `${chapter.number} / ${chapter.name}`
              : 'Selected work / 2026'}
          </span>
          <button
            className="icon-button"
            aria-label="Close panel"
            onClick={close}
          >
            <X size={20} />
          </button>
        </header>
        <h2 id="drawer-title">{chapter ? chapter.name : 'Experience'}</h2>
        {panel?.kind === 'detail' && (
          <nav className="detail-tabs" aria-label="Technical detail sections">
            {detailTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => navigate(panel.id, tab)}
                aria-current={tab === panel.tab ? 'page' : undefined}
              >
                {tab}
              </button>
            ))}
          </nav>
        )}
        <div className="drawer-scroll" ref={scroller}>
          {panel?.kind === 'detail' && (
            <Suspense
              fallback={<p className="caption">Opening technical notes…</p>}
            >
              <TechnicalContent
                id={panel.id}
                tab={panel.tab}
                corrected={corrected}
                onCorrect={onCorrect}
              />
            </Suspense>
          )}
          {panel?.kind === 'experience' && (
            <div className="experience-list">
              <p className="experience-intro">
                Different projects.
                <br />A connected way of thinking.
              </p>
              {projects.map((p, i) => (
                <details key={p.name}>
                  <summary>
                    <span className="overline">0{i + 1}</span>
                    <span>
                      {p.name}
                      <small>{p.type}</small>
                    </span>
                    <span className="expand-sign">+</span>
                  </summary>
                  <div>
                    <ul>
                      {p.work.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                    {p.chapter && (
                      <button
                        className="text-button"
                        onClick={() =>
                          navigate(p.chapter as ChapterId, 'build')
                        }
                      >
                        Read case study ↗
                      </button>
                    )}
                  </div>
                </details>
              ))}
              <div className="education">
                <span className="overline">Education</span>
                <h3>University of Central Florida</h3>
                <p>B.S.B.A. in Finance · 2026</p>
              </div>
              <p className="caption">
                Work is described at the level of personal contribution. The
                illustrative pipeline does not connect these separate projects.
              </p>
            </div>
          )}
        </div>
      </div>
    </dialog>
  )
}
