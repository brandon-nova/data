import type { ReactNode, RefObject } from 'react'
import { chapters } from '../content/chapters'
import { device, sourceValues } from '../data/synthetic'
import { normalizeValue } from '../utils/engineering'

const voltage = normalizeValue(
  sourceValues.primary.value,
  sourceValues.primary.unit,
)
const power = normalizeValue(sourceValues.power.value, sourceValues.power.unit)
const format = (value: number) => value.toLocaleString('en-US')

export function PipelineDefinitions() {
  return (
    <svg
      width="0"
      height="0"
      className="pipeline-definitions"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="data-glass" x1="0" y1="0" x2="0.8" y2="1">
          <stop className="glass-stop-top" />
          <stop offset="1" className="glass-stop-bottom" />
        </linearGradient>
        <filter id="data-shadow" x="-25%" y="-25%" width="160%" height="170%">
          <feDropShadow
            dx="5"
            dy="15"
            stdDeviation="12"
            floodColor="#0b233f"
            floodOpacity=".09"
          />
        </filter>
        <marker
          id="data-arrow"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="m2 1 5 4-5 4" fill="none" className="arrow-head" />
        </marker>
      </defs>
    </svg>
  )
}

function Plate({
  x,
  y,
  width,
  height,
  title,
  children,
  className = '',
}: {
  x: number
  y: number
  width: number
  height: number
  title: string
  children?: ReactNode
  className?: string
}) {
  return (
    <g transform={`translate(${x} ${y})`} className={`data-plate ${className}`}>
      <path
        d={`M0 ${height}H${width}V0l10 10v${height}H10Z`}
        className="glass-depth"
      />
      <rect
        width={width}
        height={height}
        rx="3"
        className="glass-face"
        filter="url(#data-shadow)"
      />
      <path d={`M1 40V1H${width - 1}`} className="glass-highlight" />
      <text x="22" y="34" className="diagram-label">
        {title}
      </text>
      <path d={`M0 52H${width}`} className="table-rule" />
      {children}
    </g>
  )
}

function Row({
  y,
  field,
  value,
  selected = false,
  width = 340,
}: {
  y: number
  field: string
  value: string
  selected?: boolean
  width?: number
}) {
  return (
    <g className={selected ? 'data-row selected-row' : 'data-row'}>
      {selected && (
        <rect
          x="9"
          y={y - 26}
          width={width - 18}
          height="42"
          rx="1"
          className="selected-row-fill"
        />
      )}
      <text x="22" y={y} className="diagram-field">
        {field}
      </text>
      <text
        x={width - 22}
        y={y}
        textAnchor="end"
        className={selected ? 'diagram-value accent-text' : 'diagram-value'}
      >
        {value}
      </text>
    </g>
  )
}

function Route({
  d,
  routeRef,
}: {
  d: string
  routeRef: RefObject<SVGPathElement | null>
}) {
  return (
    <>
      <path d={d} className="data-route" ref={routeRef} />
      <path d={d} className="data-route-active" pathLength="1" />
    </>
  )
}

function Discovery({
  routeRef,
}: {
  routeRef: RefObject<SVGPathElement | null>
}) {
  return (
    <>
      <Plate
        x={130}
        y={100}
        width={540}
        height={285}
        title="asset_quality / required fields"
      >
        <Row
          y={96}
          field="device_id"
          value={device.device_id}
          width={540}
          selected
        />
        <Row y={150} field="primary_voltage" value="numeric · V" width={540} />
        <Row y={198} field="rated_power" value="numeric · VA" width={540} />
        <Row
          y={246}
          field="substation_id"
          value="valid reference"
          width={540}
        />
      </Plate>
      <Route d="M50 417H670Q730 417 730 350V195H680" routeRef={routeRef} />
    </>
  )
}

function Ingestion({
  routeRef,
}: {
  routeRef: RefObject<SVGPathElement | null>
}) {
  return (
    <>
      <Plate x={22} y={70} width={367} height={295} title="source.xml">
        <text x="22" y="95" className="xml-line">
          {'<PowerTransformer'}
        </text>
        <text
          x="36"
          y="129"
          className="xml-line accent-text"
        >{`id="${device.device_id}">`}</text>
        <text x="36" y="180" className="xml-line">
          {'<primaryVoltage'}
        </text>
        <text
          x="50"
          y="214"
          className="xml-line"
        >{`unit="${sourceValues.primary.unit}">`}</text>
        <text x="50" y="251" className="xml-number">
          {sourceValues.primary.value}
        </text>
      </Plate>
      <Plate
        x={439}
        y={155}
        width={337}
        height={210}
        title="staging / source values"
      >
        <Row
          y={98}
          field="device_id"
          value={device.device_id}
          width={337}
          selected
        />
        <Row
          y={144}
          field="value"
          value={sourceValues.primary.value}
          width={337}
        />
        <Row
          y={185}
          field="unit"
          value={sourceValues.primary.unit}
          width={337}
        />
      </Plate>
      <Route
        d="M55 405H365Q414 405 414 355V260Q414 245 435 245"
        routeRef={routeRef}
      />
    </>
  )
}

