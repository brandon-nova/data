export const unitFactors = { V: 1, kV: 1000, VA: 1, MVA: 1000000 } as const
export type Unit = keyof typeof unitFactors

export function normalizeValue(value: string, unit: Unit): number {
  if (!(unit in unitFactors)) throw new Error(`Unsupported unit: ${unit}`)
  if (!/^[+-]?\d+(\.\d+)?$/.test(value.trim()))
    throw new Error('A finite numeric value is required.')
  const result = Number(value) * unitFactors[unit]
  if (!Number.isFinite(result))
    throw new Error('Normalized value is outside the supported range.')
  return result
}

export function validateVoltage(received: number, expected: number) {
  return {
    passed: received === expected,
    received,
    expected,
    difference: expected / received,
  }
}

export const deviceTypes = {
  TRANSFORMER: 'Transformer',
  BREAKER: 'Breaker',
  SWITCH: 'Switch',
} as const
export const attributes = {
  primary_voltage_v: 'Primary voltage',
  rated_power_va: 'Rated power',
  secondary_voltage_v: 'Secondary voltage',
} as const
export const rules = {
  source_comparison: 'Source comparison',
  not_null: 'Required value',
  positive_value: 'Positive value',
} as const
export type Configuration = {
  device_type: keyof typeof deviceTypes
  attribute: keyof typeof attributes
  expected_unit: 'V' | 'VA'
  rule: keyof typeof rules
  key: 'device_id'
}

export function generateConfiguration(
  type: string,
  attribute: string,
  unit: string,
  rule: string,
): Configuration {
  if (
    !Object.hasOwn(deviceTypes, type) ||
    !Object.hasOwn(attributes, attribute) ||
    !Object.hasOwn(rules, rule) ||
    !['V', 'VA'].includes(unit)
  )
    throw new Error('Unsupported configuration.')
  if ((attribute === 'rated_power_va' ? 'VA' : 'V') !== unit)
    throw new Error('Unit must match the attribute.')
  return {
    device_type: type as Configuration['device_type'],
    attribute: attribute as Configuration['attribute'],
    expected_unit: unit as Configuration['expected_unit'],
    rule: rule as Configuration['rule'],
    key: 'device_id',
  }
}

export function configurationSql(config: Configuration): string {
  // Revalidate at the boundary; identifiers are selected only from fixed allowlists.
  const safe = generateConfiguration(
    config.device_type,
    config.attribute,
    config.expected_unit,
    config.rule,
  )
  const condition =
    safe.rule === 'not_null'
      ? `d.${safe.attribute} IS NULL`
      : safe.rule === 'positive_value'
        ? `(d.${safe.attribute} <= 0 OR d.${safe.attribute} IS NULL)`
        : `(d.${safe.attribute} <> s.${safe.attribute}\n   OR d.${safe.attribute} IS NULL\n   OR s.${safe.attribute} IS NULL)`
  return `SELECT d.device_id, d.${safe.attribute}\nFROM devices AS d${safe.rule === 'source_comparison' ? '\nLEFT JOIN source_normalized AS s\n  ON d.device_id = s.device_id' : ''}\nWHERE d.device_type = '${safe.device_type}'\n  AND ${condition};`
}
