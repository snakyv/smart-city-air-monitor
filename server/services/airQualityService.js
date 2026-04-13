import { AQI_WEIGHTS, DEFAULT_LIMITS } from '../config/limits.js'

const GAS_KEYS = Object.keys(DEFAULT_LIMITS)

const GAS_LABELS = {
    co: 'CO',
    no2: 'NO₂',
    so2: 'SO₂',
    o3: 'O₃',
    pm25: 'PM2.5'
}

function round(value) {
    return Number(value.toFixed(2))
}

export function normalizeLimits(customLimits = {}) {
    const normalized = {}

    for (const key of GAS_KEYS) {
        const rawValue = Number(customLimits[key])
        normalized[key] =
            Number.isFinite(rawValue) && rawValue > 0 ? rawValue : DEFAULT_LIMITS[key]
    }

    return normalized
}

export function calculateAirQualityIndex(gases, limits = DEFAULT_LIMITS) {
    const normalizedLimits = normalizeLimits(limits)

    const weightedSum = GAS_KEYS.reduce((sum, key) => {
        return sum + (Number(gases[key]) / normalizedLimits[key]) * AQI_WEIGHTS[key]
    }, 0)

    return round(weightedSum * 100)
}

export function detectExceededGases(gases, limits = DEFAULT_LIMITS) {
    const normalizedLimits = normalizeLimits(limits)

    return GAS_KEYS.filter(key => Number(gases[key]) > normalizedLimits[key])
}

export function shouldTriggerAlert(gases, limits = DEFAULT_LIMITS) {
    const exceededGases = detectExceededGases(gases, limits)

    return {
        triggered: exceededGases.length > 0,
        exceededGases
    }
}

function averageGases(readings) {
    const totals = {
        co: 0,
        no2: 0,
        so2: 0,
        o3: 0,
        pm25: 0
    }

    for (const reading of readings) {
        for (const key of GAS_KEYS) {
            totals[key] += Number(reading[key])
        }
    }

    const count = readings.length || 1

    return {
        co: round(totals.co / count),
        no2: round(totals.no2 / count),
        so2: round(totals.so2 / count),
        o3: round(totals.o3 / count),
        pm25: round(totals.pm25 / count)
    }
}

export function createDistrictSummary(readings, limits = DEFAULT_LIMITS) {
    const normalizedLimits = normalizeLimits(limits)
    const grouped = new Map()

    for (const reading of readings) {
        if (!grouped.has(reading.district)) {
            grouped.set(reading.district, [])
        }

        grouped.get(reading.district).push(reading)
    }

    const summary = Array.from(grouped.entries()).map(([district, districtReadings]) => {
        const averageValues = averageGases(districtReadings)
        const averageIndex = calculateAirQualityIndex(averageValues, normalizedLimits)
        const alertState = shouldTriggerAlert(averageValues, normalizedLimits)

        return {
            district,
            averageIndex,
            averageGases: averageValues,
            sensorCount: new Set(districtReadings.map(item => item.sensorId)).size,
            measurementsCount: districtReadings.length,
            latestTimestamp:
                districtReadings
                    .map(item => item.timestamp)
                    .sort()
                    .at(-1) ?? null,
            alert: alertState.triggered || averageIndex > 100,
            exceededGases: alertState.exceededGases,
            recommendedPower: Math.min(100, Math.max(30, Math.round(averageIndex)))
        }
    })

    return summary.sort((left, right) => right.averageIndex - left.averageIndex)
}

export function createCityOverview(summary) {
    if (summary.length === 0) {
        return {
            cityAverageIndex: 0,
            alertCount: 0,
            mostPollutedDistrict: 'Немає даних'
        }
    }

    const cityAverageIndex = round(
        summary.reduce((sum, item) => sum + item.averageIndex, 0) / summary.length
    )

    return {
        cityAverageIndex,
        alertCount: summary.filter(item => item.alert).length,
        mostPollutedDistrict: summary[0].district
    }
}

export function createAlerts(summary) {
    return summary
        .filter(item => item.alert)
        .map(item => {
            const reasonText = item.exceededGases.length
                ? item.exceededGases.map(gas => GAS_LABELS[gas]).join(', ')
                : 'сукупний індекс AQI'

            return {
                district: item.district,
                averageIndex: item.averageIndex,
                exceededGases: item.exceededGases,
                message: `У районі ${item.district} зафіксовано перевищення: ${reasonText}.`
            }
        })
}

export function createTimeSeries(
    readings,
    district = 'all',
    limits = DEFAULT_LIMITS
) {
    const normalizedLimits = normalizeLimits(limits)
    const filtered =
        district === 'all'
            ? readings
            : readings.filter(reading => reading.district === district)

    const groupedByTimestamp = new Map()

    for (const reading of filtered) {
        if (!groupedByTimestamp.has(reading.timestamp)) {
            groupedByTimestamp.set(reading.timestamp, [])
        }

        groupedByTimestamp.get(reading.timestamp).push(reading)
    }

    return Array.from(groupedByTimestamp.entries())
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([timestamp, entries]) => {
            const averages = averageGases(entries)

            return {
                timestamp,
                ...averages,
                index: calculateAirQualityIndex(averages, normalizedLimits)
            }
        })
}