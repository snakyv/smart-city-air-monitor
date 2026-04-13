function buildQuery(params = {}) {
    const searchParams = new URLSearchParams()

    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            searchParams.append(key, value)
        }
    })

    const query = searchParams.toString()
    return query ? `?${query}` : ''
}

async function request(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        },
        ...options
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
        throw new Error(data.message || 'Помилка запиту до сервера')
    }

    return data
}

export const airApi = {
    getSummary(limits) {
        return request(`/api/air/summary${buildQuery(limits)}`)
    },

    getAlerts(limits) {
        return request(`/api/air/alerts${buildQuery(limits)}`)
    },

    getTimeSeries(district, limits) {
        return request(`/api/air/timeseries${buildQuery({ district, ...limits })}`)
    },

    getQueue() {
        return request('/api/purifiers/queue')
    },

    getHistory() {
        return request('/api/purifiers/history')
    },

    getPurifierState() {
        return request('/api/purifiers/state')
    },

    enqueueCommand(command) {
        return request('/api/purifiers/commands', {
            method: 'POST',
            body: JSON.stringify(command)
        })
    },

    executeNext() {
        return request('/api/purifiers/execute-next', {
            method: 'POST'
        })
    },

    executeAll() {
        return request('/api/purifiers/execute-all', {
            method: 'POST'
        })
    }
}