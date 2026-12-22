import { useState } from 'react'
import { CornerDownRight } from 'lucide-react'
import { device, sourceValues } from '../../data/synthetic'

const format = (value: number) => value.toLocaleString('en-US')
const lineage = {
  primary_voltage_v: {
    label: 'Primary voltage',
    output: `${format(device.primary_voltage_v)} V`,
    steps: [
      `${format(device.primary_voltage_v)} V`,
      'Unit normalization · ×1,000',
      `${sourceValues.primary.value} ${sourceValues.primary.unit}`,
      'Source XML · primaryVoltage',
    ],
  },
  rated_power_va: {
    label: 'Rated power',
    output: `${format(device.rated_power_va)} VA`,
    steps: [
      `${format(device.rated_power_va)} VA`,
      'Unit normalization · ×1,000,000',
      `${sourceValues.power.value} ${sourceValues.power.unit}`,
      'Source XML · ratedPower',
    ],
  },
  status: {
    label: 'Operational status',
    output: 'In service',
    steps: [
      'In service',
      'Display label mapping',
      device.status,
      'Source XML · status',
    ],
  },
}

export default function LineageInspector({
  compact = false,
}: {
  compact?: boolean
}) {
  const [field, setField] = useState<keyof typeof lineage>('primary_voltage_v')
  return (
    <div className={compact ? 'lineage compact' : 'lineage'}>
      <div className="asset-header">
        <span className="record-mark" />
        <span>
          {device.device_id}
          <small>Power transformer · {device.substation}</small>
        </span>
        <span className="asset-status">Passed</span>
      </div>
      <div className="asset-values">
        {Object.entries(lineage).map(([key, value]) => (
          <button
            key={key}
            aria-pressed={field === key}
            onClick={() => setField(key as keyof typeof lineage)}
          >
            <span>{value.label}</span>
            <strong>{value.output}</strong>
            <CornerDownRight size={13} />
          </button>
        ))}
      </div>
      <div className="lineage-trace" aria-live="polite">
        <span className="overline">Trace to source</span>
        {lineage[field].steps.map((step, i) => (
          <span key={step}>
            {i > 0 && <span className="trace-arrow">←</span>}
            {step}
          </span>
        ))}
      </div>
      <span className="caption">
        Source available · synthetic utility asset registry
      </span>
    </div>
  )
}
