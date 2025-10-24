"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { PackageInfoSection } from "@/components/package-info-section"
import { ServiceSelector } from "@/components/service-selector"
import { ProductSelector } from "@/components/product-selector"
import { GiftSelector } from "@/components/gift-selector"
import { PackagePreview } from "@/components/package-preview"
import { Loader2, Save, Eye, AlertTriangle } from "lucide-react"
import { savePackageProforma } from "@/services/packages/packageProvider"
import { Card, CardContent } from "./ui/card"

interface LocalEvent {
  name: string
  price_aprox: number
  capacity: number
  reference: string
  ubication: string
  characteristics: any
}

interface PackageData {
  id: string
  name: string
  local: LocalEvent
  eventType: string
  description: string
  costPerPerson: number
  numberOfPeople: number
  location: any | null
  services: any[]
  products: any[]
  includesGift: boolean
  gift: any[] | []
  maxBudget?: number
}

interface PackageProformaFormProps {
  packageId?: string
  companyId?: string
  packages?: {
    id: string
    name: string
    description: string
    quantity_person: number
    price_person: string
    total_package: string
    event_id: string
    local_id: string
    isGift: number
    status: number
    createdAt: string
    updatedAt: string
    establishment_id: string
    max_budget?: number
  } | null
  establishmentId?: string
  products: any[]
  services: any[]
}

export function PackageProformaForm({
  packageId,
  companyId,
  establishmentId,
  products = [],
  services = [],
  packages,
}: PackageProformaFormProps) {
  const defaultLocal: LocalEvent = {
    name: "Local",
    price_aprox: 0,
    capacity: 0,
    reference: "",
    ubication: "",
    characteristics: {},
  }

  const [packageData, setPackageData] = useState<PackageData>({
    id: packages?.id || packageId || "",
    name: packages?.name || "Paquete estándar",
    local: (packages as any)?.localEvent ?? defaultLocal,
    eventType: packages?.event_id ? "Matrimonio" : "Evento general",
    description: packages?.description || "Sin descripción",
    costPerPerson: Number(packages?.price_person) || 0,
    numberOfPeople: packages?.quantity_person || 0,
    location: packages?.local_id || null,
    services: [],
    products: [],
    includesGift: packages?.isGift === 1,
    gift: [],
    maxBudget: packages?.max_budget || 10000, // Add max budget (default 10000)
  })

  const [isSaving, setIsSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  const totalPackage = packageData.costPerPerson * packageData.numberOfPeople

  const calculateSpent = () => {
    const servicesCost = packageData.services.reduce((sum, s) => {
      const price = typeof s.price === "number" ? s.price : Number.parseFloat(s.price) || 0
      const quantity = s.quantity || 1
      return sum + price * quantity
    }, 0)

    const productsCost = packageData.products.reduce((sum, p) => {
      const price = typeof p.price === "number" ? p.price : Number.parseFloat(p.price) || 0
      const quantity = p.quantity || 1
      return sum + price * quantity
    }, 0)

    return servicesCost + productsCost
  }

  const totalSpent = calculateSpent()
  const remainingBudget = (packageData.maxBudget || 0) - totalSpent
  const budgetExceeded = remainingBudget < 0

  const handleSave = async () => {
    // setIsSaving(true)
    await savePackageProforma(packageData)
    // setIsSaving(false)
    // setShowPreview(true)
  }

  const isFormValid =
    packageData.services.length > 0 &&
    packageData.products.length > 0 &&
    (!packageData.includesGift || packageData.gift) &&
    !budgetExceeded // Prevent saving if budget exceeded

  if (showPreview) {
    return (
      <PackagePreview
        packageData={packageData}
        onClose={() => setShowPreview(false)}
        onEdit={() => setShowPreview(false)}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Proforma del paquete</h1>
          <p className="mt-1 text-sm text-muted-foreground">#{packageData.id}</p>
        </div>
        <Badge variant="secondary" className="h-7 px-3 text-xs">
          {packageData.eventType}
        </Badge>
      </div>

      {/* Package Information */}
      <PackageInfoSection
        name={packageData.name}
        eventType={packageData.eventType}
        description={packageData.description}
        costPerPerson={packageData.costPerPerson}
        numberOfPeople={packageData.numberOfPeople}
        totalPackage={totalPackage}
      />

      <Card>
        <CardContent className="pt-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Local</p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {packageData.local?.name ?? "Sin local asignado"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Precio</p>
                <p className="mt-1 text-sm text-foreground">S/ {packageData.local?.price_aprox}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Capacidad</p>
                <p className="mt-1 text-sm font-medium text-foreground">{packageData.local?.capacity}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Referencia</p>
                <p className="mt-1 text-sm font-medium text-foreground">{packageData.local?.reference}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Ubicación</p>
                <p className="mt-1 text-sm font-medium text-foreground">{packageData.local?.ubication}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Separator />

      <Card className={budgetExceeded ? "border-destructive bg-destructive/5" : ""}>
        <CardContent className="pt-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Presupuesto máximo</p>
              <p className="mt-1 text-lg font-semibold text-foreground">S/ {packageData.maxBudget?.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Gastado</p>
              <p className={`mt-1 text-lg font-semibold ${budgetExceeded ? "text-destructive" : "text-foreground"}`}>
                S/ {totalSpent.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Disponible</p>
              <p className={`mt-1 text-lg font-semibold ${budgetExceeded ? "text-destructive" : "text-green-600"}`}>
                S/ {remainingBudget.toFixed(2)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {budgetExceeded && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Has excedido el presupuesto máximo de S/ {packageData.maxBudget?.toFixed(2)}. Elimina algunos items para
            continuar.
          </AlertDescription>
        </Alert>
      )}

      <Separator />

      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Configurar paquete</h2>
          <p className="mt-1 text-sm text-muted-foreground">Selecciona los elementos que incluirá este paquete</p>
        </div>

        <div className="grid gap-6">
          {/* Services */}
          <ServiceSelector
            selected={packageData.services}
            onSelect={(services) => setPackageData({ ...packageData, services })}
            availableServices={services}
            maxBudget={packageData.maxBudget}
            currentSpent={totalSpent}
          />

          {/* Products */}
          <ProductSelector
            selected={packageData.products}
            onSelect={(products) => setPackageData({ ...packageData, products })}
            availableProducts={products}
            maxBudget={packageData.maxBudget}
            currentSpent={totalSpent}
          />

          {packageData.includesGift && (
            <GiftSelector
              includesGift={packageData.includesGift}
              selectedGift={packageData.gift}
              onToggleGift={(includesGift) => setPackageData({ ...packageData, includesGift, gift: [] })}
              onSelectGift={(gift) => setPackageData({ ...packageData, gift })}
              products={products}
              services={services}
            />
          )}
        </div>
      </div>

      <Separator />

      <div className="flex items-center justify-between gap-4">
        <div className="text-sm text-muted-foreground">
          {!isFormValid && <span>Completa todos los campos requeridos para guardar la proforma</span>}
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setShowPreview(true)} disabled={!isFormValid || isSaving}>
            <Eye className="mr-2 h-4 w-4" />
            Vista previa
          </Button>
          <Button onClick={handleSave} disabled={!isFormValid || isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generando paquete...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Guardar proforma
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
