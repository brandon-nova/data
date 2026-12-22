import { device } from '../data/synthetic'

export const pythonExample = `from decimal import Decimal

UNIT_FACTORS = {
    "V": Decimal("1"),
    "kV": Decimal("1000"),
    "VA": Decimal("1"),
    "MVA": Decimal("1000000"),
}

def normalize_value(value: str, unit: str) -> Decimal:
    if unit not in UNIT_FACTORS:
        raise ValueError(f"Unsupported unit: {unit}")

    return Decimal(value) * UNIT_FACTORS[unit]

primary_voltage_v = normalize_value("13.8", "kV")
rated_power_va = normalize_value("2.5", "MVA")`

export const transformSql = `SELECT
    device_id,
    MAX(CASE
        WHEN attribute_name = 'primary_voltage'
         AND unit = 'kV'
        THEN attribute_value * 1000
    END) AS primary_voltage_v,
    MAX(CASE
        WHEN attribute_name = 'rated_power'
         AND unit = 'MVA'
        THEN attribute_value * 1000000
    END) AS rated_power_va
FROM device_attributes
GROUP BY device_id;`

export const cardinalitySql = `SELECT
    device_id,
    COUNT(*) AS terminal_count
FROM terminals
GROUP BY device_id
HAVING COUNT(*) > 1;`
export const antiJoinSql = `SELECT s.device_id
FROM source_devices AS s
LEFT JOIN transformed_devices AS t
    ON s.device_id = t.device_id
WHERE t.device_id IS NULL;`
export const duplicateSql = `SELECT
    device_id,
    COUNT(*) AS record_count
FROM devices
GROUP BY device_id
HAVING COUNT(*) > 1;`
export const referenceSql = `SELECT d.device_id, d.substation_id
FROM devices AS d
LEFT JOIN substations AS s
    ON d.substation_id = s.substation_id
WHERE d.substation_id IS NOT NULL
  AND s.substation_id IS NULL;`
export const traversalCode = `def traverse(node_id, graph, visited=None):
    if visited is None:
        visited = set()
    if node_id in visited:
        return
    visited.add(node_id)
    yield node_id
    for related_id in graph.get(node_id, []):
        yield from traverse(related_id, graph, visited)

# Illustrative graph: ${device.device_id} → T-01 → ${device.device_id}`
