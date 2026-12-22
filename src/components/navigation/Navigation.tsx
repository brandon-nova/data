import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { chapters } from '../../content/chapters'

export default function Navigation({
  active,
  experience,
}: {
  active: number
  experience: () => void
}) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const dismiss = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  return (
    <>
      <a className="skip-link" href="#discovery">
        Skip to journey
      </a>
      <header className={`navigation ${active >= 0 ? 'scrolled' : ''}`}>
        <a
          href="#top"
          className="wordmark"
          aria-label="Brandon Nova, return to start"
        >
          <span className="brand-icon" />
          Brandon Nova<span className="wordmark-discipline"> / Data & AI</span>
        </a>
        <nav aria-label="Main navigation">
          <div ref={menu} className="journey-dropdown">
            <button
              ref={trigger}
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="chapter-menu"
            >
              Journey{' '}
              <ChevronDown size={12} className={open ? 'rotated' : ''} />
            </button>
            {open && (
              <div id="chapter-menu" className="chapter-menu">
                <span className="overline">Follow the record</span>
                {chapters.map((c, i) => (
                  <a
                    key={c.id}
                    href={`#${c.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={i === active ? 'step' : undefined}
                  >
                    <span>{c.number}</span>
                    {c.name}
                    <span className="menu-dot" />
                  </a>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true })
              experience()
            }}
          >
            Experience
          </button>
          <a href="#about">
            About <ArrowUpRight size={12} />
          </a>
        </nav>
      </header>
      <div className="mobile-progress">
        <span />
      </div>
      <nav className="journey-progress" aria-label="Journey progress">
        {chapters.map((c, i) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            aria-label={`${c.number} ${c.name}`}
            aria-current={active === i ? 'step' : undefined}
          >
            <span className="progress-label">
              {c.number} / {c.name}
            </span>
            <span className="progress-point" />
          </a>
        ))}
      </nav>
      <div className="mobile-stage">
        {active >= 0 && `${chapters[active].number} / ${chapters[active].name}`}
      </div>
    </>
  )
}
