import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  GitBranch,
  ScanLine,
} from 'lucide-react'
import {
  chapters,
  type ChapterId,
  type DetailTab,
} from '../../content/chapters'
import { device, sourceValues } from '../../data/synthetic'
import LineageInspector from '../interactions/LineageInspector'
import { normalizeValue } from '../../utils/engineering'
import type { MouseEvent } from 'react'
import PipelineScene from '../../scene/PipelineScene'

type Props = {
  index: number
  open: (id: ChapterId, tab: DetailTab) => void
  corrected: boolean
  reduced: boolean
}

function Instrument({
  id,
  open,
  corrected,
}: {
  id: ChapterId
  open: Props['open']
  corrected: boolean
}) {
  const inspect = (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus({ preventScroll: true })
    open(id, 'build')
  }
  if (id === 'discovery')
    return (
      <div className="discovery-instrument">
        <span className="overline">The requirement</span>
        <p>
          Identify assets with incomplete
          <br />
          or inconsistent equipment data.
        </p>
        <div className="record-id">
          <span className="record-mark" />
          {device.device_id}
          <span>Power transformer</span>
        </div>
      </div>
    )
  if (id === 'ingestion')
    return (
      <>
        <div className="source-streams">
          {['XML', 'CSV', 'API', 'Database'].map((source) => (
            <span key={source} data-selected={source === 'XML'}>
              {source}
            </span>
          ))}
        </div>
        <div className="source-contract">
          <span>
            Source <b>Asset registry</b>
          </span>
          <span>
            Format <b>XML</b>
          </span>
          <span>
            Arrival <b>Snapshot</b>
          </span>
          <span>
            Freshness <b>Delivery-defined</b>
          </span>
        </div>
        <button className="text-button" onClick={inspect}>
          Inspect source XML <ArrowUpRight size={14} />
        </button>
      </>
    )
  if (id === 'modeling')
    return (
      <>
        <div className="relationship-preview">
          <span>Substation</span>
          <i />
          <strong>{device.device_id}</strong>
          <div>
            <span>Terminal 01</span>
            <span>Terminal 02</span>
          </div>
        </div>
        <button className="text-button" onClick={inspect}>
          <GitBranch size={14} /> Explore relationships{' '}
          <ArrowUpRight size={14} />
        </button>
      </>
    )
  if (id === 'transformation')
    return (
      <>
        <span className="overline">03 / Normalize units</span>
        <div className="conversion">
          <span>
            13.8 <small>kV</small>
          </span>
          <ArrowRight size={22} />
          <strong>
            {normalizeValue(
              sourceValues.primary.value,
              sourceValues.primary.unit,
            ).toLocaleString('en-US')}{' '}
            <small>V</small>
          </strong>
        </div>
        <div className="transformation-steps">
          <span>Parse</span>
          <span>Extract</span>
          <span className="current">Normalize</span>
          <span>Map</span>
          <span>Construct</span>
        </div>
        <button className="text-button" onClick={inspect}>
          Inspect the transformation <ArrowUpRight size={14} />
        </button>
      </>
    )
  if (id === 'validation')
    return (
      <>
        <div className="validation-summary">
          {[
            'Completeness',
            'Uniqueness',
            'Validity',
            'Consistency',
            'Referential integrity',
          ].map((c, i) => (
            <div key={c}>
              <span>{c}</span>
              {i === 3 && !corrected ? (
                <span className="warning">
                  <span className="status-dot" />1 exception
                </span>
              ) : (
                <Check size={13} className="success" />
              )}
            </div>
          ))}
        </div>
        <button className="text-button" onClick={inspect}>
          <ScanLine size={14} />
          {corrected ? 'Review corrected record' : 'Inspect failure'}{' '}
          <ArrowUpRight size={14} />
        </button>
        <span className="caption">
          Synthetic secondary record · preserved for investigation
        </span>
      </>
    )
  if (id === 'deployment')
    return (
      <>
        <div className="deployment-mini">
          <span>Application</span>
          <ArrowDown size={13} />
          <div>
            <span>Database</span>
            <span>Object storage</span>
          </div>
          <small>Identity · Container · Cloud runtime</small>
        </div>
        <button className="text-button" onClick={inspect}>
          Explore the architecture <ArrowUpRight size={14} />
        </button>
      </>
    )
  return <LineageInspector compact />
}

export default function Chapter({ index, open, corrected, reduced }: Props) {
  const chapter = chapters[index]
  return (
    <section
      id={chapter.id}
      data-chapter={chapter.id}
      className={`chapter chapter-${chapter.id}`}
      aria-labelledby={`${chapter.id}-title`}
    >
      <div className="chapter-inner">
        <PipelineScene stage={index} reduced={reduced} corrected={corrected} />
        <div className="chapter-copy">
          <div className="eyebrow">
            <span>{chapter.number}</span>
            <span className="eyebrow-line" />
            {chapter.name}
          </div>
          <h2 id={`${chapter.id}-title`}>
            {chapter.title.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
          {chapter.intro && <p className="chapter-intro">{chapter.intro}</p>}
          {index === 0 && (
            <div className="discovery-questions">
              <p>Who uses the data?</p>
              <p>What decision does it support?</p>
              <p>What does success look like?</p>
            </div>
          )}
          <button
            className="case-link"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true })
              open(chapter.id, 'build')
            }}
          >
            <span className="case-label">From my experience</span>
            <span>
              {chapter.project} <ArrowUpRight size={15} />
            </span>
            <small>{chapter.evidence}</small>
          </button>
        </div>
        <div className="chapter-instrument">
          <Instrument id={chapter.id} open={open} corrected={corrected} />
        </div>
      </div>
    </section>
  )
}
