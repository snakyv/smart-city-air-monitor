function StatCard({ title, value }) {
    return (
        <div className="card stat-card">
            <p className="stat-card__title">{title}</p>
            <h3 className="stat-card__value">{value}</h3>
        </div>
    )
}

export default function SummaryCards({
                                         cityAverageIndex,
                                         alertCount,
                                         mostPollutedDistrict,
                                         districtsCount
                                     }) {
    return (
        <section className="summary-grid">
            <StatCard
                title="Середній індекс по місту"
                value={cityAverageIndex.toFixed(2)}
            />
            <StatCard
                title="Кількість активних сповіщень"
                value={alertCount}
            />
            <StatCard
                title="Найбільш забруднений район"
                value={mostPollutedDistrict}
            />
            <StatCard
                title="Кількість районів у моніторингу"
                value={districtsCount}
            />
        </section>
    )
}