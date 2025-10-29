"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button" // Necesitamos el componente Button para los selectores de fecha
import {
  LineChart,
  Line,
  AreaChart, // Usaremos AreaChart en lugar de LineChart para el desempeño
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
import { TrendingUp, Package, Users, ShoppingCart, CalendarDays, DollarSign } from "lucide-react"
import { cn } from "@/lib/utils" // Asumo que tienes una utilidad 'cn' para combinar clases

// --- DATOS ---

// Los KPI se mantienen, pero extraeremos "Ingresos" para la tarjeta principal
const allKpiData = [
  { label: "Total de ventas", value: "2,450", change: "+12%", icon: DollarSign, color: "bg-green-100 text-green-600" },
  { label: "Stock Total", value: "2,450", change: "+12%", icon: Package, color: "bg-blue-100 text-blue-600" },
  { label: "Eventos Este Mes", value: "24", change: "+8%", icon: ShoppingCart, color: "bg-green-100 text-green-600" },
  { label: "Clientes Activos", value: "156", change: "+5%", icon: Users, color: "bg-purple-100 text-purple-600" },
]
const totalVentas = { 
  label: "Total en ventas", 
  value: "S/ 8.283,35", // Usando el valor de tu imagen
  change: "+18%", 
  icon: TrendingUp, 
  color: "bg-orange-100 text-orange-600" 
}

// Datos para el gráfico de desempeño (simulación horaria para el ejemplo)
const performanceData = [
    { hour: "00:00", ventas: 10 },
    { hour: "02:00", ventas: 5 },
    { hour: "04:00", ventas: 20 },
    { hour: "06:00", ventas: 130 },
    { hour: "08:00", ventas: 125 },
    { hour: "10:00", ventas: 240 },
    { hour: "12:00", ventas: 250 },
    { hour: "14:00", ventas: 280 },
    { hour: "16:00", ventas: 350 },
    { hour: "18:00", ventas: 400 },
    { hour: "20:00", ventas: 360 },
]

const monthlyChartData = [
  { month: "Ene", eventos: 18, ingresos: 32000 },
  { month: "Feb", eventos: 22, ingresos: 38000 },
  { month: "Mar", eventos: 24, ingresos: 45230 },
  { month: "Abr", eventos: 20, ingresos: 35000 },
  { month: "May", eventos: 26, ingresos: 52000 },
]

const stockData = [
  { name: "Decoración", value: 35 },
  { name: "Catering", value: 28 },
  { name: "Textil", value: 22 },
  { name: "Flores", value: 15 },
]

const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"]


export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-6"> {/* Fondo ligeramente gris */}
      <div className="mx-auto max-w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        </div>

        {/*  KPIs Secundarios y Gráficos */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-6">
            {/* Otros KPIs Secundarios */}
            {allKpiData.map((kpi, index) => {
                const Icon = kpi.icon
                return (
                    <Card key={index} className="hover:shadow-md transition-shadow">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-sm font-medium text-muted-foreground">{kpi.label}</CardTitle>
                                <div className={`p-2 rounded-lg ${kpi.color}`}>
                                    <Icon className="h-4 w-4" />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-foreground">{kpi.value}</div>
                            <p className="text-xs text-green-600 mt-1">{kpi.change} vs mes anterior</p>
                        </CardContent>
                    </Card>
                )
            })}
        </div>

        {/* . Tarjeta Principal de Ventas y Rendimiento */}
        <Card className="mb-6 shadow-lg">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-lg font-medium text-gray-500">
              {/* {totalVentas.label} */}
            </CardTitle>
            <div className="flex justify-between items-end">
                {/* <div className="text-5xl font-bold text-gray-900">
                    {totalVentas.value}
                </div> */}
                <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                    {/* Botones de selección de tiempo */}
                    {["Hoje", "Ontem", "Essa Semana", "Esse mês"].map((time, index) => (
                        <Button 
                            key={time} 
                            variant={index === 0 ? "default" : "ghost"}
                            size="sm"
                            className={cn(
                                index === 0 ? "bg-black text-white hover:bg-gray-800" : "text-gray-600 hover:bg-gray-200"
                            )}
                        >
                            {time}
                        </Button>
                    ))}
                    <Button variant="ghost" size="sm" className="text-gray-600 hover:bg-gray-200">
                        <CalendarDays className="h-4 w-4 mr-2" />
                        Escolher data
                    </Button>
                </div>
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-6">
            <CardTitle className="text-base font-semibold text-gray-700 mb-4">
                Desempeño en ventas
            </CardTitle>
            <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={performanceData}>
                    <defs>
                        {/* Definición del gradiente para el área rellena */}
                        <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#BBF812" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#BBF812" stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                    <XAxis dataKey="hour" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" domain={[0, 500]} />
                    <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb" }} />
                    <Area 
                        type="monotone" 
                        dataKey="ventas" 
                        stroke="#BBF812" // Color de la línea
                        fillOpacity={1} 
                        fill="url(#colorVentas)" // Aplicar el gradiente
                        strokeWidth={2}
                    />
                </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        

      </div>
    </div>
  )
}