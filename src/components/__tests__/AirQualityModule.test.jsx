import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import AirQualityModule from '../AirQualityModule'

const summaryResponse = {
    cityAverageIndex: 101.2,
    alertCount: 1,
    mostPollutedDistrict: 'Industrial',
    summary: [
        {
            district: 'Industrial',
            averageIndex: 145.3,
            averageGases: {
                co: 8.1,
                no2: 55,
                so2: 25,
                o3: 122,
                pm25: 36
            },
            exceededGases: ['no2', 'pm25'],
            alert: true
        },
        {
            district: 'Central',
            averageIndex: 89.7,
            averageGases: {
                co: 4.8,
                no2: 36,
                so2: 16,
                o3: 81,
                pm25: 22
            },
            exceededGases: [],
            alert: false
        }
    ]
}

const defaultLimits = {
    co: 9,
    no2: 40,
    so2: 20,
    o3: 100,
    pm25: 25
}

const timeseries = [
    {
        timestamp: '2026-04-12T08:00:00',
        co: 7.8,
        no2: 52,
        so2: 24,
        o3: 118,
        pm25: 34,
        index: 140
    },
    {
        timestamp: '2026-04-12T10:00:00',
        co: 8.1,
        no2: 58,
        so2: 26,
        o3: 126,
        pm25: 37,
        index: 147
    }
]

describe('AirQualityModule', () => {
    test('passes filter state to child components when district changes', async () => {
        const user = userEvent.setup()
        const onFiltersChange = vi.fn()

        render(
            <AirQualityModule
                summaryResponse={summaryResponse}
                alerts={[]}
                timeseries={timeseries}
                limits={defaultLimits}
                defaultLimits={defaultLimits}
                loading={false}
                error=""
                onLimitsApply={vi.fn()}
                onFiltersChange={onFiltersChange}
                purifierQueue={[]}
                purifierHistory={[]}
                purifierState={[]}
                onPurifierRefresh={vi.fn()}
            />
        )

        expect(screen.getByTestId('top-zones-list')).toHaveTextContent('Industrial')
        expect(screen.getByTestId('top-zones-list')).toHaveTextContent('Central')

        const districtFilterSelect = screen.getByLabelText('Район', {
            selector: '#district-select'
        })

        await user.selectOptions(districtFilterSelect, 'Industrial')

        expect(onFiltersChange).toHaveBeenLastCalledWith({
            district: 'Industrial',
            gas: 'pm25'
        })

        expect(screen.getByTestId('chart-selected-district')).toHaveTextContent('Industrial')
        expect(screen.getByTestId('top-zones-list')).toHaveTextContent('Industrial')
        expect(screen.getByTestId('top-zones-list')).not.toHaveTextContent('Central')
    })
})