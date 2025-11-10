"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import cookies from "js-cookie"
import { useBranchStore } from "@/store/branchStore"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { Download, Loader2, RefreshCcw } from "lucide-react"
import {
  useStockReport,
  useEventsReport,
  useTopEvents,
  useTopServices,
  useTopClients
} from "@/hooks/use-reports"

const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"]

export default function ReportsPage() {
  const params = useParams()
  const { selectedBranch } = useBranchStore()
  const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined)
  const [activeTab, setActiveTab] = useState("stock")

  // Hooks para cada reporte
  const { data: stockData, loading: stockLoading, refetch: refetchStock } = useStockReport(establishmentId)
  const { data: eventsData, loading: eventsLoading, refetch: refetchEvents } = useEventsReport(establishmentId)
  const { data: topEventsData, loading: topEventsLoading, refetch: refetchTopEvents } = useTopEvents(establishmentId)
  const { data: topServicesData, loading: topServicesLoading, refetch: refetchTopServices } = useTopServices(establishmentId)
  const { data: topClientsData, loading: topClientsLoading, refetch: refetchTopClients } = useTopClients(establishmentId)

  useEffect(() => {
    const user = cookies.get("user")
    if (user && selectedBranch) {
      setEstablishmentId(selectedBranch)
    }
  }, [selectedBranch])

  const formatDate = (isoDate: string | Date) => {
    let date: Date
    
    if (typeof isoDate === 'string') {
      // Si viene como "2025-11-01T00:00:00.000Z", extraer solo la fecha
      const dateOnly = isoDate.split('T')[0] // "2025-11-01"
      const [y, m, d] = dateOnly.split('-').map(Number)
      date = new Date(y, m - 1, d) // Crear fecha local
    } else {
      date = isoDate
    }
    
    return date.toLocaleDateString("es-PE", {
      day: "numeric",
      month: "long",
      year: "numeric"
    })
  }

  const handleExport = () => {
    // Implementar exportación según el tab activo
    console.log(`Exportando reporte: ${activeTab}`)
  }

  const handleRefresh = () => {
    switch (activeTab) {
      case 'stock':
        refetchStock()
        break
      case 'eventos':
        refetchEvents()
        break
      case 'top-eventos':
        refetchTopEvents()
        break
      case 'servicios':
        refetchTopServices()
        break
      case 'clientes':
        refetchTopClients()
        break
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-full">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Reportes</h1>
            <p className="mt-2 text-muted-foreground">Análisis detallado de stock, eventos y clientes</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleRefresh} className="h-12">
              <RefreshCcw className="h-4 w-4 mr-2" />
              Actualizar
            </Button>
            <Button className="gap-2 h-12" onClick={handleExport}>
              <Download className="h-4 w-4" />
              Exportar
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="stock">Stock</TabsTrigger>
            <TabsTrigger value="eventos">Eventos</TabsTrigger>
            <TabsTrigger value="top-eventos">Top Eventos</TabsTrigger>
            <TabsTrigger value="servicios">Servicios</TabsTrigger>
            <TabsTrigger value="clientes">Clientes</TabsTrigger>
          </TabsList>

          {/* Stock Report */}
          <TabsContent value="stock" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Consolidado de Stock</CardTitle>
                <CardDescription>Inventario actual por categoría</CardDescription>
              </CardHeader>
              <CardContent>
                {stockLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                  </div>
                ) : stockData.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No hay datos de stock disponibles
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-muted border-b border-border">
                        <tr>
                          <th className="px-6 py-3 text-left font-semibold text-foreground">Categoría</th>
                          <th className="px-6 py-3 text-left font-semibold text-foreground">Total</th>
                          <th className="px-6 py-3 text-left font-semibold text-foreground">Disponible</th>
                          <th className="px-6 py-3 text-left font-semibold text-foreground">Reservado</th>
                          <th className="px-6 py-3 text-left font-semibold text-foreground">Valor (S/)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {stockData.map((item, index) => (
                          <tr key={index} className="hover:bg-muted/50 transition-colors">
                            <td className="px-6 py-4 font-medium text-foreground">{item.category}</td>
                            <td className="px-6 py-4 text-muted-foreground">{item.total}</td>
                            <td className="px-6 py-4">
                              <span className="px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">
                                {item.available}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <span className="px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 text-xs font-medium">
                                {item.reserved}
                              </span>
                            </td>
                            <td className="px-6 py-4 font-semibold">S/ {item.value.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Events Report */}
          <TabsContent value="eventos" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Reporte de Eventos</CardTitle>
                <CardDescription>Eventos realizados recientemente</CardDescription>
              </CardHeader>
              <CardContent>
                {eventsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                  </div>
                ) : eventsData.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No hay eventos registrados
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-muted border-b border-border">
                        <tr>
                          <th className="px-6 py-3 text-left font-semibold text-foreground">Fecha</th>
                          <th className="px-6 py-3 text-left font-semibold text-foreground">Tipo</th>
                          <th className="px-6 py-3 text-left font-semibold text-foreground">Cliente</th>
                          <th className="px-6 py-3 text-left font-semibold text-foreground">Items</th>
                          <th className="px-6 py-3 text-left font-semibold text-foreground">Ingresos</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {eventsData.map((event, index) => (
                          <tr key={index} className="hover:bg-muted/50 transition-colors">
                            <td className="px-6 py-4 text-muted-foreground">{formatDate(event.date)}</td>
                            <td className="px-6 py-4 font-medium text-foreground">{event.type}</td>
                            <td className="px-6 py-4 text-muted-foreground">{event.client}</td>
                            <td className="px-6 py-4 text-muted-foreground">{event.items}</td>
                            <td className="px-6 py-4 font-semibold">S/ {event.revenue.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Top Events */}
          <TabsContent value="top-eventos" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Eventos Más Solicitados</CardTitle>
                <CardDescription>Distribución de tipos de eventos</CardDescription>
              </CardHeader>
              <CardContent>
                {topEventsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                  </div>
                ) : topEventsData.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No hay datos disponibles
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={topEventsData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ event, percentage }) => `${event} ${percentage}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {topEventsData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Services Report */}
          <TabsContent value="servicios" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Servicios Top</CardTitle>
                <CardDescription>Servicios más solicitados</CardDescription>
              </CardHeader>
              <CardContent>
                {topServicesLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                  </div>
                ) : topServicesData.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No hay datos disponibles
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={topServicesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="service" stroke="#6b7280" angle={-45} textAnchor="end" height={100} />
                      <YAxis stroke="#6b7280" />
                      <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb" }} />
                      <Legend />
                      <Bar dataKey="count" fill="#3b82f6" name="Cantidad" />
                      <Bar dataKey="revenue" fill="#10b981" name="Ingresos (S/)" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Top Clients */}
          <TabsContent value="clientes" className="mt-6 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Clientes Top</CardTitle>
                <CardDescription>Clientes con mayor volumen de eventos</CardDescription>
              </CardHeader>
              <CardContent>
                {topClientsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                  </div>
                ) : topClientsData.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    No hay datos disponibles
                  </div>
                ) : (
                  <div className="space-y-4">
                    {topClientsData.map((client, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">{client.name}</p>
                          <p className="text-sm text-muted-foreground">{client.events} eventos</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-foreground">S/ {client.revenue.toLocaleString()}</p>
                          <p className="text-sm text-muted-foreground">Ingresos totales</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}