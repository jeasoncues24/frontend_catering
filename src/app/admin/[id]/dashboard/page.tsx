"use client"

import { useEffect, useState } from "react"
import cookies from "js-cookie"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import {
  TrendingUp,
  Package,
  Users,
  ShoppingCart,
  DollarSign,
  Loader2,
} from "lucide-react"

import { useDashboard } from "@/hooks/use-dashboard"
import { useBranchStore } from "@/store/branchStore"

// Colores para el pie chart
const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"]

// Iconos permitidos en los KPIs
const iconMap = {
  DollarSign,
  Package,
  ShoppingCart,
  Users,
  TrendingUp,
}

type KPIIconKey = keyof typeof iconMap

type KpiItem = {
  label: string
  value: number | string
  change?: string
  color: string // clase tailwind para el fondo del icono
  icon: KPIIconKey
}

type TotalVentasKpi = {
  label: string
  value: number | string
  change?: string
}

type Kpis = {
  allKpiData: KpiItem[]
  totalVentas: TotalVentasKpi
}

type PerformanceDataPoint = {
  hour: string
  ventas: number
}

type MonthlyChartDataPoint = {
  month: string
  eventos: number
  ingresos: number
}

type StockDataPoint = {
  name: string
  value: number
}

type DashboardCharts = {
  performanceData: PerformanceDataPoint[]
  monthlyChartData: MonthlyChartDataPoint[]
  stockData: StockDataPoint[]
}

type DashboardData = {
  kpis: Kpis
  charts: DashboardCharts
}

type UseDashboardResult = {
  data: DashboardData | null
  loading: boolean
  error?: string
  setToday: () => void
  setThisWeek: () => void
  setThisMonth: () => void
}

export default function DashboardPage() {
  const { selectedBranch } = useBranchStore()
  const [establishmentId, setEstablishmentId] = useState<string | undefined>(
    undefined,
  )

  useEffect(() => {
    const user = cookies.get("user")
    if (user && selectedBranch) {
      setEstablishmentId(selectedBranch)
    }
  }, [selectedBranch])

  const { data, loading, error, setToday, setThisWeek, setThisMonth } =
    useDashboard(establishmentId!) as UseDashboardResult

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">{error}</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!data) return null

  const { kpis, charts } = data

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        </div>

        {/* KPIs */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
          {kpis.allKpiData.map((kpi, index) => {
            const Icon = iconMap[kpi.icon]
            return (
              <Card
                key={index}
                className="hover:shadow-md transition-shadow"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {kpi.label}
                    </CardTitle>
                    <div className={`p-2 rounded-lg ${kpi.color}`}>
                      {Icon && <Icon className="h-4 w-4" />}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">
                    {kpi.value}
                  </div>
                  {kpi.change && (
                    <p className="text-xs text-green-600 mt-1">
                      {kpi.change} vs periodo anterior
                    </p>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Tarjeta principal de ventas */}
        <Card className="mb-6 shadow-lg">
          <CardHeader className="p-4 sm:p-6">
            <div className="flex justify-between items-end gap-4">
              <div>
                <CardTitle className="text-lg font-medium text-gray-500 mb-2">
                  {kpis.totalVentas.label}
                </CardTitle>
                <div className="text-5xl font-bold text-gray-900">
                  {kpis.totalVentas.value}
                </div>
                {kpis.totalVentas.change && (
                  <p className="text-sm text-green-600 mt-1">
                    {kpis.totalVentas.change}
                  </p>
                )}
              </div>

              <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                <Button
                  variant="default"
                  size="sm"
                  onClick={setToday}
                  className="bg-black text-white hover:bg-gray-800"
                >
                  Hoy
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={setThisWeek}
                  className="text-gray-600 hover:bg-gray-200"
                >
                  Esta semana
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={setThisMonth}
                  className="text-gray-600 hover:bg-gray-200"
                >
                  Este mes
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-6">
            <CardTitle className="text-base font-semibold text-gray-700 mb-4">
              Desempeño en ventas
            </CardTitle>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={charts.performanceData}>
                <defs>
                  <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="#BBF812"
                      stopOpacity={0.8}
                    />
                    <stop
                      offset="95%"
                      stopColor="#BBF812"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e5e7eb"
                  vertical={false}
                />
                <XAxis dataKey="hour" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    border: "1px solid #e5e7eb",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="ventas"
                  stroke="#BBF812"
                  fillOpacity={1}
                  fill="url(#colorVentas)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gráficos Mensuales y Stock */}
        <div className="grid gap-6 md:grid-cols-2 mb-6">
          {/* Mensual */}
          <Card>
            <CardHeader>
              <CardTitle>Eventos e Ingresos Mensuales</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={charts.monthlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="eventos"
                    fill="#3b82f6"
                    name="Eventos"
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="ingresos"
                    fill="#10b981"
                    name="Ingresos (S/)"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Stock */}
          <Card>
            <CardHeader>
              <CardTitle>Distribución de Stock</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={charts.stockData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {charts.stockData.map((entry, index) => (
                      <Cell
                        key={`cell-${entry.name}-${index}`}
                        fill={colors[index % colors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
