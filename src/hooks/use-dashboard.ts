import { dashboardService } from '@/services/dashboard/dashboardService'
import { useState, useEffect } from 'react'

interface KPI {
  label: string
  value: string
  change: string
  icon: string
  color: string
}

interface PerformanceData {
  hour: string
  ventas: number
}

interface MonthlyData {
  month: string
  eventos: number
  ingresos: number
}

interface StockData {
  name: string
  value: number
}

interface DashboardData {
  range: {
    from: string
    to: string
    prevFrom: string
    prevTo: string
    tz: string
  }
  kpis: {
    totalVentas: {
      label: string
      value: string
      change: string
    }
    allKpiData: KPI[]
  }
  charts: {
    performanceData: PerformanceData[]
    monthlyChartData: MonthlyData[]
    stockData: StockData[]
  }
}

export const useDashboard = (establishmentId: string) => {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dateRange, setDateRange] = useState({
    from: new Date().toISOString().split('T')[0], // Hoy
    to: new Date().toISOString().split('T')[0]     // Hoy
  })

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await dashboardService.getSummary({
        establishmentId,
        from: dateRange.from,
        to: dateRange.to,
        tz: 'America/Lima'
      })

      setData(response)
    } catch (err: any) {
      setError(err?.message || 'Error al cargar el dashboard')
      console.error('Dashboard error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (establishmentId) {
      fetchDashboardData()
    }
  }, [establishmentId, dateRange])

  const updateDateRange = (from: string, to: string) => {
    setDateRange({ from, to })
  }

  const setToday = () => {
    const today = new Date().toISOString().split('T')[0]
    setDateRange({ from: today, to: today })
  }

  const setThisWeek = () => {
    const today = new Date()
    const firstDay = new Date(today.setDate(today.getDate() - today.getDay()))
    const lastDay = new Date(today.setDate(today.getDate() - today.getDay() + 6))
    
    setDateRange({
      from: firstDay.toISOString().split('T')[0],
      to: lastDay.toISOString().split('T')[0]
    })
  }

  const setThisMonth = () => {
    const today = new Date()
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0)
    
    setDateRange({
      from: firstDay.toISOString().split('T')[0],
      to: lastDay.toISOString().split('T')[0]
    })
  }

  return {
    data,
    loading,
    error,
    dateRange,
    updateDateRange,
    setToday,
    setThisWeek,
    setThisMonth,
    refetch: fetchDashboardData
  }
}