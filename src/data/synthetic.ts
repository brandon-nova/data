export const device = {
  device_id: 'TX-00427',
  device_type: 'TRANSFORMER',
  name: 'North Ridge Transformer 04',
  substation_id: 'SUB-018',
  substation: 'North Ridge',
  manufacturer: 'Example Electric',
  manufacturer_id: 'MFR-012',
  rated_power_va: 2500000,
  primary_voltage_v: 13800,
  secondary_voltage_v: 480,
  installation_date: '2024-03-18',
  status: 'IN_SERVICE',
  source: 'Synthetic utility asset registry',
} as const

export const sourceValues = {
  primary: { value: '13.8', unit: 'kV' },
  power: { value: '2.5', unit: 'MVA' },
} as const

export const rawXml = `<PowerTransformer id="${device.device_id}">
  <name>${device.name}</name>
  <substation>${device.substation_id}</substation>
  <manufacturer>${device.manufacturer}</manufacturer>
  <ratedPower unit="MVA">${sourceValues.power.value}</ratedPower>
  <primaryVoltage unit="kV">${sourceValues.primary.value}</primaryVoltage>
  <secondaryVoltage unit="V">${device.secondary_voltage_v}</secondaryVoltage>
  <installationDate>${device.installation_date}</installationDate>
  <status>${device.status}</status>
</PowerTransformer>`

export const normalizedDevice = {
  device_id: device.device_id,
  device_type: device.device_type,
  substation_id: device.substation_id,
  rated_power_va: device.rated_power_va,
  primary_voltage_v: device.primary_voltage_v,
  secondary_voltage_v: device.secondary_voltage_v,
  installation_date: device.installation_date,
  status: device.status,
}

export const profiles = [
  {
    id: 'avery',
    name: 'Avery Chen',
    role: 'Data engineer',
    skills: ['Python', 'SQL', 'Snowflake'],
    industry: 'Utilities',
    project: 'Synthetic asset-quality reporting',
    available: 'January',
    initials: 'AC',
  },
  {
    id: 'jordan',
    name: 'Jordan Ellis',
    role: 'Data engineer',
    skills: ['Python', 'SQL', 'AWS'],
    industry: 'Utilities',
    project: 'Synthetic meter ingestion workflow',
    available: 'January',
    initials: 'JE',
  },
  {
    id: 'morgan',
    name: 'Morgan Reed',
    role: 'Analytics engineer',
    skills: ['SQL', 'dbt'],
    industry: 'Retail',
    project: 'Synthetic inventory model',
    available: 'February',
    initials: 'MR',
  },
]
