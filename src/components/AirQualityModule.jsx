import { useEffect, useMemo, useRef, useState } from 'react'
import AlertPanel from './AlertPanel'
import FilterToolbar from './FilterToolbar'
import PersonalLimitsPanel from './PersonalLimitsPanel'
import PollutionChart from './PollutionChart'
import PurifierCommandPanel from './PurifierCommandPanel'
import SummaryCards from './SummaryCards'
import TopZonesList from './TopZonesList'

const initialFilters = {
    district: 'all',
    gas: 'pm25'
}

export default function AirQualityModule({
                                             summaryResponse,
                                             alerts,
                                             timeseries,
                                             limits,
                                             defaultLimits,
                                             loading,
                                             error,
                                             onLimitsApply,
                                             onFiltersChange,
                                             purifierQueue,
                                             purifierHistory,
                                             purifierState,
                                             onPurifierRefresh
                                         }) {
    const [filters, setFilters] = useState(initialFilters)
    const isFirstSync = useRef(true)

    const districts = useMemo(() => {
        return summaryResponse?.summary?.map(item => item.district) ?? []
    }, [summaryResponse])

    useEffect(() => {
        if (isFirstSync.current) {
            isFirstSync.current = false
            return
        }

        onFiltersChange?.(filters)
    }, [filters, onFiltersChange])

    if (loading) {
        return <div className="status-panel">Завантаження даних сенсорів...</div>
    }

    if (error) {
        return <div className="status-panel status-panel--error">{error}</div>
    }

    if (!summaryResponse) {
        return <div className="status-panel">Дані відсутні.</div>
    }

    return (
        <div className="page-shell">
            <header className="hero">
                <p className="hero__eyebrow">Smart City Air Monitor</p>
                <h1>Система моніторингу якості повітря</h1>
                <p className="hero__text">
                    Дані надходять із розподілених JSON-джерел, агрегуються на сервері та
                    оновлюються на клієнті без перезавантаження сторінки.
                </p>
            </header>

            <SummaryCards
                cityAverageIndex={summaryResponse.cityAverageIndex}
                alertCount={summaryResponse.alertCount}
                mostPollutedDistrict={summaryResponse.mostPollutedDistrict}
                districtsCount={summaryResponse.summary.length}
            />

            <section className="grid-layout">
                <div className="main-column">
                    <FilterToolbar
                        districts={districts}
                        filters={filters}
                        onChange={setFilters}
                    />

                    <PollutionChart
                        data={timeseries}
                        selectedGas={filters.gas}
                        selectedDistrict={filters.district}
                    />

                    <AlertPanel alerts={alerts} />
                </div>

                <aside className="side-column">
                    <TopZonesList
                        zones={summaryResponse.summary}
                        selectedDistrict={filters.district}
                    />

                    <PersonalLimitsPanel
                        limits={limits}
                        defaultLimits={defaultLimits}
                        onApply={onLimitsApply}
                    />

                    <PurifierCommandPanel
                        districts={districts}
                        queue={purifierQueue}
                        history={purifierHistory}
                        state={purifierState}
                        onRefresh={onPurifierRefresh}
                    />
                </aside>
            </section>
        </div>
    )
}