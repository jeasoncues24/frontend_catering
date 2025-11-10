"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, ArrowRight, Eye, Download } from "lucide-react"
import { customToast } from "@/components/ui/custom-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

interface TransfersModuleProps {
  companyId: string
  establishmentId: string
}

interface Transfer {
  id: string
  from: string
  to: string
  date: string
  items: number
  status: "completado" | "en tránsito" | "pendiente"
}

const mockTransfers: Transfer[] = [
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

export function TransfersModule({ companyId, establishmentId }: TransfersModuleProps) {
  const [transfers, setTransfers] = useState<Transfer[]>(mockTransfers)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    from: "",
    to: "",
    items: ""
  })

  const handleCreateTransfer = () => {
    if (!formData.from || !formData.to || !formData.items) {
      customToast.error({
        title: "Error",
        description: "Por favor completa todos los campos."
      })
      return
    }

    if (formData.from === formData.to) {
      customToast.error({
        title: "Error",
        description: "El almacén origen y destino no pueden ser el mismo."
      })
      return
    }

    const newTransfer: Transfer = {
      id: `TR-${String(transfers.length + 1).padStart(3, "0")}`,
      from: formData.from,
      to: formData.to,
      date: new Date().toISOString().split('T')[0],
      items: Number(formData.items),
      status: "pendiente",
    }

    setTransfers([newTransfer, ...transfers])
    setFormData({ from: "", to: "", items: "" })
    setIsCreateModalOpen(false)

    customToast.success({
      title: "Transferencia creada",
      description: "La transferencia fue creada correctamente."
    })
  }

  const getStatusColor = (status: string) => {
    if (status === "completado") return "bg-green-100 text-green-600 border-green-200"
    if (status === "en tránsito") return "bg-blue-100 text-blue-600 border-blue-200"
    return "bg-yellow-100 text-yellow-600 border-yellow-200"
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Transferencias</h2>
          <p className="text-sm text-gray-500">Total: {transfers.length} transferencias</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Exportar
          </Button>
          <Button 
            onClick={() => setIsCreateModalOpen(true)} 
            className="gap-2 bg-black hover:bg-gray-800 text-white"
          >
            <Plus className="h-4 w-4" />
            Nueva Transferencia
          </Button>
        </div>
      </div>

      <div className="grid gap-4">
        {transfers.map((transfer) => (
          <Card key={transfer.id} className="hover:shadow-md transition-shadow bg-white border border-gray-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div className="text-left">
                      <p className="font-semibold text-gray-900">{transfer.from}</p>
                      <p className="text-sm text-gray-500">Origen</p>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-400 flex-shrink-0" />
                    <div className="text-left">
                      <p className="font-semibold text-gray-900">{transfer.to}</p>
                      <p className="text-sm text-gray-500">Destino</p>
                    </div>
                  </div>
                </div>
                <div className="text-right ml-4">
                  <p className="text-sm text-gray-500">ID: {transfer.id}</p>
                  <p className="font-semibold text-gray-900">{transfer.items} items</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-gray-200 pt-4">
                <div className="text-sm text-gray-500">{transfer.date}</div>
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(transfer.status)}>
                    {transfer.status}
                  </Badge>
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Modal Crear Transferencia */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Crear Nueva Transferencia</DialogTitle>
            <DialogDescription>
              Transfiere productos entre almacenes
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3 items-end">
              <div className="space-y-2">
                <Label>Almacén Origen *</Label>
                <Select value={formData.from} onValueChange={(v) => setFormData({...formData, from: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Almacén Central">Almacén Central</SelectItem>
                    <SelectItem value="Almacén Norte">Almacén Norte</SelectItem>
                    <SelectItem value="Almacén Sur">Almacén Sur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center justify-center pb-2">
                <ArrowRight className="h-5 w-5 text-gray-400" />
              </div>
              
              <div className="space-y-2">
                <Label>Almacén Destino *</Label>
                <Select value={formData.to} onValueChange={(v) => setFormData({...formData, to: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Almacén Central">Almacén Central</SelectItem>
                    <SelectItem value="Almacén Norte">Almacén Norte</SelectItem>
                    <SelectItem value="Almacén Sur">Almacén Sur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Cantidad de Items *</Label>
              <Input 
                type="number" 
                placeholder="Ej: 10"
                value={formData.items}
                onChange={(e) => setFormData({...formData, items: e.target.value})}
              />
            </div>

            {formData.from && formData.to && formData.from !== "" && formData.to !== "" && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-700">
                  <strong>Transferencia:</strong> {formData.items || "0"} items de{" "}
                  <strong>{formData.from}</strong> a <strong>{formData.to}</strong>
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateTransfer} className="bg-black hover:bg-gray-800 text-white">
              Crear Transferencia
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}