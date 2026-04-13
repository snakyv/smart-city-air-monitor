import { useEffect, useState } from 'react'
import { airApi } from '../api/airApi'

const commandLabels = {
    START_PURIFIER: 'Запуск очищувача',
    STOP_PURIFIER: 'Зупинка очищувача',
    SET_POWER: 'Зміна потужності',
    RESET_FILTER: 'Скидання фільтра'
}

export default function PurifierCommandPanel({
                                                 districts,
                                                 queue,
                                                 history,
                                                 state,
                                                 onRefresh
                                             }) {
    const [target, setTarget] = useState('')
    const [commandType, setCommandType] = useState('START_PURIFIER')
    const [power, setPower] = useState(70)
    const [statusMessage, setStatusMessage] = useState('')

    useEffect(() => {
        if (!target && districts.length > 0) {
            setTarget(districts[0])
            return
        }

        if (target && districts.length > 0 && !districts.includes(target)) {
            setTarget(districts[0])
        }
    }, [districts, target])

    const needsPower =
        commandType === 'START_PURIFIER' || commandType === 'SET_POWER'

    async function handleEnqueue() {
        try {
            if (!target) {
                setStatusMessage('Оберіть район для команди.')
                return
            }

            const payload = {
                type: commandType,
                target
            }

            if (needsPower) {
                payload.power = Number(power)
            }

            const response = await airApi.enqueueCommand(payload)
            setStatusMessage(response.message)
            await onRefresh?.()
        } catch (currentError) {
            setStatusMessage(currentError.message)
        }
    }

    async function handleExecuteNext() {
        try {
            const response = await airApi.executeNext()
            setStatusMessage(response.message)
            await onRefresh?.()
        } catch (currentError) {
            setStatusMessage(currentError.message)
        }
    }

    async function handleExecuteAll() {
        try {
            const response = await airApi.executeAll()
            setStatusMessage(response.message)
            await onRefresh?.()
        } catch (currentError) {
            setStatusMessage(currentError.message)
        }
    }

    return (
        <section className="card">
            <h2>Керування очищувачами</h2>

            <div className="command-grid">
                <div className="field">
                    <label htmlFor="purifier-target">Район</label>
                    <select
                        id="purifier-target"
                        value={target}
                        onChange={event => setTarget(event.target.value)}
                    >
                        {districts.map(district => (
                            <option key={district} value={district}>
                                {district}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="field">
                    <label htmlFor="purifier-command">Команда</label>
                    <select
                        id="purifier-command"
                        value={commandType}
                        onChange={event => setCommandType(event.target.value)}
                    >
                        {Object.entries(commandLabels).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="field">
                    <label htmlFor="purifier-power">Потужність</label>
                    <input
                        id="purifier-power"
                        type="number"
                        min="0"
                        max="100"
                        value={power}
                        disabled={!needsPower}
                        onChange={event => setPower(event.target.value)}
                    />
                </div>
            </div>

            <div className="button-row">
                <button className="button button--primary" onClick={handleEnqueue}>
                    Додати в чергу
                </button>
                <button className="button" onClick={handleExecuteNext}>
                    Виконати наступну
                </button>
                <button className="button" onClick={handleExecuteAll}>
                    Виконати всі
                </button>
            </div>

            {statusMessage && <p className="status-inline">{statusMessage}</p>}

            <div className="subsection">
                <h3>Черга команд</h3>
                {queue.length === 0 ? (
                    <p className="muted">Черга порожня.</p>
                ) : (
                    <div className="mini-list">
                        {queue.map(item => (
                            <div key={`${item.type}-${item.target}-${item.id}`} className="mini-list__item">
                                <strong>{commandLabels[item.type]}</strong> — {item.target}
                                {item.payload?.power !== undefined ? ` (${item.payload.power}%)` : ''}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="subsection">
                <h3>Виконані команди</h3>
                {history.length === 0 ? (
                    <p className="muted">Поки що команд не виконано.</p>
                ) : (
                    <div className="mini-list">
                        {history.map((item, index) => (
                            <div key={`${item.type}-${item.target}-${index}`} className="mini-list__item">
                                <strong>{commandLabels[item.type]}</strong> — {item.target}
                                {item.payload?.power !== undefined ? ` (${item.payload.power}%)` : ''}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="subsection">
                <h3>Поточний стан пристроїв</h3>
                {state.length === 0 ? (
                    <p className="muted">Стан пристроїв з’явиться після виконання команд.</p>
                ) : (
                    <div className="device-grid">
                        {state.map(device => (
                            <div key={device.target} className="device-card">
                                <h4>{device.target}</h4>
                                <p>Увімкнено: {device.isRunning ? 'так' : 'ні'}</p>
                                <p>Потужність: {device.power}%</p>
                                <p>Стан фільтра: {device.filterHealth}%</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    )
}