function Modeling({
  routeRef,
}: {
  routeRef: RefObject<SVGPathElement | null>
}) {
  return (
    <>
      <path
        d="M210 152V201H293M600 174V202H475M400 355V393"
        className="relationship-line"
      />
      <text x="224" y="187" className="cardinality">
        1 → N
      </text>
      <text x="608" y="201" className="cardinality">
        1 → N
      </text>
      <text x="412" y="383" className="cardinality">
        1 → N
      </text>
      <Plate x={35} y={25} width={305} height={126} title="substations">
        <Row
          y={94}
          field={device.substation_id}
          value={device.substation}
          width={305}
        />
      </Plate>
      <Plate x={450} y={25} width={315} height={150} title="terminals">
        <Row y={93} field="T-01" value={device.device_id} width={315} />
        <Row y={133} field="T-02" value={device.device_id} width={315} />
      </Plate>
      <Plate x={200} y={211} width={400} height={144} title="devices">
        <Row
          y={92}
          field="device_id"
          value={device.device_id}
          width={400}
          selected
        />
        <Row
          y={132}
          field="substation_id"
          value={device.substation_id}
          width={400}
        />
      </Plate>
      <Plate x={200} y={394} width={495} height={99} title="device_attributes">
        <text x="22" y="83" className="diagram-field">
          primary_voltage
        </text>
        <text x="470" y="83" textAnchor="end" className="diagram-value">
          {sourceValues.primary.value} {sourceValues.primary.unit}
        </text>
      </Plate>
      <Route d="M50 321H751" routeRef={routeRef} />
    </>
  )
}

function Transformation({
  routeRef,
}: {
  routeRef: RefObject<SVGPathElement | null>
}) {
  return (
    <>
      <text x="55" y="58" className="diagram-note">
        SOURCE VALUES
      </text>
      <text x="442" y="58" className="diagram-note">
        NORMALIZED VALUES
      </text>
      <Plate x={45} y={90} width={305} height={263} title="raw attributes">
        <text x="23" y="108" className="diagram-field">
          primary_voltage
        </text>
        <text x="23" y="160" className="conversion-value">
          {sourceValues.primary.value}
          <tspan className="conversion-unit">
            {' '}
            {sourceValues.primary.unit}
          </tspan>
        </text>
        <path d="M22 185H283" className="table-rule" />
        <text x="23" y="218" className="diagram-field">
          rated_power
        </text>
        <text x="283" y="218" textAnchor="end" className="diagram-value">
          {sourceValues.power.value} {sourceValues.power.unit}
        </text>
      </Plate>
      <Plate
        x={442}
        y={90}
        width={313}
        height={263}
        title="typed device record"
      >
        <text x="23" y="108" className="diagram-field">
          primary_voltage_v
        </text>
        <text x="23" y="160" className="conversion-value accent-text">
          {format(voltage)}
          <tspan className="conversion-unit"> V</tspan>
        </text>
        <path d="M22 185H291" className="table-rule" />
        <text x="23" y="218" className="diagram-field">
          rated_power_va
        </text>
        <text x="291" y="249" textAnchor="end" className="diagram-value">
          {format(power)}
        </text>
      </Plate>
      <path
        d="M360 226H431"
        className="relationship-line"
        markerEnd="url(#data-arrow)"
      />
      <text x="397" y="201" textAnchor="middle" className="conversion-factor">
        ×1,000
      </text>
      <Route d="M69 393H730" routeRef={routeRef} />
    </>
  )
}

