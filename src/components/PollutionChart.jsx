import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts'

const gasLabels = {
    co: 'CO',
    no2: 'NO₂',
    so2: 'SO₂',
    o3: 'O₃',
    pm25: 'PM2.5'
}

export default function PollutionChart({
                                           data,
                                           selectedGas,
                                           selectedDistrict
                                       }) {
    const districtLabel = selectedDistrict === 'all' ? 'Усе місто' : selectedDistrict

    const chartData = data.map(item => ({
        ...item,
        label: item.timestamp.slice(11, 16)
    }))

    return (
        <section className="card">
            <div className="section-heading">
                <div>
                    <h2>Графік зміни концентрацій</h2>
                    <p data-testid="chart-selected-district">
                        Район: {districtLabel}
                    </p>
                </div>
            </div>

            {chartData.length === 0 ? (
                <p className="muted">Немає даних для побудови графіка.</p>
            ) : (
                <div className="chart-wrapper">
                    <ResponsiveContainer width="100%" height={340}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="label" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line
                                type="monotone"
                                dataKey={selectedGas}
                                name={gasLabels[selectedGas]}
                                stroke="#2563eb"
                                strokeWidth={3}
                                dot={false}
                            />
                            <Line
                                type="monotone"
                                dataKey="index"
                                name="AQI"
                                stroke="#ef4444"
                                strokeWidth={2}
                                dot={false}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}
        </section>
    )
}