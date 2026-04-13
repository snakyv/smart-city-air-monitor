import { useEffect, useState } from 'react'
import { airApi } from './api/airApi'
import AirQualityModule from './components/AirQualityModule'
import './styles.css'

const defaultLimits = {
  co: 9,
  no2: 40,
  so2: 20,
  o3: 100,
  pm25: 25
}

function getSavedLimits() {
  try {
    const saved = localStorage.getItem('air-limits')
    return saved ? { ...defaultLimits, ...JSON.parse(saved) } : defaultLimits
  } catch {
    return defaultLimits
  }
}

export default function App() {
  const [summaryResponse, setSummaryResponse] = useState(null)
  const [alerts, setAlerts] = useState([])
  const [timeseries, setTimeseries] = useState([])
  const [limits, setLimits] = useState(getSavedLimits)
  const [activeFilters, setActiveFilters] = useState({
    district: 'all',
    gas: 'pm25'
  })
  const [purifierQueue, setPurifierQueue] = useState([])
  const [purifierHistory, setPurifierHistory] = useState([])
  const [purifierState, setPurifierState] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function refreshDashboard(nextLimits = limits, district = activeFilters.district) {
    const [summaryData, alertsData, seriesData] = await Promise.all([
      airApi.getSummary(nextLimits),
      airApi.getAlerts(nextLimits),
      airApi.getTimeSeries(district, nextLimits)
    ])

    setSummaryResponse(summaryData)
    setAlerts(alertsData.alerts)
    setTimeseries(seriesData.points)
  }

  async function refreshPurifierData() {
    const [queueData, historyData, stateData] = await Promise.all([
      airApi.getQueue(),
      airApi.getHistory(),
      airApi.getPurifierState()
    ])

    setPurifierQueue(queueData.queue)
    setPurifierHistory(historyData.history)
    setPurifierState(stateData.state)
  }

  useEffect(() => {
    async function bootstrap() {
      try {
        setLoading(true)
        setError('')
        await Promise.all([refreshDashboard(), refreshPurifierData()])
      } catch (currentError) {
        setError(currentError.message)
      } finally {
        setLoading(false)
      }
    }

    bootstrap()
  }, [])

  useEffect(() => {
    localStorage.setItem('air-limits', JSON.stringify(limits))
  }, [limits])

  useEffect(() => {
    const timerId = setInterval(async () => {
      try {
        await Promise.all([
          refreshDashboard(limits, activeFilters.district),
          refreshPurifierData()
        ])
      } catch {
      }
    }, 15000)

    return () => clearInterval(timerId)
  }, [limits, activeFilters.district])

  async function handleLimitsApply(nextLimits) {
    try {
      setLoading(true)
      setError('')
      setLimits(nextLimits)
      await refreshDashboard(nextLimits, activeFilters.district)
    } catch (currentError) {
      setError(currentError.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleFiltersChange(nextFilters) {
    const districtChanged = nextFilters.district !== activeFilters.district
    setActiveFilters(nextFilters)

    if (!districtChanged) {
      return
    }

    try {
      setError('')
      const seriesData = await airApi.getTimeSeries(nextFilters.district, limits)
      setTimeseries(seriesData.points)
    } catch (currentError) {
      setError(currentError.message)
    }
  }

  return (
      <AirQualityModule
          summaryResponse={summaryResponse}
          alerts={alerts}
          timeseries={timeseries}
          limits={limits}
          defaultLimits={defaultLimits}
          loading={loading}
          error={error}
          onLimitsApply={handleLimitsApply}
          onFiltersChange={handleFiltersChange}
          purifierQueue={purifierQueue}
          purifierHistory={purifierHistory}
          purifierState={purifierState}
          onPurifierRefresh={refreshPurifierData}
      />
  )
}