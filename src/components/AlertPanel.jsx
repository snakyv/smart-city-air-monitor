export default function AlertPanel({ alerts }) {
    return (
        <section className="card">
            <h2>Тривожні сповіщення</h2>

            {alerts.length === 0 ? (
                <p className="muted">Активних перевищень не зафіксовано.</p>
            ) : (
                <div className="alert-list">
                    {alerts.map(alert => (
                        <div key={alert.district} className="alert-item">
                            <h3>{alert.district}</h3>
                            <p>{alert.message}</p>
                            <p className="muted">
                                Середній індекс: {alert.averageIndex.toFixed(2)}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </section>
    )
}