import { describe, expect, test } from 'vitest'
import { DEFAULT_LIMITS } from '../config/limits.js'
import {
    calculateAirQualityIndex,
    shouldTriggerAlert
} from '../services/airQualityService.js'

describe('airQualityService', () => {
    test('correctly calculates AQI when values are equal to default limits', () => {
        const index = calculateAirQualityIndex(DEFAULT_LIMITS, DEFAULT_LIMITS)
        expect(index).toBe(100)
    })

    test('triggers alert when gas values exceed permitted limits', () => {
        const gases = {
            co: 4,
            no2: 50,
            so2: 12,
            o3: 80,
            pm25: 30
        }

        const result = shouldTriggerAlert(gases, DEFAULT_LIMITS)

        expect(result.triggered).toBe(true)
        expect(result.exceededGases).toEqual(['no2', 'pm25'])
    })
})