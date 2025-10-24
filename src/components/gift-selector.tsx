"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Search, Check, X } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"

interface GiftSelectorProps {
  includesGift: boolean
  selectedGift: any[]
  onToggleGift: (includes: boolean) => void
  onSelectGift: (gifts: any[]) => void
  products: any[]
  services: any[]
}

export function GiftSelector({
  includesGift,
  selectedGift = [],
  onToggleGift,
  onSelectGift,
  products = [],
  services = [],
}: GiftSelectorProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const allGiftOptions = useMemo(() => {
    const productsFormatted = products.map((p) => ({
      id: `product-${p.id || p.pk || p.name}`,
      name: p.name || p.nombre || "Producto sin nombre",
      description: p.description || p.descripcion || "Sin descripción",
      image: p.image || p.imagen || "/placeholder.svg",
      type: "Producto",
    }))

    const servicesFormatted = services.map((s) => ({
      id: `service-${s.id || s.pk || s.name}`,
      name: s.name || s.nombre || "Servicio sin nombre",
      description: s.description || s.descripcion || "Sin descripción",
      image: s.image || s.imagen || "/placeholder.svg",
      type: "Servicio",
    }))

    return [...productsFormatted, ...servicesFormatted]
  }, [products, services])

  const filteredGifts = allGiftOptions.filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase()))

  const isSelected = (giftId: string) => {
    return selectedGift.some((g) => g.id === giftId)
  }

  // const handleSelect = (gift: any) => {
  //   onSelectGift(gift)
  //   setOpen(false)
  // }
  const handleToggleGift = (gift: any) => {
    if (isSelected(gift.id)) {
      // Remover el regalo
      onSelectGift(selectedGift.filter((g) => g.id !== gift.id))
    } else {
      // Agregar el regalo
      onSelectGift([...selectedGift, gift])
    }
  }

  const handleRemoveGift = (giftId: string) => {
    onSelectGift(selectedGift.filter((g) => g.id !== giftId))
  }

  const handleDone = () => {
    setOpen(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-medium">
          Regalos incluidos
          {includesGift && selectedGift.length > 0 && (
            <Badge variant="secondary" className="ml-auto">
              {selectedGift.length} {selectedGift.length === 1 ? "regalo" : "regalos"}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="gift-toggle" className="text-sm text-foreground">
            ¿Este paquete incluye regalos?
          </Label>
          <Switch id="gift-toggle" checked={includesGift} onCheckedChange={onToggleGift} />
        </div>

        {includesGift && (
          <>
            {/* Lista de regalos seleccionados */}
            {selectedGift.length > 0 && (
              <div className="space-y-2">
                {selectedGift.map((gift) => (
                  <div
                    key={gift.id}
                    className="flex items-center gap-3 rounded-lg border border-border bg-muted/50 p-3"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-foreground text-sm">{gift.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">{gift.description}</p>
                      <Badge variant="outline" className="mt-1.5 text-xs">
                        {gift.type}
                      </Badge>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 shrink-0"
                      onClick={() => handleRemoveGift(gift.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Botón para abrir el diálogo */}
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full bg-transparent">
                  {selectedGift.length > 0 ? "Agregar más regalos" : "Seleccionar regalos"}
                </Button>
              </DialogTrigger>

              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center justify-between">
                    <span>Seleccionar regalos</span>
                    {selectedGift.length > 0 && <Badge variant="secondary">{selectedGift.length} seleccionados</Badge>}
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Buscar regalos..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>

                  <ScrollArea className="h-[400px] pr-4">
                    <div className="space-y-2">
                      {filteredGifts.length > 0 ? (
                        filteredGifts.map((gift) => {
                          const selected = isSelected(gift.id)
                          return (
                            <button
                              key={gift.id}
                              onClick={() => handleToggleGift(gift)}
                              className={`flex w-full items-center gap-3 rounded-lg border p-4 text-left transition-colors ${
                                selected ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50"
                              }`}
                            >
                              <div className="flex-1">
                                <p className="font-medium text-foreground">{gift.name}</p>
                                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{gift.description}</p>
                                <Badge variant="outline" className="mt-2">
                                  {gift.type}
                                </Badge>
                              </div>
                              {selected && (
                                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary">
                                  <Check className="h-3 w-3 text-primary-foreground" />
                                </div>
                              )}
                            </button>
                          )
                        })
                      ) : (
                        <p className="text-sm text-muted-foreground text-center py-4">No se encontraron regalos.</p>
                      )}
                    </div>
                  </ScrollArea>

                  <div className="flex justify-end gap-2 pt-2 border-t">
                    <Button variant="outline" onClick={() => setOpen(false)}>
                      Cancelar
                    </Button>
                    <Button onClick={handleDone}>Confirmar ({selectedGift.length})</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </>
        )}
      </CardContent>
    </Card>
  )
}
