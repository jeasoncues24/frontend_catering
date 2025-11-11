"use client"

import { useState, useMemo, useEffect, JSX } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { QuoteFormData } from "@/types/quote"
import {
  User,
  Mail,
  Phone,
  DollarSign,
  Users,
  Package,
  Utensils,
  Check,
  AlertCircle,
  Gift,
  HandPlatter,
  HardHat,
  Mic,
  Music,
  Calendar,
} from "lucide-react"

const formatCurrency = (value: number | string | undefined): string => {
  const numValue = typeof value === 'string' ? parseFloat(value) : (value || 0)
  return `S/ ${numValue.toLocaleString("es-PE", { minimumFractionDigits: 2 })}`
}

interface SummaryStepProps {
  formData: QuoteFormData
  onUpdate: (data: Partial<QuoteFormData>) => void
  onSubmit: () => void
  onBack: () => void
  isSubmitting: boolean
}

interface PackageItem {
  id: string
  name: string
  price: number
  quantity: number
  isGift: boolean
  icon: JSX.Element
  itemType: "product" | "service" | "gift"
}

export function SummaryStep({ formData, onUpdate, onSubmit, onBack, isSubmitting }: SummaryStepProps) {
  const [clientName, setClientName] = useState(formData.clientName || "")
  const [clientEmail, setClientEmail] = useState(formData.clientEmail || "")
  const [clientPhone, setClientPhone] = useState(formData.clientPhone || "")
  const [notes, setNotes] = useState(formData.notes || "")

  useEffect(() => {
    onUpdate({ clientName, clientEmail, clientPhone, notes })
  }, [clientName, clientEmail, clientPhone, notes])

  const menuItems = useMemo(() => {
    if (!formData.menu) return []
    return Object.values(formData.menu).flat() as { id: string; name: string; category: string }[]
  }, [formData.menu])

  const menuItemsCount = menuItems.length
  const totalEstimateSimple = formData.budgetPerPerson * formData.numberOfGuests
  // Si hay paquete personalizado, manda ese.
  // Si no, usa el estimado simple (presupuesto x invitados).
  const finalCalculatedTotal = formData.packageData?.calculatedTotal ?? totalEstimateSimple

  const packageItems: PackageItem[] = useMemo(() => {
    const products = (formData.packageData?.editedProducts || []).map((p: any) => ({
        ...p,
        isGift: false,
        itemType: "product" as const,
        icon: <HardHat className="h-4 w-4 text-muted-foreground" />,
    }))
    const services = (formData.packageData?.editedServices || []).map((s: any) => {
        let icon = <HandPlatter className="h-4 w-4 text-muted-foreground" />;
        if (s.name.includes("DJ")) icon = <Music className="h-4 w-4 text-muted-foreground" />;
        if (s.name.includes("Maestro")) icon = <Mic className="h-4 w-4 text-muted-foreground" />;
        return {
            ...s,
            isGift: false,
            itemType: "service" as const,
            icon: icon,
        }
    })
    const gifts = (formData.packageData?.editedGifts || []).map((g: any) => ({
        ...g,
        price: 0,
        isGift: true,
        itemType: "gift" as const,
        icon: <Gift className="h-4 w-4 text-green-500" />,
    }))

    return [...products, ...services, ...gifts];
  }, [formData.packageData])

  const handleSubmit = () => {
    console.log("Final formData before submit:", formData)
    onSubmit()
  }

  const canSubmit = clientName.trim().length > 0

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Resumen y confirmación</h2>
        <p className="text-muted-foreground mt-1">
          Revisa todos los detalles de la cotización y finaliza agregando la información del cliente.
        </p>
      </div>

      {/* Summary Card */}
      <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="pt-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                Evento
              </p>
              <p className="text-lg font-semibold capitalize">{formData.eventType}</p>
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium">{formData.numberOfGuests} invitados</p>
              </div>
              {/* Mostrar info de fecha */}
              {formData.eventDate && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(formData.eventDate).toLocaleDateString('es-PE')}</span>
                  <Badge variant="outline" className="text-xs">
                    {formData.eventDateType === "fija" ? "Confirmada" : "Tentativa"}
                  </Badge>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                Paquete
              </p>
              <p className="text-lg font-semibold">{formData.packageData?.name || "No seleccionado"}</p>
              {formData.packageData && (
                <p className="text-sm text-muted-foreground">
                  Cubre a {formData.numberOfGuests} personas.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wide flex items-center gap-2">
                Total Estimado
              </p>
              <p className="text-2xl font-bold">
                {formatCurrency(finalCalculatedTotal)}
              </p>
              <p className="text-sm text-muted-foreground">
                (Presupuesto por persona: {formatCurrency(formData.budgetPerPerson)})
              </p>
              {formData.packageData?.baseTotal && (
                <p className="text-xs text-muted-foreground">
                  Total base del paquete: {formatCurrency(formData.packageData.baseTotal)}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      {menuItemsCount > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              Menú personalizado ({menuItemsCount} items)
            </CardTitle>
            <CardDescription>
              Detalle de las opciones de comida seleccionadas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {Array.from(new Set(menuItems.map(item => item.category))).map(category => (
                <div key={category}>
                  <p className="font-semibold text-sm mb-2 text-primary">{category}</p>
                  <ul className="space-y-1">
                    {menuItems.filter(item => item.category === category).map((item, idx) => (
                      <li key={`${category}-${item.id}-${idx}`} className="text-sm flex items-center gap-2 text-muted-foreground">
                        <Check className="h-3 w-3 text-green-500 flex-shrink-0" />
                        {item.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {packageItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              Detalles del paquete y extras
            </CardTitle>
            <CardDescription>
              Servicios y productos incluidos o personalizados.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {packageItems.map(item => (
                <div key={`${item.itemType}-${item.id}`} className="flex justify-between items-center p-2 rounded-md hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <p className="text-sm font-medium">{item.name}</p>
                  </div>
                  <Badge variant={item.isGift ? "secondary" : "default"}>
                    {item.isGift ? "Regalo" : formatCurrency(item.price)}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Información del cliente
          </CardTitle>
          <CardDescription>
            Datos de contacto para esta cotización
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="clientName">
                Nombre del Cliente <span className="text-red-500">*</span>
              </Label>
              <Input
                id="clientName"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ej: Juan Pérez"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="clientPhone">
                Teléfono
              </Label>
              <Input
                id="clientPhone"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="Ej: +51 999 999 999"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="clientEmail">
               Correo Electrónico
            </Label>
            <Input
              id="clientEmail"
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="cliente@ejemplo.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notas Adicionales</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Agrega cualquier detalle adicional o requerimiento especial"
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
        <CardContent>
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                ¿Qué pasa después de crear la cotización?
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                La cotización se guardará como borrador. Podrás revisarla, editarla, enviarla al cliente por WhatsApp o email, y cuando sea aceptada, convertirla en una venta.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={onBack} disabled={isSubmitting}>
          Atrás
        </Button>
        <Button onClick={handleSubmit} disabled={!canSubmit || isSubmitting} size="lg">
          {isSubmitting ? "Creando..." : "Crear cotización"}
        </Button>
      </div>
    </div>
  )
}
