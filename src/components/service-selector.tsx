"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, X } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Checkbox } from "@/components/ui/checkbox"

// Mock data
const SERVICES_MOCK = [
  { id: "1", name: "Catering completo", price: 50, category: "Alimentación" },
  { id: "2", name: "Decoración floral", price: 80, category: "Decoración" },
  { id: "3", name: "Fotografía profesional", price: 120, category: "Multimedia" },
  { id: "4", name: "Video HD", price: 150, category: "Multimedia" },
  { id: "5", name: "DJ y sonido", price: 100, category: "Entretenimiento" },
  { id: "6", name: "Iluminación LED", price: 70, category: "Técnico" },
  { id: "7", name: "Meseros", price: 30, category: "Personal" },
  { id: "8", name: "Seguridad", price: 40, category: "Personal" },
]

interface ServiceWithQuantity {
  id: string
  name: string
  price: number
  category: string
  quantity: number
  image?: string
}

interface ServiceSelectorProps {
  selected: ServiceWithQuantity[]
  onSelect: (services: ServiceWithQuantity[]) => void
  availableServices?: any[]
  maxBudget?: number
  currentSpent?: number
}

const getDisplayValue = (value: any): string => {
  if (typeof value === "string") return value
  if (typeof value === "number") return value.toString()
  if (value && typeof value === "object" && "name" in value) return value.name
  return ""
}

const getNumericValue = (value: any): number => {
  if (typeof value === "number") return value
  if (typeof value === "string") return Number.parseFloat(value) || 0
  return 0
}

export function ServiceSelector({
  selected,
  onSelect,
  availableServices = [],
  maxBudget,
  currentSpent = 0,
}: ServiceSelectorProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [tempSelected, setTempSelected] = useState<ServiceWithQuantity[]>(selected)

  const SERVICES = availableServices.length > 0 ? availableServices : SERVICES_MOCK

  const filteredServices = SERVICES.filter((service) => {
    const serviceName = getDisplayValue(service.name).toLowerCase()
    const serviceCategory = getDisplayValue(service.category).toLowerCase()
    const query = searchQuery.toLowerCase()
    return serviceName.includes(query) || serviceCategory.includes(query)
  })

  const handleToggle = (service: any) => {
    const exists = tempSelected.find((s) => s.id === service.id)
    if (exists) {
      setTempSelected(tempSelected.filter((s) => s.id !== service.id))
    } else {
      setTempSelected([...tempSelected, { ...service, quantity: 1 }])
    }
  }

  const handleQuantityChange = (serviceId: string, quantity: number) => {
    if (quantity <= 0) {
      setTempSelected(tempSelected.filter((s) => s.id !== serviceId))
    } else {
      setTempSelected(tempSelected.map((s) => (s.id === serviceId ? { ...s, quantity } : s)))
    }
  }

  const canAddService = (service: any): boolean => {
    if (!maxBudget) return true
    const serviceCost = getNumericValue(service.price)
    return currentSpent + serviceCost <= maxBudget
  }

  const handleConfirm = () => {
    onSelect(tempSelected)
    setOpen(false)
  }

  const handleRemove = (serviceId: string) => {
    onSelect(selected.filter((s) => s.id !== serviceId))
  }

  const totalServiceCost = tempSelected.reduce((sum, s) => sum + s.price * s.quantity, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-medium">
          Servicios
          {selected.length > 0 && (
            <Badge variant="secondary" className="ml-auto">
              {selected.length} seleccionados
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {selected.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selected.map((service) => (
              <Badge key={service.id} variant="outline" className="gap-1 pr-1 text-xs">
                {getDisplayValue(service.name)} x{service.quantity}
                <button onClick={() => handleRemove(service.id)} className="ml-1 rounded-sm hover:bg-muted">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
        <Dialog
          open={open}
          onOpenChange={(isOpen) => {
            setOpen(isOpen)
            if (isOpen) setTempSelected(selected)
          }}
        >
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full bg-transparent">
              {selected.length > 0 ? "Modificar servicios" : "Seleccionar servicios"}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Seleccionar servicios</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar servicios..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <ScrollArea className="h-[400px] pr-4">
                <div className="space-y-2">
                  {filteredServices.map((service) => {
                    const selected = tempSelected.find((s) => s.id === service.id)
                    const canAdd = canAddService(service)
                    return (
                      <div
                        key={service.id}
                        className={`flex items-center gap-3 rounded-lg border p-4 ${
                          !canAdd && !selected ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      >
                        <Checkbox
                          checked={!!selected}
                          onCheckedChange={() => handleToggle(service)}
                          disabled={!canAdd && !selected}
                        />
                        <img
                          src={`${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV}${service.image}`}
                          alt={getDisplayValue(service.name)}
                          className="h-16 w-16 rounded-md border border-border object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground">{getDisplayValue(service.name)}</p>
                          <p className="text-sm text-muted-foreground">
                            {getDisplayValue(service.category)} • S/ {getNumericValue(service.price).toFixed(2)}
                          </p>
                          {!canAdd && !selected && <p className="text-xs text-destructive mt-1">Excede presupuesto</p>}
                        </div>
                        {selected && (
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleQuantityChange(service.id, selected.quantity - 1)}
                              className="h-8 w-8 p-0"
                            >
                              −
                            </Button>
                            <span className="w-8 text-center font-medium">{selected.quantity}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleQuantityChange(service.id, selected.quantity + 1)}
                              className="h-8 w-8 p-0"
                            >
                              +
                            </Button>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleConfirm}>Confirmar ({tempSelected.length})</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