function Validation({
  corrected,
  routeRef,
}: {
  corrected: boolean
  routeRef: RefObject<SVGPathElement | null>
}) {
  return (
    <>
      <Plate
        x={44}
        y={60}
        width={354}
        height={160}
        title="quality checks / primary"
      >
        <Row
          y={101}
          field="device_id"
          value={device.device_id}
          width={354}
          selected
        />
        <text x="22" y="140" className="diagram-field diagram-checks">
          completeness · units · references
        </text>
      </Plate>
      <path
        d="M398 164H459M459 164H528M459 164V361H528"
        className="relationship-line"
      />
      <text x="440" y="133" className="cardinality">
        PASS
      </text>
      <text x="432" y="312" className="cardinality exception-ink">
        {corrected ? 'RECHECK' : 'MISMATCH'}
      </text>
      <Plate x={535} y={92} width={220} height={128} title="valid stream">
        <text x="22" y="99" className="diagram-value success-ink">
          Ready for use
        </text>
      </Plate>
      <Plate
        x={230}
        y={345}
        width={525}
        height={123}
        title={
          corrected
            ? 'TX-00428 / corrected & rechecked'
            : 'TX-00428 / quarantine, not discard'
        }
        className={corrected ? 'corrected-plate' : 'exception-plate'}
      >
        <text x="22" y="93" className="diagram-field">
          primary_voltage_v
        </text>
        <text
          x="500"
          y="93"
          textAnchor="end"
          className={`diagram-value ${corrected ? 'success-ink' : 'exception-ink'}`}
        >
          {corrected ? format(voltage) : sourceValues.primary.value} V
        </text>
      </Plate>
      {corrected && (
        <path
          d="M740 345V260Q740 245 720 245H645V230"
          className="corrected-route"
          markerEnd="url(#data-arrow)"
        />
      )}
      <Route
        d="M65 266H490Q510 266 510 244V175Q510 164 530 164"
        routeRef={routeRef}
      />
      <g
        className={`exception-record ${corrected ? 'is-corrected' : ''}`}
        style={{
          transform: corrected
            ? 'translate(645px, 242px)'
            : 'translate(460px, 329px)',
        }}
      >
        <rect x="-5" y="-5" width="10" height="10" rx="1" />
      </g>
    </>
  )
}

function Deployment({
  routeRef,
}: {
  routeRef: RefObject<SVGPathElement | null>
}) {
  return (
    <>
      <text x="80" y="53" className="diagram-note">
        ILLUSTRATIVE OPERATING ENVIRONMENT
      </text>
      <path
        d="M399 180V223H164V300M399 223H630V300M579 130H710V239"
        className="relationship-line"
      />
      <Plate
        x={180}
        y={82}
        width={400}
        height={98}
        title="container / cloud runtime"
      >
        <text x="22" y="84" className="diagram-value">
          Image + runtime configuration
        </text>
      </Plate>
      <Plate x={40} y={300} width={310} height={130} title="database">
        <text x="22" y="95" className="diagram-value">
          Structured records
        </text>
      </Plate>
      <Plate x={448} y={300} width={310} height={130} title="object storage">
        <text x="22" y="95" className="diagram-value">
          Persistent files
        </text>
      </Plate>
      <text x="666" y="262" textAnchor="middle" className="diagram-field">
        Identity
      </text>
      <Route d="M80 237H400V267H630" routeRef={routeRef} />
    </>
  )
}

function Consumption({
  routeRef,
}: {
  routeRef: RefObject<SVGPathElement | null>
}) {
  return (
    <>
      <Plate x={80} y={70} width={640} height={260} title="asset_quality">
        <Row
          y={103}
          field="device_id"
          value={device.device_id}
          width={640}
          selected
        />
        <Row
          y={157}
          field="primary_voltage_v"
          value={`${format(voltage)} V`}
          width={640}
        />
        <Row
          y={205}
          field="rated_power_va"
          value={`${format(power)} VA`}
          width={640}
        />
        <text x="22" y="244" className="diagram-field">
          {device.substation}
        </text>
        <text
          x="617"
          y="244"
          textAnchor="end"
          className="diagram-value success-ink"
        >
          Validated
        </text>
      </Plate>
      <path d="M400 342V385" className="relationship-line" />
      <text x="400" y="420" textAnchor="middle" className="diagram-value">
        13,800 V ← ×1,000 ← 13.8 kV
      </text>
      <Route d="M35 367H740" routeRef={routeRef} />
    </>
  )
}

export function StageDiagram({
  stage,
  corrected,
  routeRef,
}: {
  stage: number
  corrected: boolean
  routeRef: RefObject<SVGPathElement | null>
}) {
  switch (stage) {
    case 0:
      return <Discovery routeRef={routeRef} />
    case 1:
      return <Ingestion routeRef={routeRef} />
    case 2:
      return <Modeling routeRef={routeRef} />
    case 3:
      return <Transformation routeRef={routeRef} />
    case 4:
      return <Validation routeRef={routeRef} corrected={corrected} />
    case 5:
      return <Deployment routeRef={routeRef} />
    default:
      return <Consumption routeRef={routeRef} />
  }
}

const overviewLabels = [
  'Question',
  'Source XML',
  'Relations',
  'Normalize',
  'Validate',
  'Persist',
  'Use',
]
const overviewValues = [
  'required fields',
  device.device_id,
  '1 → N',
  'kV → V',
  'pass / inspect',
  'durable data',
  '13,800 V',
]

