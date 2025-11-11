"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useProformaPackage } from "@/hooks/use-package"
import {
  Users,
  DollarSign,
  Sparkles,
  Trash2,
  Plus,
  ShoppingBag,
  Wrench,
  Highlighter,
  Search,
  Tag,
  ImageIcon,
} from "lucide-react"
import Image from "next/image"
import { useActiveServices } from "@/hooks/use-services"
import { useProducts } from "@/hooks/use-products"
import { mergeById, upsertById } from "@/lib/groupById"

interface PackageSelectionStepProps {
  establishmentId: string
  eventType: string
  selectedPackageId?: string
  budgetPerPerson: number
  numberOfGuests: number
  eventDate?: string
  eventDateType?: "fija" | "tentativa"
  eventTimeOfDay?: "dia" | "noche"
  onUpdate: (data: {
    eventType: string
    selectedPackageId?: string
    packageData?: any
    eventDate?: string
    eventDateType?: "fija" | "tentativa"
    eventTimeOfDay?: "dia" | "noche"
  }) => void
  onNext: () => void
  onBack: () => void
}

interface EditableService {
  id: string
  name: string
  image?: string
  price: number
  quantity: number
  notes?: string
  tags?: string
  isHighlighted?: boolean
}

interface EditableProduct {
  id: string
  name: string
  image?: string
  price: number
  quantity: number
  notes?: string
  tags?: string
  isHighlighted?: boolean
}

interface EditableGift {
  id: string
  name: string
  price: number
  quantity: number
  isService: boolean
  notes?: string
  tags?: string
  isHighlighted?: boolean
}

const MOCK_SERVICES = [
  { id: "srv-1", name: "Sonido + DJ", price: 900, image: "/placeholder.svg?height=80&width=80" },
  { id: "srv-2", name: "Maestro de ceremonia", price: 200, image: "/placeholder.svg?height=80&width=80" },
  { id: "srv-3", name: "Fotografía profesional", price: 800, image: "/placeholder.svg?height=80&width=80" },
  { id: "srv-4", name: "Video 4K", price: 1200, image: "/placeholder.svg?height=80&width=80" },
  { id: "srv-5", name: "Meseros adicionales", price: 150, image: "/placeholder.svg?height=80&width=80" },
  { id: "srv-6", name: "Seguridad", price: 100, image: "/placeholder.svg?height=80&width=80" },
]

const MOCK_PRODUCTS = [
  { id: "prd-1", name: "Rosas blancas", price: 100, image: "/placeholder.svg?height=80&width=80" },
  { id: "prd-2", name: "Centros de mesa", price: 50, image: "/placeholder.svg?height=80&width=80" },
  { id: "prd-3", name: "Sillas Tiffany doradas", price: 15, image: "/placeholder.svg?height=80&width=80" },
  { id: "prd-4", name: "Manteles blancos", price: 20, image: "/placeholder.svg?height=80&width=80" },
  { id: "prd-5", name: "Servilletas de tela", price: 5, image: "/placeholder.svg?height=80&width=80" },
  { id: "prd-6", name: "Platos de cerámica", price: 8, image: "/placeholder.svg?height=80&width=80" },
]

