import { useEffect, useState } from 'react'

const order = ['co', 'no2', 'so2', 'o3', 'pm25']

const gasLabels = {
    co: 'CO',
    no2: 'NO₂',
    so2: 'SO₂',
    o3: 'O₃',
    pm25: 'PM2.5'
}

export default function PersonalLimitsPanel({
                                                limits,
                                                defaultLimits,
                                                onApply
                                            }) {
    const [draft, setDraft] = useState(limits)

    useEffect(() => {
        setDraft(limits)
    }, [limits])

    function handleChange(key, value) {
        setDraft(previous => ({
            ...previous,
            [key]: value
        }))
    }

    function handleSubmit(event) {
        event.preventDefault()

        const normalized = order.reduce((accumulator, key) => {
            const numericValue = Number(draft[key])
            accumulator[key] =
                Number.isFinite(numericValue) && numericValue > 0
                    ? numericValue
                    : defaultLimits[key]
            return accumulator
        }, {})

        onApply(normalized)
    }

    function handleReset() {
        setDraft(defaultLimits)
        onApply(defaultLimits)
    }

    return (
        <section className="card">
            <h2>Персональні ліміти</h2>

            <form onSubmit={handleSubmit} className="limits-form">
                {order.map(key => (
                    <div className="field" key={key}>
                        <label htmlFor={`limit-${key}`}>{gasLabels[key]}</label>
                        <input
                            id={`limit-${key}`}
                            type="number"
                            step="0.1"
                            min="0.1"
                            value={draft[key]}
                            onChange={event => handleChange(key, event.target.value)}
                        />
                    </div>
                ))}

                <div className="button-row">
                    <button type="submit" className="button button--primary">
                        Застосувати
                    </button>
                    <button
                        type="button"
                        className="button"
                        onClick={handleReset}
                    >
                        Скинути
                    </button>
                </div>
            </form>
        </section>
    )
}