import { useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  Check,
  CornerDownRight,
  RotateCcw,
} from 'lucide-react'
import {
  device,
  normalizedDevice,
  profiles,
  rawXml,
  sourceValues,
} from '../../data/synthetic'
import {
  attributes,
  configurationSql,
  deviceTypes,
  generateConfiguration,
  normalizeValue,
  rules,
  validateVoltage,
} from '../../utils/engineering'
import {
  pythonExample,
  transformSql,
  traversalCode,
} from '../../content/examples'
import CodeBlock from './CodeBlock'

export function Stepper({
  steps,
  labels,
}: {
  steps: string[]
  labels?: string[]
}) {
  const [step, setStep] = useState(0)
  return (
    <div className="stepper">
      <div className="step-buttons">
        {steps.map((_, i) => (
          <button key={i} onClick={() => setStep(i)} aria-pressed={step === i}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            {labels?.[i] || ''}
          </button>
        ))}
      </div>
      <p className="step-description" aria-live="polite">
        {steps[step]}
      </p>
      <button
        className="text-button"
        onClick={() => setStep((step + 1) % steps.length)}
      >
        {step === steps.length - 1 ? 'Start again' : 'Next step'}{' '}
        <ArrowRight size={14} />
      </button>
    </div>
  )
}

export function Choice({
  options,
  descriptions,
}: {
  options: string[]
  descriptions: string[]
}) {
  const [selected, setSelected] = useState(0)
  return (
    <div className="comparison">
      <div className="segmented">
        {options.map((option, i) => (
          <button
            key={option}
            aria-pressed={selected === i}
            onClick={() => setSelected(i)}
          >
            {option}
          </button>
        ))}
      </div>
      <p aria-live="polite">{descriptions[selected]}</p>
    </div>
  )
}

export function XmlInspector() {
  return (
    <>
      <span className="overline">
        Illustrative XML · not standards-compliant CIM
      </span>
      <CodeBlock code={rawXml} language="XML" />
      <p className="caption">
        Source: {device.source}. All infrastructure and records in this
        demonstration are fictional.
      </p>
    </>
  )
}

const tables = {
  devices: {
    columns: [
      'device_id',
      'device_type',
      'substation_id',
      'manufacturer_id',
      'status',
    ],
    rows: [
      [
        device.device_id,
        'TRANSFORMER',
        device.substation_id,
        device.manufacturer_id,
        device.status,
      ],
    ],
  },
  substations: {
    columns: ['substation_id', 'substation_name'],
    rows: [[device.substation_id, device.substation]],
  },
  terminals: {
    columns: ['terminal_id', 'device_id', 'connectivity_node_id'],
    rows: [
      ['T-01', device.device_id, 'CN-001'],
      ['T-02', device.device_id, 'CN-002'],
    ],
  },
  device_attributes: {
    columns: ['device_id', 'attribute_name', 'attribute_value', 'unit'],
    rows: [
      [device.device_id, 'primary_voltage', sourceValues.primary.value, 'kV'],
      [device.device_id, 'rated_power', sourceValues.power.value, 'MVA'],
    ],
  },
}

