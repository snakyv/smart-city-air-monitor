const gasOptions = [
    { value: 'co', label: 'CO' },
    { value: 'no2', label: 'NO₂' },
    { value: 'so2', label: 'SO₂' },
    { value: 'o3', label: 'O₃' },
    { value: 'pm25', label: 'PM2.5' }
]

export default function FilterToolbar({ districts, filters, onChange }) {
    return (
        <section className="card filter-toolbar">
            <div className="field">
                <label htmlFor="district-select">Район</label>
                <select
                    id="district-select"
                    aria-label="Район"
                    value={filters.district}
                    onChange={event =>
                        onChange(previous => ({
                            ...previous,
                            district: event.target.value
                        }))
                    }
                >
                    <option value="all">Усе місто</option>
                    {districts.map(district => (
                        <option key={district} value={district}>
                            {district}
                        </option>
                    ))}
                </select>
            </div>

            <div className="field">
                <label htmlFor="gas-select">Газ</label>
                <select
                    id="gas-select"
                    aria-label="Газ"
                    value={filters.gas}
                    onChange={event =>
                        onChange(previous => ({
                            ...previous,
                            gas: event.target.value
                        }))
                    }
                >
                    {gasOptions.map(option => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>
        </section>
    )
}