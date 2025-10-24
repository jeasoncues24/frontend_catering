"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Printer, Eye, ArrowDown, ArrowUp } from "lucide-react"

const mockGuides = [
  {
    id: "GI-001",
    type: "ingreso",
    date: "2025-01-15",
    warehouse: "Almacén Central",
    items: 5,
    status: "completado",
    total: 2500,
  },
  {
    id: "GS-001",
    type: "salida",
    date: "2025-01-14",
    warehouse: "Almacén Central",
    items: 3,
    status: "completado",
    total: 1200,
  },
  {
    id: "GI-002",
    type: "ingreso",
    date: "2025-01-13",
    warehouse: "Almacén Norte",
    items: 8,
    status: "pendiente",
    total: 3800,
  },
]

export function GuidesModule() {
  const [guides, setGuides] = useState(mockGuides)
  const [showForm, setShowForm] = useState(false)
  const [guideType, setGuideType] = useState("ingreso")

  const getStatusColor = (status: string) => {
    return status === "completado" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
  }

  const getTypeIcon = (type: string) => {
    return type === "ingreso" ? (
      <ArrowDown className="h-4 w-4 text-green-600" />
    ) : (
      <ArrowUp className="h-4 w-4 text-red-600" />
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Guías de Movimiento</h2>
          <p className="text-sm text-muted-foreground">Total: {guides.length} guías</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva Guía
        </Button>
      </div>

      {showForm && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg">Crear Nueva Guía</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs value={guideType} onValueChange={setGuideType}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="ingreso">Guía de Ingreso</TabsTrigger>
                <TabsTrigger value="salida">Guía de Salida</TabsTrigger>
              </TabsList>

              <TabsContent value="ingreso" className="space-y-4 mt-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Almacén Destino</Label>
                    <Input placeholder="Seleccionar almacén" />
                  </div>
                  <div className="space-y-2">
                    <Label>Proveedor</Label>
                    <Input placeholder="Nombre del proveedor" />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="salida" className="space-y-4 mt-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Almacén Origen</Label>
                    <Input placeholder="Seleccionar almacén" />
                  </div>
                  <div className="space-y-2">
                    <Label>Destino</Label>
                    <Input placeholder="Ej: Evento, Cliente" />
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex gap-2">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Crear Guía
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-foreground">ID</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">Tipo</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">Almacén</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">Fecha</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">Items</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">Total</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">Estado</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {guides.map((guide) => (
                <tr key={guide.id} className="hover:bg-muted/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-foreground">{guide.id}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(guide.type)}
                      <span className="capitalize">{guide.type}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{guide.warehouse}</td>
                  <td className="px-6 py-4 text-muted-foreground">{guide.date}</td>
                  <td className="px-6 py-4 text-muted-foreground">{guide.items}</td>
                  <td className="px-6 py-4 font-semibold">S/ {guide.total.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(guide.status)}`}>
                      {guide.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" className="gap-1">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="gap-1">
                        <Printer className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
