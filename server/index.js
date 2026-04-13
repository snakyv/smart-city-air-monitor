import cors from 'cors'
import express from 'express'
import { CommandQueue } from './commands/CommandQueue.js'
import { PurifierController } from './commands/PurifierController.js'
import {
    ResetFilterCommand,
    SetPowerCommand,
    StartPurifierCommand,
    StopPurifierCommand
} from './commands/commands.js'
import { DEFAULT_LIMITS } from './config/limits.js'
import {
    createAlerts,
    createCityOverview,
    createDistrictSummary,
    createTimeSeries,
    normalizeLimits
} from './services/airQualityService.js'
import { loadSensorReadings } from './services/dataLoader.js'

const app = express()
const port = 3001

app.use(cors())
app.use(express.json())

const purifierController = new PurifierController()
const commandQueue = new CommandQueue()

function createCommand(type, target, power) {
    switch (type) {
        case 'START_PURIFIER':
            return new StartPurifierCommand(purifierController, target, Number(power) || 60)
        case 'STOP_PURIFIER':
            return new StopPurifierCommand(purifierController, target)
        case 'SET_POWER':
            return new SetPowerCommand(purifierController, target, Number(power) || 0)
        case 'RESET_FILTER':
            return new ResetFilterCommand(purifierController, target)
        default:
            return null
    }
}

app.get('/api/air/summary', async (req, res) => {
    try {
        const limits = normalizeLimits(req.query)
        const readings = await loadSensorReadings()
        const summary = createDistrictSummary(readings, limits)
        const overview = createCityOverview(summary)

        res.json({
            generatedAt: new Date().toISOString(),
            limits,
            ...overview,
            summary
        })
    } catch (error) {
        res.status(500).json({
            message: 'Не вдалося обробити показники сенсорів',
            error: error.message
        })
    }
})

app.get('/api/air/alerts', async (req, res) => {
    try {
        const limits = normalizeLimits(req.query)
        const readings = await loadSensorReadings()
        const summary = createDistrictSummary(readings, limits)
        const alerts = createAlerts(summary)

        res.json({ alerts })
    } catch (error) {
        res.status(500).json({
            message: 'Не вдалося згенерувати сповіщення',
            error: error.message
        })
    }
})

app.get('/api/air/timeseries', async (req, res) => {
    try {
        const limits = normalizeLimits(req.query)
        const district = req.query.district || 'all'
        const readings = await loadSensorReadings()
        const points = createTimeSeries(readings, district, limits)

        res.json({
            district,
            points
        })
    } catch (error) {
        res.status(500).json({
            message: 'Не вдалося сформувати часовий ряд',
            error: error.message
        })
    }
})

app.get('/api/purifiers/queue', (req, res) => {
    res.json({
        queue: commandQueue.getQueue()
    })
})

app.get('/api/purifiers/history', (req, res) => {
    res.json({
        history: commandQueue.getHistory()
    })
})

app.get('/api/purifiers/state', (req, res) => {
    res.json({
        state: purifierController.getStates()
    })
})

app.post('/api/purifiers/commands', (req, res) => {
    const { type, target, power } = req.body

    if (!type || !target) {
        return res.status(400).json({
            message: 'Потрібно передати тип команди та район'
        })
    }

    const command = createCommand(type, target, power)

    if (!command) {
        return res.status(400).json({
            message: 'Невідомий тип команди'
        })
    }

    const queue = commandQueue.add(command)

    res.status(201).json({
        message: 'Команду додано до черги',
        queue
    })
})

app.post('/api/purifiers/execute-next', (req, res) => {
    const result = commandQueue.executeNext()

    if (!result) {
        return res.status(400).json({
            message: 'Черга команд порожня'
        })
    }

    res.json({
        message: 'Наступну команду виконано',
        result
    })
})

app.post('/api/purifiers/execute-all', (req, res) => {
    const results = commandQueue.executeAll()

    if (results.length === 0) {
        return res.status(400).json({
            message: 'Черга команд порожня'
        })
    }

    res.json({
        message: 'Усі команди виконано',
        results
    })
})

app.get('/api/limits/default', (req, res) => {
    res.json({
        limits: DEFAULT_LIMITS
    })
})

app.listen(port, () => {
    console.log(`Server started at http://localhost:${port}`)
})