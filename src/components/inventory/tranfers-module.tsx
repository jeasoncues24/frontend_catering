"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, ArrowRight } from "lucide-react"

const mockTransfers = [
  {
    id: "TR-001",
    from: "Almacén Central",
    to: "Almacén Norte",
    date: "2025-01-15",
    items: 12,
    status: "completado",
  },
  {
    id: "TR-002",
    from: "Almacén Sur",
    to: "Almacén Central",
    date: "2025-01-14",
    items: 8,
    status: "en tránsito",
  },
  {
    id: "TR-003",
    from: "Almacén Central",
    to: "Almacén Sur",
    date: "2025-01-13",
    items: 15,
    status: "completado",
  },
]

export function TransfersModule() {
  const [transfers, setTransfers] = useState(mockTransfers)
  const [showForm, setShowForm] = useState(false)

  const getStatusColor = (status: string) => {
    if (status === "completado") return "bg-green-100 text-green-800"
    if (status === "en tránsito") return "bg-blue-100 text-blue-800"
    return "bg-yellow-100 text-yellow-800"
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Transferencias</h2>
          <p className="text-sm text-muted-foreground">Total: {transfers.length} transferencias</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva Transferencia
        </Button>
      </div>

      {showForm && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg">Crear Nueva Transferencia</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Almacén Origen</Label>
                <Input placeholder="Seleccionar almacén" />
              </div>
              <div className="flex items-end justify-center pb-2">
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <Label>Almacén Destino</Label>
                <Input placeholder="Seleccionar almacén" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Cantidad de Items</Label>
              <Input type="number" placeholder="Ej: 10" />
            </div>
            <div className="flex gap-2">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Crear Transferencia
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {transfers.map((transfer) => (
          <Card key={transfer.id} className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-semibold text-foreground">{transfer.from}</p>
                      <p className="text-sm text-muted-foreground">Origen</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-semibold text-foreground">{transfer.to}</p>
                      <p className="text-sm text-muted-foreground">Destino</p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">ID: {transfer.id}</p>
                  <p className="font-semibold text-foreground">{transfer.items} items</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                <div className="text-sm text-muted-foreground">{transfer.date}</div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(transfer.status)}`}>
                  {transfer.status}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
