"use client"

import { useState } from "react"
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
import { Download } from "lucide-react"

const stockReport = [
  { category: "Decoración", total: 450, available: 380, reserved: 70, value: 18500 },
  { category: "Catering", total: 320, available: 245, reserved: 75, value: 12800 },
  { category: "Textil", total: 280, available: 210, reserved: 70, value: 8400 },
  { category: "Flores", total: 150, available: 120, reserved: 30, value: 4500 },
]

const eventReport = [
  { date: "2025-01-15", type: "Boda", client: "García López", items: 45, revenue: 5200 },
  { date: "2025-01-14", type: "Cumpleaños", client: "Martínez Ruiz", items: 28, revenue: 2800 },
  { date: "2025-01-13", type: "Corporativo", client: "Tech Solutions", items: 62, revenue: 8500 },
  { date: "2025-01-12", type: "Boda", client: "Rodríguez Pérez", items: 52, revenue: 6200 },
]

const topEvents = [
  { event: "Bodas", count: 45, percentage: 35 },
  { event: "Cumpleaños", count: 32, percentage: 25 },
  { event: "Corporativos", count: 28, percentage: 22 },
  { event: "Bautizos", count: 15, percentage: 12 },
  { event: "Otros", count: 6, percentage: 6 },
]

const topServices = [
  { service: "Decoración Local", count: 38, revenue: 19000 },
  { service: "Catering Completo", count: 32, revenue: 25600 },
  { service: "Fotografía", count: 28, revenue: 16800 },
  { service: "Iluminación", count: 22, revenue: 11000 },
]

const topClients = [
  { name: "García López", events: 8, revenue: 42000 },
  { name: "Martínez Ruiz", events: 6, revenue: 31200 },
  { name: "Tech Solutions", events: 5, revenue: 28500 },
  { name: "Rodríguez Pérez", events: 4, revenue: 22000 },
  { name: "López García", events: 3, revenue: 15600 },
]

const colors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"]

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("stock")

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-full">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Reportes</h1>
            <p className="mt-2 text-muted-foreground">Análisis detallado de stock, eventos y clientes</p>
          </div>
          <Button className="gap-2">
            <Download className="h-4 w-4" />
            Exportar
          </Button>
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
                      {stockReport.map((item, index) => (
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
                      {eventReport.map((event, index) => (
                        <tr key={index} className="hover:bg-muted/50 transition-colors">
                          <td className="px-6 py-4 text-muted-foreground">{event.date}</td>
                          <td className="px-6 py-4 font-medium text-foreground">{event.type}</td>
                          <td className="px-6 py-4 text-muted-foreground">{event.client}</td>
                          <td className="px-6 py-4 text-muted-foreground">{event.items}</td>
                          <td className="px-6 py-4 font-semibold">S/ {event.revenue.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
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
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={topEvents}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ event, percentage }) => `${event} ${percentage}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {topEvents.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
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
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topServices}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="service" stroke="#6b7280" angle={-45} textAnchor="end" height={100} />
                    <YAxis stroke="#6b7280" />
                    <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb" }} />
                    <Legend />
                    <Bar dataKey="count" fill="#3b82f6" name="Cantidad" />
                    <Bar dataKey="revenue" fill="#10b981" name="Ingresos (S/)" />
                  </BarChart>
                </ResponsiveContainer>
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
                <div className="space-y-4">
                  {topClients.map((client, index) => (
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
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