export function OrganizationPackageStep({
  establishmentId,
  eventType,
  selectedPackageId,
  budgetPerPerson,
  numberOfGuests,
  eventDate,
  eventDateType,
  eventTimeOfDay,
  onUpdate,
  onNext,
  onBack,
}: PackageSelectionStepProps) {
  const { proformaPackage, loading } = useProformaPackage(selectedPackageId!, 0)
  const [services, setServices] = useState<EditableService[]>([])
  const [products, setProducts] = useState<EditableProduct[]>([])
  const [gifts, setGifts] = useState<EditableGift[]>([])

  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false)
  const [isAddProductOpen, setIsAddProductOpen] = useState(false)
  const [serviceSearch, setServiceSearch] = useState("")
  const [productSearch, setProductSearch] = useState("")


  useEffect(() => {
    if (proformaPackage) {
      const initialServices =
        proformaPackage.packageForService?.map((item: any) => ({
          id: item.service.id,
          name: item.service.name,
          image: item.service.image,
          price: item.service.price,
          quantity: 1,
          notes: "",
          tags: "",
          isHighlighted: false,
        })) || []
      setServices(mergeById(initialServices))

      const initialProducts =
        proformaPackage.packageForProduct?.map((item: any) => ({
          id: item.product.id,
          name: item.product.name,
          image: item.product.image,
          price: item.product.price,
          quantity: 1,
          notes: "",
          tags: "",
          isHighlighted: false,
        })) || []
      setProducts(mergeById(initialProducts))

      const initialGifts = (proformaPackage.packageServiceGift ?? []).map((item: any) => {
        const isService = !!item.service
        const base = isService ? item.service : item.product
        return {
          id: `${isService ? "srv" : "prd"}-${base?.id}`, 
          name: base?.name ?? "",
          price: base?.price ?? 0,
          quantity: 1,
          isService,
          notes: "",
          tags: "",
          isHighlighted: false,
        } as EditableGift
      })
      setGifts(mergeById(initialGifts))
    }
  }, [proformaPackage])
  

  const servicesTotal = services.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const productsTotal = products.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const giftsTotal = gifts.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const baseTotal =  budgetPerPerson * numberOfGuests
  const grandTotal = servicesTotal + productsTotal
  // const grandTotal = servicesTotal + productsTotal 

  const { services: servicesActives } = useActiveServices(establishmentId);
  const { products: productsSer } = useProducts('leon', establishmentId, 0);

  

  const productsActives = productsSer.filter((product: any) => product.status === 1 && product.category.name !== 'Comida');

  const updateService = (id: string, field: keyof EditableService, value: any) => {
    setServices((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
  }

  const updateProduct = (id: string, field: keyof EditableProduct, value: any) => {
    setProducts((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
  }

  const updateGift = (id: string, field: keyof EditableGift, value: any) => {
    setGifts((prev) => prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)))
  }

  const removeService = (id: string) => {
    setServices((prev) => prev.filter((item) => item.id !== id))
  }

  const removeProduct = (id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id))
  }

  const removeGift = (id: string) => {
    setGifts((prev) => prev.filter((item) => item.id !== id))
  }

  const addServiceFromDB = (service: (typeof MOCK_SERVICES)[0]) => {
    const newItem: EditableService = {
      // id: `service-${Date.now()}`,
      id: service.id,
      name: service.name,
      image: service.image,
      price: service.price,
      quantity: 1,
      notes: "",
      tags: "",
      isHighlighted: false,
    }
    setServices(prev => upsertById(prev, newItem))
    setIsAddServiceOpen(false)
    setServiceSearch("")
  }

  const addProductFromDB = (product: (typeof MOCK_PRODUCTS)[0]) => {
    const newItem: EditableProduct = {
      // id: `product-${Date.now()}`,
      id: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      quantity: 1,
      notes: "",
      tags: "",
      isHighlighted: false,
    }
    setProducts(prev => upsertById(prev, newItem))
    setIsAddProductOpen(false)
    setProductSearch("")
  }

  const filteredServices = servicesActives.filter((service) =>
    service.name.toLowerCase().includes(serviceSearch.toLowerCase()),
  )

  const filteredProducts = productsActives.filter((product: any) =>
    product.name.toLowerCase().includes(productSearch.toLowerCase()),
  )

  const canProceed = true

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (!proformaPackage) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Proforma</h2>
          <p className="text-muted-foreground mt-1">No se encontró información del paquete seleccionado.</p>
        </div>
        <Button variant="outline" onClick={onBack}>
          Atrás
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="space-y-3">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <h2 className="text-3xl font-bold tracking-tight text-balance">Proforma del Paquete</h2>
            <p className="text-muted-foreground mt-1.5 text-pretty">
              Personaliza tu cotización editando precios, agregando servicios o productos, y resaltando elementos
              importantes
            </p>
          </div>
        </div>
      </div>

      <Card className="border-2 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1 flex-1">
              <CardTitle className="text-xl leading-tight">{proformaPackage.name}</CardTitle>
              <CardDescription className="text-sm">{proformaPackage.description}</CardDescription>
            </div>
            {proformaPackage.isGift === 1 && (
              <Badge variant="secondary" className="gap-1.5 shrink-0">
                Incluye Regalo
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground font-medium">Personas</p>
              <p className="text-base font-bold flex items-center gap-1.5">
                {/* {proformaPackage.quantity_person} */}
                { numberOfGuests }
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground font-medium">Precio/Persona</p>
              <p className="text-base font-bold flex items-center gap-1.5">
                {Number.parseFloat(proformaPackage.price_person).toFixed(2)}
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground font-medium">Total Base</p>
              <p className="text-base font-bold text-muted-foreground flex items-center gap-1.5">
                {/* {Number.parseFloat(proformaPackage.total_package).toFixed(2)} */}
                { (Number.parseFloat(proformaPackage.price_person) * numberOfGuests).toFixed(2) }
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground font-medium">Total Personalizado</p>
              <p className="text-base font-bold text-primary flex items-center gap-1.5">
                {grandTotal.toFixed(2)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader className="border-b bg-muted/20">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Local del evento</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">

        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader className="border-b bg-muted/20 pb-3 pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <CardTitle className="text-base font-semibold">Servicios</CardTitle>
              <Badge variant="outline" className="text-xs">
                {services.length}
              </Badge>
            </div>
            <Dialog open={isAddServiceOpen} onOpenChange={setIsAddServiceOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="gap-1.5 h-8 bg-transparent">
                  <Plus className="h-3.5 w-3.5" />
                  Agregar
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh]">
                <DialogHeader>
                  <DialogTitle>Seleccionar Servicio</DialogTitle>
                  <DialogDescription>Busca y selecciona un servicio de tu catálogo</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar servicios..."
                      value={serviceSearch}
                      onChange={(e) => setServiceSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2">
                    {filteredServices.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8 text-sm">No se encontraron servicios</p>
                    ) : (
                      filteredServices.map((service) => (
                        <button
                          key={service.id}
                          onClick={() => addServiceFromDB(service)}
                          className="w-full flex items-center gap-3 p-3 border rounded-lg hover:border-primary hover:bg-accent/50 transition-all text-left group"
                        >
                          {service.image ? (
                            <Image
                              src={`${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV}${service.image}`}
                              alt={service.name}
                              width={56}
                              height={56}
                              className="object-cover rounded border bg-muted"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded border bg-muted flex items-center justify-center">
                              <ImageIcon className="h-6 w-6 text-muted-foreground" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm truncate">{service.name}</p>
                            <p className="text-xs text-muted-foreground">Precio base: S/ {service.price.toFixed(2)}</p>
                          </div>
                          <Plus className="h-4 w-4 text-primary shrink-0 group-hover:scale-110 transition-transform" />
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {services.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground px-4">
              <Wrench className="h-12 w-12 mx-auto mb-3 opacity-10" />
              <p className="text-sm font-medium">No hay servicios agregados</p>
              <p className="text-xs mt-1">Haz clic en "Agregar" para comenzar</p>
            </div>
          ) : (
            <div className="divide-y">
              {services.map((service, index) => (
                <div
                  key={service.id}
                  className={`group transition-colors ${
                    service.isHighlighted ? "bg-yellow-50 hover:bg-yellow-100/80" : "hover:bg-muted/30"
                  }`}
                >
                  <Accordion type="multiple">
                    <AccordionItem value={service.id} className="border-0">
                      <AccordionTrigger className="px-4 py-3 hover:no-underline [&[data-state=open]]:bg-muted/40">
                        <div className="flex items-center justify-between w-full pr-3 gap-4">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            {service.image && (
                              <Image
                                src={`${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV}${service.image}`}
                                alt={service.name}
                                width={36}
                                height={36}
                                className="rounded border object-cover shrink-0 bg-background"
                              />
                            )}
                            <div className="text-left min-w-0 flex-1">
                              <p className="font-semibold text-sm leading-tight truncate">{service.name}</p>
                              {service.tags && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5 truncate">
                                  <Tag className="h-2.5 w-2.5 shrink-0" />
                                  <span className="truncate">{service.tags}</span>
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs text-muted-foreground font-medium">x{service.quantity}</span>
                            <span className="font-bold text-primary text-sm min-w-[90px] text-right tabular-nums">
                              S/ {(service.price * service.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4 pt-1">
                        <div className="space-y-3 bg-background/50 rounded-lg p-4 border">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <Label className="text-xs font-medium">Precio Unitario (S/)</Label>
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={service.price}
                                onChange={(e) =>
                                  updateService(service.id, "price", Number.parseFloat(e.target.value) || 0)
                                }
                                className="h-9 font-semibold"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs font-medium">Cantidad</Label>
                              {/* <Input
                                type="number"
                                value={service.quantity}
                                className="h-9 bg-muted/50 text-center font-semibold cursor-not-allowed"
                              /> */}
                              <Input
                                type="number"
                                min="1" 
                                value={service.quantity}
                                onChange={(e) =>
                                  updateService(service.id, "quantity", Number.parseInt(e.target.value) || 1) 
                                }
                                className="h-9 text-center font-semibold" 
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs font-medium">Etiquetas / Especificaciones</Label>
                            <Input
                              placeholder="Ej: Premium, 8 horas, incluye luces..."
                              value={service.tags}
                              onChange={(e) => updateService(service.id, "tags", e.target.value)}
                              className="h-9"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs font-medium">Notas Adicionales</Label>
                            <Textarea
                              placeholder="Detalles importantes, horarios, requisitos..."
                              value={service.notes}
                              onChange={(e) => updateService(service.id, "notes", e.target.value)}
                              className="min-h-[70px] resize-none text-sm"
                            />
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant={service.isHighlighted ? "default" : "outline"}
                                onClick={() => updateService(service.id, "isHighlighted", !service.isHighlighted)}
                                className="gap-1.5 h-8"
                              >
                                <Highlighter className="h-3.5 w-3.5" />
                                {service.isHighlighted ? "Resaltado" : "Resaltar"}
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => removeService(service.id)}
                                className="gap-1.5 h-8"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Eliminar
                              </Button>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground font-medium">Subtotal</p>
                              <p className="text-lg font-bold text-primary tabular-nums">
                                S/ {(service.price * service.quantity).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              ))}
              <div className="px-4 py-3 bg-muted/20 flex justify-end">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground font-medium">Total Servicios</p>
                  <p className="text-xl font-bold text-primary tabular-nums">S/ {servicesTotal.toFixed(2)}</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader className="border-b bg-muted/20 pb-3 pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <CardTitle className="text-base font-semibold">Productos</CardTitle>
              <Badge variant="outline" className="text-xs">
                {products.length}
              </Badge>
            </div>
            <Dialog open={isAddProductOpen} onOpenChange={setIsAddProductOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="gap-1.5 h-8 bg-transparent">
                  <Plus className="h-3.5 w-3.5" />
                  Agregar
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh]">
                <DialogHeader>
                  <DialogTitle>Seleccionar Producto</DialogTitle>
                  <DialogDescription>Busca y selecciona un producto de tu catálogo</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar productos..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <div className="max-h-[400px] overflow-y-auto space-y-2 pr-2">
                    {filteredProducts.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8 text-sm">No se encontraron productos</p>
                    ) : (
                      filteredProducts.map((product: any) => (
                        <button
                          key={product.id}
                          onClick={() => addProductFromDB(product)}
                          className="w-full flex items-center gap-3 p-3 border rounded-lg hover:border-primary hover:bg-accent/50 transition-all text-left group"
                        >
                          {product.image ? (
                            <Image
                              src={`${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV}${product.image}`}
                              alt={product.name}
                              width={56}
                              height={56}
                              className="object-cover rounded border bg-muted"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded border bg-muted flex items-center justify-center">
                              <ImageIcon className="h-6 w-6 text-muted-foreground" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm truncate">{product.name}</p>
                            <p className="text-xs text-muted-foreground">Precio base: S/ {product.price.toFixed(2)}</p>
                          </div>
                          <Plus className="h-4 w-4 text-primary shrink-0 group-hover:scale-110 transition-transform" />
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {products.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground px-4">
              <ShoppingBag className="h-12 w-12 mx-auto mb-3 opacity-10" />
              <p className="text-sm font-medium">No hay productos agregados</p>
              <p className="text-xs mt-1">Haz clic en "Agregar" para comenzar</p>
            </div>
          ) : (
            <div className="divide-y">
              {products.map((product) => (
                <div
                  key={product.id}
                  className={`group transition-colors ${
                    product.isHighlighted ? "bg-yellow-50 hover:bg-yellow-100/80" : "hover:bg-muted/30"
                  }`}
                >
                  <Accordion type="multiple">
                    <AccordionItem value={product.id} className="border-0">
                      <AccordionTrigger className="px-4 py-3 hover:no-underline [&[data-state=open]]:bg-muted/40">
                        <div className="flex items-center justify-between w-full pr-3 gap-4">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            {product.image && (
                              <Image
                                src={`${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV}${product.image}`}
                                alt={product.name}
                                width={36}
                                height={36}
                                className="rounded border object-cover shrink-0 bg-background"
                              />
                            )}
                            <div className="text-left min-w-0 flex-1">
                              <p className="font-semibold text-sm leading-tight truncate">{product.name}</p>
                              {product.tags && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5 truncate">
                                  <Tag className="h-2.5 w-2.5 shrink-0" />
                                  <span className="truncate">{product.tags}</span>
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs text-muted-foreground font-medium">x{product.quantity}</span>
                            <span className="font-bold text-primary text-sm min-w-[90px] text-right tabular-nums">
                              S/ {(product.price * product.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-4 pb-4 pt-1">
                        <div className="space-y-3 bg-background/50 rounded-lg p-4 border">
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <Label className="text-xs font-medium">Precio Unitario (S/)</Label>
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={product.price}
                                onChange={(e) =>
                                  updateProduct(product.id, "price", Number.parseFloat(e.target.value) || 0)
                                }
                                className="h-9 font-semibold"
                              />
                            </div>
                            <div className="space-y-1">
                              <Label className="text-xs font-medium">Cantidad</Label>
                              {/* <Input
                                type="number"
                                value={product.quantity}
                                className="h-9 bg-muted/50 text-center font-semibold cursor-not-allowed"
                              /> */}
                              <Input
                                type="number"
                                min="1"
                                value={product.quantity}
                                onChange={(e) =>
                                  updateProduct(product.id, "quantity", Number.parseInt(e.target.value) || 1)
                                }
                                className="h-9 text-center font-semibold"
                              />
                            </div>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs font-medium">Etiquetas / Especificaciones</Label>
                            <Input
                              placeholder="Ej: Color blanco, tamaño grande, importado..."
                              value={product.tags}
                              onChange={(e) => updateProduct(product.id, "tags", e.target.value)}
                              className="h-9"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs font-medium">Notas Adicionales</Label>
                            <Textarea
                              placeholder="Detalles importantes, ubicación, cuidados especiales..."
                              value={product.notes}
                              onChange={(e) => updateProduct(product.id, "notes", e.target.value)}
                              className="min-h-[70px] resize-none text-sm"
                            />
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant={product.isHighlighted ? "default" : "outline"}
                                onClick={() => updateProduct(product.id, "isHighlighted", !product.isHighlighted)}
                                className="gap-1.5 h-8"
                              >
                                <Highlighter className="h-3.5 w-3.5" />
                                {product.isHighlighted ? "Resaltado" : "Resaltar"}
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => removeProduct(product.id)}
                                className="gap-1.5 h-8"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Eliminar
                              </Button>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground font-medium">Subtotal</p>
                              <p className="text-lg font-bold text-primary tabular-nums">
                                S/ {(product.price * product.quantity).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              ))}
              <div className="px-4 py-3 bg-muted/20 flex justify-end">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground font-medium">Total Productos</p>
                  <p className="text-xl font-bold text-primary tabular-nums">S/ {productsTotal.toFixed(2)}</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Gifts Section */}
      {gifts.length > 0 && (
        <Card className="shadow-sm">
          <CardHeader className="border-b pb-3 pt-4">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base font-semibold">Regalos Incluidos</CardTitle>
              <Badge variant="secondary" className="text-xs">
                {gifts.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Accordion type="multiple" className="space-y-2">
              {gifts.map((gift) => (
                <AccordionItem
                  key={gift.id}
                  value={gift.id}
                  className={`border-0 rounded-lg overflow-hidden ${gift.isHighlighted ? "bg-yellow-50" : ""}`}
                >
                  <AccordionTrigger className="px-4 py-3 hover:no-underline [&[data-state=open]]:bg-muted/40">
                    <div className="flex items-center justify-between w-full pr-3 gap-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="text-left min-w-0 flex-1">
                          <p className="font-semibold text-sm leading-tight truncate">{gift.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Badge variant="outline" className="text-xs h-5">
                              {gift.isService ? "Servicio" : "Producto"}
                            </Badge>
                            {gift.tags && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                                <Tag className="h-2.5 w-2.5 shrink-0" />
                                <span className="truncate">{gift.tags}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs text-muted-foreground font-medium">x{gift.quantity}</span>
                        <span className="font-bold text-primary text-sm min-w-[90px] text-right tabular-nums">
                          S/ {(gift.price * gift.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4 pt-1">
                    <div className="space-y-3 bg-background/50 rounded-lg p-4 border">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs font-medium">Precio Unitario (S/)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={gift.price}
                            onChange={(e) => updateGift(gift.id, "price", Number.parseFloat(e.target.value) || 0)}
                            className="h-9 font-semibold"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs font-medium">Cantidad</Label>
                          <Input
                            type="number"
                            value={gift.quantity}
                            onChange={(e) =>
                              updateProduct(gift.id, "quantity", Number.parseInt(e.target.value) || 1)
                            }
                            className="h-9 bg-muted/50 text-center font-semibold cursor-not-allowed"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs font-medium">Etiquetas / Especificaciones</Label>
                        <Input
                          placeholder="Ej: Especial, personalizado..."
                          value={gift.tags}
                          onChange={(e) => updateGift(gift.id, "tags", e.target.value)}
                          className="h-9"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs font-medium">Notas Adicionales</Label>
                        <Textarea
                          placeholder="Detalles del regalo incluido..."
                          value={gift.notes}
                          onChange={(e) => updateGift(gift.id, "notes", e.target.value)}
                          className="min-h-[70px] resize-none text-sm"
                        />
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant={gift.isHighlighted ? "default" : "outline"}
                            onClick={() => updateGift(gift.id, "isHighlighted", !gift.isHighlighted)}
                            className="gap-1.5 h-8"
                          >
                            <Highlighter className="h-3.5 w-3.5" />
                            {gift.isHighlighted ? "Resaltado" : "Resaltar"}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => removeGift(gift.id)}
                            className="gap-1.5 h-8"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Eliminar
                          </Button>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground font-medium">Subtotal</p>
                          <p className="text-lg font-bold text-primary tabular-nums">
                            S/ {(gift.price * gift.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-md">
        <CardContent className="py-5">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-base font-semibold">Total General de la Cotización</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="font-medium">{services.length} servicio(s)</span>
                <span>•</span>
                <span className="font-medium">{products.length} producto(s)</span>
                {gifts.length > 0 && (
                  <>
                    <span>•</span>
                    <span className="font-medium">{gifts.length} regalo(s)</span>
                  </>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground font-medium">Total</p>
              <p className="text-xl font-bold text-primary tabular-nums">S/ {grandTotal.toFixed(2)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between pt-4">
        <Button variant="outline" size="lg" onClick={onBack}>
          Atrás
        </Button>
        <Button
          size="lg"
          onClick={() => {
            onUpdate({
              eventType,
              selectedPackageId,
              packageData: {
                ...proformaPackage,
                editedServices: services,
                editedProducts: products,
                editedGifts: gifts,
                baseTotal: baseTotal,
                calculatedTotal: grandTotal,
              },
              eventDate,
              eventDateType,
              eventTimeOfDay,
            })
            onNext()
          }}
          disabled={!canProceed}
        >
          Continuar con la cotización
        </Button>
      </div>
    </div>
  )
}
