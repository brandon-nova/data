import { useCallback, useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight } from 'lucide-react'
import Navigation from './components/navigation/Navigation'
import Chapter from './components/chapters/Chapter'
import DetailDrawer, { type Panel } from './components/details/DetailDrawer'
import {
  chapters,
  detailTabs,
  type ChapterId,
  type DetailTab,
} from './content/chapters'
import { useJourney, useReducedMotion } from './hooks/useJourney'
import { PipelineDefinitions, PipelineOverview } from './scene/PipelineDiagrams'

const validId = (s: string): s is ChapterId => chapters.some((c) => c.id === s)
const validTab = (s: string): s is DetailTab =>
  detailTabs.includes(s as DetailTab)

export default function App() {
  const { active } = useJourney()
  const reduced = useReducedMotion()
  const [panel, setPanel] = useState<Panel | null>(null)
  const [corrected, setCorrected] = useState(false)
  const openDetail = useCallback((id: ChapterId, tab: DetailTab) => {
    history.pushState(null, '', `#${id}/${tab}`)
    setPanel({ kind: 'detail', id, tab })
  }, [])
  const close = useCallback(() => {
    setPanel((current) => {
      history.replaceState(
        null,
        '',
        current?.kind === 'detail'
          ? `#${current.id}`
          : `#${chapters[Math.max(active, 0)].id}`,
      )
      return null
    })
  }, [active])
  useEffect(() => {
    const route = () => {
      const [id, tab] = location.hash.slice(1).split('/')
      if (id === 'experience') {
        setPanel({ kind: 'experience' })
        return
      }
      if (validId(id) && tab && validTab(tab)) {
        document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
        setPanel({ kind: 'detail', id, tab })
      } else {
        setPanel(null)
        if (id)
          document
            .getElementById(id)
            ?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
      }
    }
    window.addEventListener('hashchange', route)
    window.addEventListener('popstate', route)
    // Wait for the HTML layout before resolving a deep link.
    const initial = requestAnimationFrame(route)
    return () => {
      cancelAnimationFrame(initial)
      window.removeEventListener('hashchange', route)
      window.removeEventListener('popstate', route)
    }
  }, [reduced])

  return (
    <>
      <PipelineDefinitions />
      <Navigation
        active={active}
        experience={() => {
          history.pushState(null, '', '#experience')
          setPanel({ kind: 'experience' })
        }}
      />
      <main id="main-content">
        <p className="sr-only">
          A live lineage diagram follows synthetic power transformer TX-00427
          from discovery to use: a data contract, XML, relational tables, unit
          normalization, quality checks, persistent storage, and a usable
          record. The same blue record remains identifiable throughout. Separate
          real projects provide the case studies.
        </p>
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="pipeline-overview" aria-hidden="true">
            <PipelineOverview idPrefix="hero" />
          </div>
          <div className="hero-copy">
            <h1 id="hero-title">Brandon Nova</h1>
            <p className="hero-role">Data & AI Engineer</p>
            <p className="hero-statement">End to End Case Studies</p>
          </div>
          <div className="hero-ground">
            <a className="scroll-invitation" href="#discovery">
              Follow the data <ArrowDown size={14} />
            </a>
          </div>
        </section>
        {chapters.map((chapter, index) => (
          <Chapter
            key={chapter.id}
            index={index}
            open={openDetail}
            corrected={corrected}
            reduced={reduced}
          />
        ))}
        <section className="closing" id="about" aria-labelledby="closing-title">
          <div className="closing-copy">
            <div className="closing-intro">
              <h2 id="closing-title">
                A system,
                <br />
                understood.
              </h2>
              <p>
                I like understanding how things work, why they break, and how to
                make them useful.
              </p>
            </div>
            <div className="closing-contact">
              <div className="closing-identity">
                Brandon Nova<span>Data & AI Engineer</span>
              </div>
              <div className="closing-links">
                <a
                  href="https://dev.brandontnova.com"
                  target="_blank"
                  rel="noreferrer"
                >
                  Explore my work <ArrowUpRight size={14} />
                </a>
                <a href="#top">
                  Replay journey <ArrowUp size={14} />
                </a>
              </div>
            </div>
          </div>
          <div className="closing-pipeline" aria-hidden="true">
            <PipelineOverview idPrefix="closing" compact />
          </div>
          <nav
            className="pipeline-index"
            aria-label="Revisit a pipeline component"
          >
            {chapters.map((chapter) => (
              <a key={chapter.id} href={`#${chapter.id}`}>
                {chapter.name}
              </a>
            ))}
          </nav>
          <footer>
            <span>© 2026 Brandon Nova</span>
            <p>
              Illustrative pipeline. Synthetic data.
              <br />
              Case studies drawn from separate engineering projects.
            </p>
          </footer>
        </section>
      </main>
      <DetailDrawer
        panel={panel}
        close={close}
        navigate={openDetail}
        corrected={corrected}
        onCorrect={setCorrected}
      />
    </>
  )
}
