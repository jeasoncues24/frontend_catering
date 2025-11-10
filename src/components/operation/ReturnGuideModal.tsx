"use client"

import { useState, useEffect, useMemo } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion"
import { AlertCircle, Warehouse, Trash2, FileText, CheckCircle2 } from "lucide-react"
import { customToast } from "@/components/ui/custom-toast"
import cookies from "js-cookie"

interface DispatchedItem {
  productId: string
  productName: string
  warehouseId: string
  warehouseName: string
  quantityDispatched: number
}

interface ReturnItem {
  productId: string
  productName: string
  warehouseId: string
  warehouseName: string
  quantity: number
  maxQuantity: number
  cost: number
  condition: "good" | "damaged" | "lost"
  notes: string
}

interface Provider {
  id: string
  name: string
  bussines_name: string
}

interface ReturnGuideModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  agendaId: string
  establishmentId: string
  onConfirm: (payload: {
    establishmentId: string
    userId: string
    providerId: string
    items: {
      productId: string
      warehouseId: string
      quantity: number
      cost: number
      condition?: string
      notes?: string
    }[]
    notes?: string
  }) => Promise<void>
}

export default function ReturnGuideModal({
  open,
  onOpenChange,
  agendaId,
  establishmentId,
  onConfirm,
}: ReturnGuideModalProps) {
  const [loading, setLoading] = useState(false)
  const [loadingDispatch, setLoadingDispatch] = useState(false)
  const [providers, setProviders] = useState<Provider[]>([])
  const [selectedProviderId, setSelectedProviderId] = useState<string>("")
  const [dispatchedItems, setDispatchedItems] = useState<DispatchedItem[]>([])
  const [items, setItems] = useState<ReturnItem[]>([])
  const [notes, setNotes] = useState("")
  const [showDamageWarning, setShowDamageWarning] = useState(false)

  const userId = useMemo(() => {
    const userCookie = cookies.get("user")
    if (userCookie) {
      try {
        const userData = JSON.parse(userCookie)
        return userData.id
      } catch {
        return ""
      }
    }
    return ""
  }, [])

  useEffect(() => {
    if (open) {
      loadProviders()
      loadDispatchedItems()
    }
  }, [open, agendaId])

  const loadProviders = async () => {
    try {
      const endpoint = process.env.NEXT_PUBLIC_ENDPOINT_API_DEV || "http://localhost:4000/api/v1"
      const response = await fetch(`${endpoint}/provider/${establishmentId}/active`)
      const data = await response.json()

      if (data.status && data.data) {
        setProviders(data.data)
        if (data.data.length > 0) {
          setSelectedProviderId(data.data[0].id)
        }
      }
    } catch (error) {
      console.error("Error loading providers:", error)
    }
  }

  const loadDispatchedItems = async () => {
    setLoadingDispatch(true)
    try {
      const endpoint = process.env.NEXT_PUBLIC_ENDPOINT_API_DEV || "http://localhost:4000/api/v1"

      const response = await fetch(`${endpoint}/logistics/guides/${agendaId}`)
      const data = await response.json()

      if (data.status && data.data?.dispatch_guide?.latest) {
        const guide = data.data.dispatch_guide.latest

        const detailsResponse = await fetch(`${endpoint}/warehouse/guide/${guide.id}`)
        const detailsData = await detailsResponse.json()

        if (detailsData.status && detailsData.data[0].GuidesDetails) {
          const dispatched = detailsData.data[0].GuidesDetails.map((detail: any) => ({
            productId: detail.product?.id,
            productName: detail.product?.name || "Producto",
            warehouseId: detail.warehouse?.id,
            warehouseName: detail.warehouse?.name || "Almacén",
            quantityDispatched: detail.quantity,
          }))

          console.log({ dispatched })
          setDispatchedItems(dispatched)

          const returnItems = dispatched.map((item: DispatchedItem) => ({
            productId: item.productId,
            productName: item.productName,
            warehouseId: item.warehouseId,
            warehouseName: item.warehouseName,
            quantity: item.quantityDispatched,
            maxQuantity: item.quantityDispatched,
            cost: 0,
            condition: "good" as const,
            notes: "",
          }))

          setItems(returnItems)
        }
      }
    } catch (error) {
      console.error("Error loading dispatched items:", error)
      customToast.error({
        title: "Error",
        description: "No se pudieron cargar los items despachados",
      })
    } finally {
      setLoadingDispatch(false)
    }
  }

  const updateItem = (index: number, field: keyof ReturnItem, value: any) => {
    const newItems = [...items]

    if (field === "quantity") {
      const qty = Number.parseInt(value) || 0
      newItems[index].quantity = Math.min(Math.max(0, qty), newItems[index].maxQuantity)
    } else if (field === "cost") {
      newItems[index].cost = Number.parseFloat(value) || 0
    } else if (field === "condition") {
      newItems[index].condition = value
      if (value === "damaged" || value === "lost") {
        setShowDamageWarning(true)
      }
    } else if (field === "notes") {
      newItems[index].notes = value
    }

    setItems(newItems)
  }

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const totalReturned = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalDispatched = dispatchedItems.reduce((sum, item) => sum + item.quantityDispatched, 0)
  const totalDamaged = items
    .filter((item) => item.condition === "damaged")
    .reduce((sum, item) => sum + item.quantity, 0)
  const totalLost = items.filter((item) => item.condition === "lost").reduce((sum, item) => sum + item.quantity, 0)

  const hasDifferences = totalReturned !== totalDispatched || totalDamaged > 0 || totalLost > 0

  const canSubmit = items.length > 0 && selectedProviderId && !loading

  const handleSubmit = async () => {
    if (!canSubmit) return

    const invalidItems = items.filter((item) => item.quantity < 0 || item.quantity > item.maxQuantity)
    if (invalidItems.length > 0) {
      customToast.error({
        title: "Cantidades inválidas",
        description: "Verifica que todas las cantidades sean válidas",
      })
      return
    }

    if (hasDifferences) {
      const confirmed = window.confirm(
        `Se detectaron diferencias:\n\n` +
          `- Despachado: ${totalDispatched} unidades\n` +
          `- Retornado: ${totalReturned} unidades\n` +
          `- Dañados: ${totalDamaged} unidades\n` +
          `- Perdidos: ${totalLost} unidades\n\n` +
          `¿Confirmas el retorno con estas diferencias?`,
      )

      if (!confirmed) return
    }

    setLoading(true)

    try {
      const payload = {
        establishmentId,
        userId,
        providerId: selectedProviderId,
        items: items.map((item) => ({
          productId: item.productId,
          warehouseId: item.warehouseId,
          quantity: item.quantity,
          cost: item.cost,
          condition: item.condition,
          notes: item.notes || undefined,
        })),
        notes: notes.trim() || undefined,
      }

      await onConfirm(payload)

      setItems([])
      setNotes("")
      onOpenChange(false)
    } catch (error) {
      console.error("Error creating return guide:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Crear guía de retorno</DialogTitle>
          <DialogDescription>Registra los productos retornados del evento</DialogDescription>
        </DialogHeader>

        {loadingDispatch ? (
          <div className="py-8 text-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Cargando items despachados...</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-2 hidden">
              <Label>Proveedor / Responsable</Label>
              <Select value={selectedProviderId} onValueChange={setSelectedProviderId}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar proveedor" />
                </SelectTrigger>
                <SelectContent>
                  {providers.map((provider) => (
                    <SelectItem key={provider.id} value={provider.id}>
                      {provider.name} ({provider.bussines_name})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {dispatchedItems.length > 0 && (
              <div className="bg-slate-50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {totalDispatched} unidades despachadas
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {dispatchedItems.length} producto{dispatchedItems.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div>
              <Label className="text-sm font-semibold">Items retornados</Label>

              {items.length === 0 ? (
                <Card className="border-dashed mt-2">
                  <CardContent className="py-6 text-center">
                    <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground/40 mb-2" />
                    <p className="text-xs text-muted-foreground">No hay items para retornar</p>
                  </CardContent>
                </Card>
              ) : (
                <Card className="border-slate-200 dark:border-slate-800 mt-2">
                  <Accordion type="multiple" className="w-full">
                    {items.map((item, index) => (
                      <AccordionItem key={index} value={`item-${index}`}>
                        <AccordionTrigger className="px-3 py-2 hover:no-underline">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span className="text-sm font-medium truncate">{item.productName}</span>
                            <Badge variant="secondary" className="text-[10px] whitespace-nowrap shrink-0">
                              <Warehouse className="h-3 w-3 mr-1" />
                              {item.warehouseName}
                            </Badge>
                            <span className="text-xs text-muted-foreground ml-auto shrink-0">
                              {item.quantity} / {item.maxQuantity}
                            </span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-3 pb-3 pt-0">
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-2">
                              {/* Quantity Input */}
                              <div>
                                <Label className="text-xs font-medium mb-1 block">Cantidad</Label>
                                <Input
                                  type="number"
                                  min={0}
                                  max={item.maxQuantity}
                                  value={item.quantity}
                                  onChange={(e) => updateItem(index, "quantity", e.target.value)}
                                  className="h-8 text-sm"
                                />
                                <p className="text-[10px] text-muted-foreground mt-1">Despachado: {item.maxQuantity}</p>
                              </div>

                              {/* Condition Select */}
                              <div>
                                <Label className="text-xs font-medium mb-1 block">Condición</Label>
                                <Select
                                  value={item.condition}
                                  onValueChange={(value) => updateItem(index, "condition", value)}
                                >
                                  <SelectTrigger className="h-8 text-sm w-full">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="good">Buen estado</SelectItem>
                                    <SelectItem value="damaged">Dañado</SelectItem>
                                    <SelectItem value="lost">Perdido</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            {(item.condition === "damaged" || item.condition === "lost") && (
                              <div>
                                <Label className="text-xs font-medium mb-1 block">Observaciones</Label>
                                <Input
                                  value={item.notes}
                                  onChange={(e) => updateItem(index, "notes", e.target.value)}
                                  placeholder="Describe el problema..."
                                  className="h-7 text-xs"
                                />
                              </div>
                            )}

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(index)}
                              className="w-full text-destructive hover:text-destructive h-8 text-xs mt-1"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-2" />
                              Eliminar producto
                            </Button>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </Card>
              )}
            </div>

            {items.length > 0 && (
              <div
                className={`rounded-lg p-2.5 text-sm space-y-1.5 ${
                  hasDifferences
                    ? "bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/30"
                    : "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/30"
                }`}
              >
                <div className="flex justify-between">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Despachado:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{totalDispatched} un.</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Retornado:</span>
                  <span
                    className={`font-semibold ${totalReturned < totalDispatched ? "text-amber-700 dark:text-amber-300" : "text-slate-900 dark:text-slate-100"}`}
                  >
                    {totalReturned} un.
                  </span>
                </div>
                {totalDamaged > 0 && (
                  <div className="flex justify-between text-amber-700 dark:text-amber-300">
                    <span className="font-medium">Dañados:</span>
                    <span className="font-semibold">{totalDamaged} un.</span>
                  </div>
                )}
                {totalLost > 0 && (
                  <div className="flex justify-between text-red-700 dark:text-red-300">
                    <span className="font-medium">Perdidos:</span>
                    <span className="font-semibold">{totalLost} un.</span>
                  </div>
                )}
                {!hasDifferences && (
                  <div className="flex items-center gap-2 text-green-700 dark:text-green-300 text-xs pt-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Retorno completo sin diferencias</span>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Observaciones generales</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notas adicionales..."
                rows={2}
                className="text-sm"
              />
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading} size="sm">
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit || loadingDispatch} size="sm">
            {loading ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-background border-t-transparent mr-2" />
                Confirmando...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Confirmar retorno
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
