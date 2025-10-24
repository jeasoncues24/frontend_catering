"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Edit2, Trash2, Package } from "lucide-react"

const mockWarehouses = [
  { id: 1, name: "Almacén Central", location: "Lima", capacity: 1000, used: 750, products: 45 },
  { id: 2, name: "Almacén Norte", location: "San Isidro", capacity: 500, used: 320, products: 28 },
  { id: 3, name: "Almacén Sur", location: "Surco", capacity: 800, used: 600, products: 52 },
]

export function WarehouseModule() {
  const [warehouses, setWarehouses] = useState(mockWarehouses)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ name: "", location: "", capacity: "" })

  const handleAddWarehouse = () => {
    if (formData.name && formData.location && formData.capacity) {
      setWarehouses([
        ...warehouses,
        {
          id: warehouses.length + 1,
          name: formData.name,
          location: formData.location,
          capacity: Number.parseInt(formData.capacity),
          used: 0,
          products: 0,
        },
      ])
      setFormData({ name: "", location: "", capacity: "" })
      setShowForm(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Almacenes</h2>
          <p className="text-sm text-muted-foreground">Total: {warehouses.length} almacenes</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo Almacén
        </Button>
      </div>

      {showForm && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg">Agregar Nuevo Almacén</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre</Label>
                <Input
                  id="name"
                  placeholder="Ej: Almacén Central"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Ubicación</Label>
                <Input
                  id="location"
                  placeholder="Ej: Lima"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="capacity">Capacidad (unidades)</Label>
                <Input
                  id="capacity"
                  type="number"
                  placeholder="Ej: 1000"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAddWarehouse} className="gap-2">
                <Plus className="h-4 w-4" />
                Guardar
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {warehouses.map((warehouse) => {
          const usagePercent = (warehouse.used / warehouse.capacity) * 100
          return (
            <Card key={warehouse.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{warehouse.name}</CardTitle>
                    <CardDescription>{warehouse.location}</CardDescription>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm">
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Capacidad</span>
                    <span className="font-semibold">{usagePercent.toFixed(0)}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${Math.min(usagePercent, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {warehouse.used} / {warehouse.capacity} unidades
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-lg bg-muted p-3">
                  <Package className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Productos</p>
                    <p className="font-semibold">{warehouse.products}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
