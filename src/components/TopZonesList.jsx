const gasLabels = {
    co: 'CO',
    no2: 'NO₂',
    so2: 'SO₂',
    o3: 'O₃',
    pm25: 'PM2.5'
}

export default function TopZonesList({ zones, selectedDistrict }) {
    const visibleZones =
        selectedDistrict === 'all'
            ? zones
            : zones.filter(zone => zone.district === selectedDistrict)

    return (
        <section className="card">
            <h2>Найбільш забруднені зони</h2>

            <div className="zone-list" data-testid="top-zones-list">
                {visibleZones.map(zone => (
                    <div key={zone.district} className="zone-item">
                        <div className="zone-item__row">
                            <h3>{zone.district}</h3>
                            <span className={zone.alert ? 'badge badge--danger' : 'badge'}>
                AQI {zone.averageIndex.toFixed(2)}
              </span>
                        </div>

                        <p>
                            PM2.5: {zone.averageGases.pm25.toFixed(2)} | NO₂:{' '}
                            {zone.averageGases.no2.toFixed(2)}
                        </p>

                        <p className="muted">
                            Перевищення:{' '}
                            {zone.exceededGases.length
                                ? zone.exceededGases.map(gas => gasLabels[gas]).join(', ')
                                : 'не зафіксовано'}
                        </p>
                    </div>
                ))}

                {visibleZones.length === 0 && (
                    <p className="muted">Для вибраного району даних немає.</p>
                )}
            </div>
        </section>
    )
}