export function SchemaExplorer() {
  const [selected, setSelected] = useState<keyof typeof tables>('devices')
  const table = tables[selected]
  return (
    <div className="schema-explorer">
      <span className="overline">
        Synthetic relational model · select a table
      </span>
      <div className="schema-map">
        <button
          className="schema-node"
          data-active={selected === 'substations'}
          onClick={() => setSelected('substations')}
        >
          substations <small>1</small>
        </button>
        <span className="schema-connector">↓ many</span>
        <button
          className="schema-node primary"
          data-active={selected === 'devices'}
          onClick={() => setSelected('devices')}
        >
          devices <small>1</small>
        </button>
        <div className="schema-branches">
          <button
            className="schema-node"
            data-active={selected === 'terminals'}
            onClick={() => setSelected('terminals')}
          >
            terminals <small>many</small>
          </button>
          <button
            className="schema-node"
            data-active={selected === 'device_attributes'}
            onClick={() => setSelected('device_attributes')}
          >
            device_attributes <small>many</small>
          </button>
        </div>
      </div>
      <div
        className="table-scroll"
        role="region"
        tabIndex={0}
        aria-label={`${selected} sample rows`}
      >
        <table>
          <caption>{selected} / sample rows</caption>
          <thead>
            <tr>
              {table.columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i}>
                {row.map((v, j) => (
                  <td key={j}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="caption">
        One substation can contain many devices. One device can have multiple
        terminals and attributes. Terminals reference connectivity nodes;
        manufacturer_id references a manufacturer entity.
      </p>
    </div>
  )
}

export function AttributeComparison() {
  const [typed, setTyped] = useState(false)
  return (
    <>
      <div className="segmented">
        <button aria-pressed={!typed} onClick={() => setTyped(false)}>
          Long-form
        </button>
        <button aria-pressed={typed} onClick={() => setTyped(true)}>
          Typed columns
        </button>
      </div>
      <CodeBlock
        language="TABLE"
        code={
          typed
            ? `device_id | primary_voltage_v | rated_power_va\n${device.device_id}  | ${device.primary_voltage_v}             | ${device.rated_power_va}`
            : `${device.device_id} | primary_voltage | 13.8 | kV\n${device.device_id} | rated_power     | 2.5  | MVA`
        }
      />
      <p>
        {typed
          ? 'Typed device tables make downstream querying, constraints, and validation more explicit.'
          : 'A long-form representation can accommodate heterogeneous attributes.'}
      </p>
      <p className="caption">
        The appropriate choice depends on source variability and how the data
        will be consumed.
      </p>
    </>
  )
}

export function CircularGraph() {
  const [visited, setVisited] = useState<string[]>([])
  const nodes = [device.device_id, 'T-01', device.device_id]
  const complete = visited.length === 2
  return (
    <>
      <div className="cycle-graph">
        {nodes.map((n, i) => (
          <span key={i} data-visited={visited.includes(n)}>
            {n}
            {i < 2 && <ArrowRight size={16} />}
          </span>
        ))}
      </div>
      <button
        className="text-button"
        onClick={() =>
          setVisited(complete ? [] : [...visited, nodes[visited.length]])
        }
      >
        {complete ? 'Reset traversal' : 'Traverse next reference'}{' '}
        <CornerDownRight size={15} />
      </button>
      <p role="status">
        {complete
          ? `Already visited ${device.device_id}. Stop this branch; preserve the relationship.`
          : `${visited.length} identifiers visited. Track each identifier before following its references.`}
      </p>
      <p>
        A circular relationship can be valid. Traversal, serialization, or
        dependency resolution must account for it. This proposed handling is
        illustrative, not a completed fix on the real project.
      </p>
      <CodeBlock language="PYTHON" code={traversalCode} />
    </>
  )
}

export function TransformInspector() {
  const [tab, setTab] = useState('Input')
  const voltage = normalizeValue(
    sourceValues.primary.value,
    sourceValues.primary.unit,
  )
  const power = normalizeValue(
    sourceValues.power.value,
    sourceValues.power.unit,
  )
  return (
    <>
      <span className="overline">
        Illustrative reconstruction · synthetic data
      </span>
      <div className="segmented">
        {['Input', 'Python', 'SQL', 'Output'].map((t) => (
          <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t}>
            {t}
          </button>
        ))}
      </div>
      <CodeBlock
        language={
          tab === 'Input'
            ? 'XML'
            : tab === 'Output'
              ? 'JSON'
              : tab.toUpperCase()
        }
        code={
          tab === 'Input'
            ? rawXml
            : tab === 'Python'
              ? pythonExample
              : tab === 'SQL'
                ? transformSql
                : JSON.stringify(
                    {
                      ...normalizedDevice,
                      primary_voltage_v: voltage,
                      rated_power_va: power,
                    },
                    null,
                    2,
                  )
        }
      />
      <div className="computed-output">
        <span>LOCAL DETERMINISTIC OUTPUT</span>
        <p>
          {sourceValues.primary.value} kV <ArrowRight size={16} />{' '}
          <strong>{voltage.toLocaleString('en-US')} V</strong>
        </p>
        <p>
          {sourceValues.power.value} MVA <ArrowRight size={16} />{' '}
          <strong>{power.toLocaleString('en-US')} VA</strong>
        </p>
      </div>
      <p className="caption">
        The browser computes these numeric conversions locally; it does not
        execute the displayed Python or SQL. The Python example uses Decimal for
        explicit decimal arithmetic. SQL assumes numeric attribute_value and a
        single applicable value per attribute. Identify conflicting values
        before using MAX to aggregate.
      </p>
    </>
  )
}

export function ValidationLab({
  corrected,
  onCorrect,
}: {
  corrected: boolean
  onCorrect: (value: boolean) => void
}) {
  const [step, setStep] = useState(0)
  const expected = normalizeValue(
    sourceValues.primary.value,
    sourceValues.primary.unit,
  )
  const result = validateVoltage(
    corrected ? expected : Number(sourceValues.primary.value),
    expected,
  )
  return (
    <div className="validation-lab">
      <span className="overline">
        Synthetic failure · secondary record TX-00428
      </span>
      <div className="segmented">
        {['Source', 'Transformation', 'Validation'].map((s, i) => (
          <button key={s} onClick={() => setStep(i)} aria-pressed={step === i}>
            {s}
          </button>
        ))}
      </div>
      <div
        className={`failure-display ${result.passed ? 'passed' : ''}`}
        aria-live="polite"
      >
        <span className="status-line">
          <span className="status-dot" />
          {result.passed
            ? 'CORRECTED / CHECKS PASSED'
            : 'QUARANTINED / UNIT MISMATCH'}
        </span>
        {step === 0 ? (
          <>
            <strong>
              13.8 <small>kV</small>
            </strong>
            <p>The source preserves a value and its unit.</p>
          </>
        ) : step === 1 ? (
          <>
            <strong>
              {corrected ? '13,800' : '13.8'} <small>V</small>
            </strong>
            <p>
              {corrected
                ? '13.8 × 1,000 = 13,800 V'
                : 'The unit changed. The value did not.'}
            </p>
          </>
        ) : (
          <>
            <dl>
              <div>
                <dt>Expected</dt>
                <dd>{expected.toLocaleString('en-US')} V</dd>
              </div>
              <div>
                <dt>Received</dt>
                <dd>{result.received.toLocaleString('en-US')} V</dd>
              </div>
              <div>
                <dt>Difference</dt>
                <dd>×{result.difference.toLocaleString('en-US')}</dd>
              </div>
            </dl>
            <p>
              {result.passed
                ? 'Source and normalized output agree.'
                : 'Root cause: missing unit conversion.'}
            </p>
          </>
        )}
      </div>
      <p className="caption">
        The secondary record is preserved for investigation, not discarded. The
        protagonist, {device.device_id}, remains valid.
      </p>
      <button
        className="action-button"
        onClick={() => {
          onCorrect(!corrected)
          setStep(2)
        }}
      >
        {corrected ? <RotateCcw size={15} /> : <Check size={15} />}
        {corrected ? 'Reset synthetic failure' : 'Apply correction & rerun'}
      </button>
      <div className="check-results" aria-live="polite">
        {[
          'Completeness',
          'Uniqueness',
          'Validity',
          'Consistency',
          'Referential integrity',
        ].map((check, i) => (
          <div key={check}>
            <span>{check}</span>
            <span className={i === 3 && !corrected ? 'warning' : 'success'}>
              {i === 3 && !corrected ? 'Mismatch' : 'Passed'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ConfigGenerator() {
  const [type, setType] = useState('TRANSFORMER')
  const [attribute, setAttribute] = useState('primary_voltage_v')
  const [rule, setRule] = useState('source_comparison')
  const [showSql, setShowSql] = useState(false)
  const [unit, setUnit] = useState('V')
  const compatible = (attribute === 'rated_power_va' ? 'VA' : 'V') === unit
  const config = compatible
    ? generateConfiguration(type, attribute, unit, rule)
    : null
  return (
    <>
      <span className="overline">Illustrative reconstruction</span>
      <div className="config-form">
        <label>
          Device type
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {Object.entries(deviceTypes).map(([key, value]) => (
              <option key={key} value={key}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          Attribute
          <select
            value={attribute}
            onChange={(e) => {
              setAttribute(e.target.value)
              setUnit(e.target.value === 'rated_power_va' ? 'VA' : 'V')
            }}
          >
            {Object.entries(attributes).map(([key, value]) => (
              <option key={key} value={key}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          Expected unit
          <select value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option>V</option>
            <option>VA</option>
          </select>
        </label>
        <label>
          Validation rule
          <select value={rule} onChange={(e) => setRule(e.target.value)}>
            {Object.entries(rules).map(([key, value]) => (
              <option key={key} value={key}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>
      {config ? (
        <CodeBlock
          code={
            showSql ? configurationSql(config) : JSON.stringify(config, null, 2)
          }
          language={showSql ? 'SQL' : 'JSON'}
        />
      ) : (
        <p role="alert" className="warning">
          Expected unit must match the selected attribute:{' '}
          {attribute === 'rated_power_va' ? 'VA' : 'V'}.
        </p>
      )}
      <button className="text-button" onClick={() => setShowSql(!showSql)}>
        {showSql ? 'View generated JSON' : 'View corresponding SQL'}{' '}
        <ArrowRight size={14} />
      </button>
      <p className="caption">
        Fixed, allowlisted identifiers and rules. No SQL is executed. The
        generated queries return discrepant records; missing source values are
        surfaced explicitly.
      </p>
    </>
  )
}

export function Architecture({ ingestion = false }: { ingestion?: boolean }) {
  const [selected, setSelected] = useState(0)
  const names = ingestion
    ? [
        'Source files',
        'Amazon S3',
        'Snowpipe',
        'Snowflake staging',
        'SQL transformations',
        'Reporting',
      ]
    : [
        'Browser',
        'Application container',
        'PostgreSQL',
        'Object storage',
        'W3 identity',
        'External integrations',
      ]
  const notes = ingestion
    ? [
        'A delivery contract defines format, ownership, and freshness.',
        'Object storage holds source deliveries.',
        'A typical automated file-ingestion mechanism.',
        'A staging boundary preserves input before transformation.',
        'Set-based logic maps and validates the data.',
        'The output supports a reporting decision.',
      ]
    : [
        'The user searches and reviews information.',
        'IBM Cloud Code Engine runs a container image, built with Podman and stored in a container registry.',
        'PostgreSQL persists structured application data.',
        'IBM Cloud Object Storage persists files independently of the container.',
        'Enterprise identity is a separate application integration. Final W3-only enforcement depended on recovery-access acceptance.',
        'Profile and credential imports depend on external service responses, permissions, and deployment configuration.',
      ]
  const node = (i: number) => (
    <button
      key={names[i]}
      onClick={() => setSelected(i)}
      aria-pressed={selected === i}
    >
      <span>0{i + 1}</span>
      {names[i]}
    </button>
  )
  return (
    <>
      <span className="overline">
        {ingestion
          ? 'Illustrative ingestion architecture'
          : 'IBM Social · simplified deployment architecture'}
      </span>
      {ingestion ? (
        <div className="architecture">
          {names.map((name, i) => (
            <div key={name}>
              {node(i)}
              {i < names.length - 1 && <ArrowDown size={15} />}
            </div>
          ))}
        </div>
      ) : (
        <div className="architecture deployment-architecture">
          {node(0)}
          <ArrowDown size={15} />
          {node(1)}
          <div className="service-branches">
            <div>
              <ArrowDown size={15} />
              {node(2)}
            </div>
            <div>
              <ArrowDown size={15} />
              {node(3)}
            </div>
          </div>
          <div className="external-services">
            <span>Separate application integrations</span>
            <div>
              {node(4)}
              {node(5)}
            </div>
          </div>
        </div>
      )}
      {!ingestion && (
        <p className="caption">
          Application → PostgreSQL and application → object storage are separate
          service connections. W3 authentication and external integrations
          connect independently to the application.
        </p>
      )}
      <p className="architecture-note" aria-live="polite">
        {notes[selected]}
      </p>
      <p className="caption">
        {ingestion
          ? 'Control-M is a possible orchestration layer. This demonstrates a typical architecture using technologies associated with the experience; it is not verified internal OUC infrastructure, nor a claim that I configured every service.'
          : 'Identity: W3 authentication. Final W3-only enforcement depended on recovery-access acceptance; it is not presented as fully enforced. This deployment milestone is not a claim of complete production readiness.'}
      </p>
    </>
  )
}

export function StaffingSearch() {
  const [query, setQuery] = useState(
    'Find a data engineer with Python, utilities experience, and availability in January.',
  )
  const [person, setPerson] = useState<string | null>(null)
  const q = query.toLowerCase()
  const terms = [
    'python',
    'sql',
    'snowflake',
    'aws',
    'dbt',
    'utilities',
    'retail',
    'january',
    'february',
  ].filter((term) => q.includes(term))
  const genericWords =
    /\b(find|a|an|the|with|and|in|experience|availability|available|engineer|data|analytics|me|someone|for)\b/g
  const unknown = q
    .replace(genericWords, '')
    .replace(/[.,!?]/g, '')
    .split(/\s+/)
    .filter((t) => t && !terms.includes(t))
  const filtered = profiles.filter((p) => {
    const searchable =
      `${p.name} ${p.skills.join(' ')} ${p.industry} ${p.available} ${p.role}`.toLowerCase()
    return (
      terms.every((term) => searchable.includes(term)) &&
      unknown.every((term) => searchable.includes(term))
    )
  })
  const selected = filtered.find((p) => p.id === person)
  return (
    <>
      <span className="overline">
        Synthetic example · local keyword filtering, not AI
      </span>
      <label className="search-label">
        Find expertise
        <textarea
          value={query}
          rows={3}
          onChange={(e) => {
            setQuery(e.target.value)
            setPerson(null)
          }}
        />
      </label>
      <span role="status" className="caption">
        {filtered.length} fictional profiles match
      </span>
      <div className="profile-results">
        {filtered.map((p) => (
          <button
            key={p.id}
            onClick={() => setPerson(p.id)}
            aria-pressed={person === p.id}
          >
            <span className="avatar">{p.initials}</span>
            <span>
              {p.name}
              <small>
                {p.role} · {p.industry}
              </small>
            </span>
            <ArrowRight size={15} />
          </button>
        ))}
      </div>
      {selected && (
        <dl className="profile-detail">
          <div>
            <dt>Skills</dt>
            <dd>{selected.skills.join(', ')}</dd>
          </div>
          <div>
            <dt>Industry</dt>
            <dd>{selected.industry}</dd>
          </div>
          <div>
            <dt>Project experience</dt>
            <dd>{selected.project}</dd>
          </div>
          <div>
            <dt>Availability</dt>
            <dd>{selected.available}</dd>
          </div>
        </dl>
      )}
      {filtered.length === 0 && (
        <p>
          No matches. Try “Python utilities January” or “SQL retail February”.
        </p>
      )}
    </>
  )
}