export function PipelineOverview({
  idPrefix,
  compact = false,
}: {
  idPrefix: string
  compact?: boolean
}) {
  return (
    <>
      <svg
        className="pipeline-overview-wide"
        viewBox={`0 0 1440 ${compact ? 245 : 340}`}
      >
        <defs>
          <linearGradient
            id={`${idPrefix}-overview-glass`}
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop stopColor="#fff" stopOpacity=".95" />
            <stop offset="1" stopColor="#c3d6e9" stopOpacity=".2" />
          </linearGradient>
        </defs>
        <path d="M65 203H1370" className="overview-route" />
        {chapters.map((chapter, i) => (
          <g
            key={chapter.id}
            transform={`translate(${30 + i * 200} ${58 + Math.abs(i - 3) * 9})`}
            className="overview-stage"
          >
            <g transform="skewY(-4)">
              <path d="M0 140H160V0l9 10v140H9Z" className="glass-depth" />
              <rect
                width="160"
                height="140"
                rx="2"
                className="overview-face"
                fill={`url(#${idPrefix}-overview-glass)`}
              />
              <path d="M1 24V1H159M0 40H160" className="table-rule" />
              <text x="16" y="27" className="overview-index">
                {chapter.number} / {overviewLabels[i]}
              </text>
              {i === 1 ? (
                <>
                  <text x="16" y="78" className="overview-code">
                    {'<asset'}
                  </text>
                  <text x="16" y="103" className="overview-code accent-text">
                    {'id="TX-00427">'}
                  </text>
                </>
              ) : i === 2 ? (
                <g className="overview-relations">
                  <path d="M28 80H80V64H135M80 80V105H135" />
                  <rect x="16" y="66" width="30" height="28" />
                  <rect x="115" y="51" width="30" height="26" />
                  <rect x="115" y="93" width="30" height="26" />
                </g>
              ) : i === 3 ? (
                <>
                  <text x="16" y="79" className="overview-code">
                    13.8 kV
                  </text>
                  <text x="16" y="112" className="overview-code accent-text">
                    → 13,800 V
                  </text>
                </>
              ) : i === 4 ? (
                <>
                  <text x="16" y="79" className="overview-code">
                    ✓ complete
                  </text>
                  <text x="16" y="110" className="overview-code">
                    ↳ inspect
                  </text>
                </>
              ) : (
                <>
                  <path
                    d="M17 69H139M17 93H139M17 117H107M63 56V129"
                    className="table-rule"
                  />
                  <rect
                    x="17"
                    y="82"
                    width="122"
                    height="23"
                    className="selected-row-fill"
                  />
                </>
              )}
            </g>
            {!compact && (
              <>
                <text x="4" y="196" className="overview-stage-name">
                  {chapter.name}
                </text>
                <text x="4" y="222" className="overview-stage-value">
                  {overviewValues[i]}
                </text>
              </>
            )}
          </g>
        ))}
        <g className="overview-record">
          <rect x="-5" y="-5" width="10" height="10" rx="2" />
        </g>
      </svg>
      <svg className="pipeline-overview-mobile" viewBox="0 0 800 400">
        <defs>
          <linearGradient id={`${idPrefix}-mobile-glass`}>
            <stop stopColor="#fff" stopOpacity=".95" />
            <stop offset="1" stopColor="#d5e3f0" stopOpacity=".35" />
          </linearGradient>
        </defs>
        <path d="M80 270H720" className="overview-route" />
        <g transform="translate(50 80) skewY(-4)">
          <path d="M0 190H290V0l12 12v190H12Z" className="glass-depth" />
          <rect
            width="290"
            height="190"
            rx="2"
            className="mobile-glass-face"
            fill={`url(#${idPrefix}-mobile-glass)`}
          />
          <text x="25" y="43" className="mobile-overview-label">
            SOURCE XML
          </text>
          <text x="25" y="100" className="mobile-overview-value">
            {device.device_id}
          </text>
          <text x="25" y="145" className="mobile-overview-value">
            13.8 kV
          </text>
        </g>
        <g transform="translate(445 80) skewY(-4)">
          <path d="M0 190H290V0l12 12v190H12Z" className="glass-depth" />
          <rect
            width="290"
            height="190"
            rx="2"
            className="mobile-glass-face"
            fill={`url(#${idPrefix}-mobile-glass)`}
          />
          <text x="25" y="43" className="mobile-overview-label">
            VALIDATED RECORD
          </text>
          <text x="25" y="100" className="mobile-overview-value">
            {device.device_id}
          </text>
          <text x="25" y="145" className="mobile-overview-value accent-text">
            {format(voltage)} V
          </text>
        </g>
        <path d="m371 166 34 18-34 18" className="relationship-line" />
      </svg>
    </>
  )
}
