import { describe, expect, it } from 'vitest'
import { device, normalizedDevice, sourceValues } from '../data/synthetic'
import {
  configurationSql,
  generateConfiguration,
  normalizeValue,
  validateVoltage,
} from './engineering'

describe('synthetic record normalization', () => {
  it('preserves source identity and computes the required normalized values', () => {
    expect(
      normalizeValue(sourceValues.primary.value, sourceValues.primary.unit),
    ).toBe(device.primary_voltage_v)
    expect(
      normalizeValue(sourceValues.power.value, sourceValues.power.unit),
    ).toBe(device.rated_power_va)
    expect(normalizedDevice).toEqual({
      device_id: 'TX-00427',
      device_type: 'TRANSFORMER',
      substation_id: 'SUB-018',
      rated_power_va: 2500000,
      primary_voltage_v: 13800,
      secondary_voltage_v: 480,
      installation_date: '2024-03-18',
      status: 'IN_SERVICE',
    })
  })
  it.each(['', 'abc', 'Infinity', '1e999', '12 volts'])(
    'rejects malformed numeric input %j',
    (value) => {
      expect(() => normalizeValue(value, 'kV')).toThrow()
    },
  )
  it('detects the missing conversion and verifies a corrected result', () => {
    expect(validateVoltage(13.8, 13800)).toEqual({
      passed: false,
      expected: 13800,
      received: 13.8,
      difference: 1000,
    })
    expect(validateVoltage(normalizeValue('13.8', 'kV'), 13800).passed).toBe(
      true,
    )
  })
})

describe('configuration generation', () => {
  it('produces the specified synthetic configuration', () => {
    expect(
      generateConfiguration(
        'TRANSFORMER',
        'primary_voltage_v',
        'V',
        'source_comparison',
      ),
    ).toEqual({
      device_type: 'TRANSFORMER',
      attribute: 'primary_voltage_v',
      expected_unit: 'V',
      rule: 'source_comparison',
      key: 'device_id',
    })
  })
  it.each([
    [
      'devices; DROP TABLE devices',
      'primary_voltage_v',
      'V',
      'source_comparison',
    ],
    ['TRANSFORMER', 'primary_voltage_v; DROP TABLE devices', 'V', 'not_null'],
    ['TRANSFORMER', 'primary_voltage_v', 'kV', 'not_null'],
    ['TRANSFORMER', 'rated_power_va', 'V', 'not_null'],
    ['TRANSFORMER', 'primary_voltage_v', 'V', 'execute'],
    ['toString', 'primary_voltage_v', 'V', 'not_null'],
  ])(
    'rejects non-allowlisted or incompatible configuration',
    (type, attribute, unit, rule) => {
      expect(() => generateConfiguration(type, attribute, unit, rule)).toThrow()
    },
  )
  it('generates discrepant-row queries and surfaces missing source values', () => {
    const sql = configurationSql(
      generateConfiguration(
        'TRANSFORMER',
        'primary_voltage_v',
        'V',
        'source_comparison',
      ),
    )
    expect(sql).toContain('LEFT JOIN source_normalized')
    expect(sql).toContain('OR s.primary_voltage_v IS NULL')
    expect(
      configurationSql(
        generateConfiguration(
          'BREAKER',
          'rated_power_va',
          'VA',
          'positive_value',
        ),
      ),
    ).toContain('d.rated_power_va <= 0 OR d.rated_power_va IS NULL')
  })
})
