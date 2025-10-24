"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { useQuote } from "@/hooks/use-quotes"
import { QUOTE_STATUS_LABELS } from "@/types/quote"
import { convertQuoteToSale, updateQuoteStatus } from "@/services/quotes/quoteService"
import { toast } from "sonner"
import {
  ArrowLeft,
  Download,
  Send,
  MoreVertical,
  User,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  Users,
  Package,
  Utensils,
  Check,
  TrendingUp,
  Edit,
  Trash2,
  Pencil,
  Calendar1,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import { customToast } from "@/components/ui/custom-toast"

export default function QuoteDetailPage() {
  const params = useParams()
  const router = useRouter()
  const establishmentId = params.id as string
  const quoteId = params.quoteId as string

  const [showConvertDialog, setShowConvertDialog] = useState(false)
  const [showStatusDialog, setShowStatusDialog] = useState(false)
  const [newStatus, setNewStatus] = useState("")
  const [isConverting, setIsConverting] = useState(false)
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false)

  const { quote, isLoading, error, refresh } = useQuote(quoteId)

  console.log("QUOTE DETAIL RENDER", { quote })

  const handleGoBack = () => {
    router.push(`/admin/${establishmentId}/proforma-quotes`)
  }

  const handleDownloadPDF = async () => {
    try {
      const jsPDF = (await import("jspdf")).default
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })

      const pageWidth = 210
      const pageHeight = 297
      const margin = 20
      const contentWidth = pageWidth - 2 * margin
      let y = margin

      const q: any = quote?.[0] || {}

      const toStr = (v: any) => String(v ?? "")
      const toNum = (v: any, def = 0) => (Number.isFinite(Number(v)) ? Number(v) : def)

      const addText = (
        text: any,
        size: number,
        isBold = false,
        align: "left" | "center" | "right" = "left"
      ) => {
        pdf.setFontSize(size)
        pdf.setFont("helvetica", isBold ? "bold" : "normal")
        const s = toStr(text)
        if (align === "center") pdf.text(s, pageWidth / 2, y, { align: "center" })
        else if (align === "right") pdf.text(s, pageWidth - margin, y, { align: "right" })
        else pdf.text(s, margin, y)
      }

      const addLine = () => {
        pdf.setDrawColor(229, 229, 229)
        pdf.line(margin, y, pageWidth - margin, y)
      }

      const need = (h: number) => {
        if (y + h > pageHeight - margin) {
          pdf.addPage()
          y = margin
        }
      }

      const costPerPerson = toNum(q?.price_person, 0)
      const numberOfPeople = toNum(q?.quantity_person, 0)
      const totalQuote = toNum(q?.total, costPerPerson * numberOfPeople)

      const services = Array.isArray(q?.cotizacionServices) ? q.cotizacionServices : []
      const products = Array.isArray(q?.cotizacionProducts) ? q.cotizacionProducts : []
      const menuItems = Array.isArray(q?.cotizacionMenu) ? q.cotizacionMenu : []

      // Header
      pdf.setFillColor(245, 245, 245)
      pdf.rect(margin, y, contentWidth, 25, "F")
      y += 10
      addText("PROFORMA DE COTIZACION", 20, true, "center")
      y += 8
      addText(`Documento N° ${toStr(q?.id)}`, 10, false, "center")
      y += 5
      addText(`Fecha: ${new Date().toLocaleDateString("es-ES")}`, 9, false, "center")
      y += 15

      // Info del evento
      addText("INFORMACION DE LA COTIZACION", 14, true)
      y += 8
      addLine()
      y += 8
      addText(`Evento: ${toStr(q?.packageService?.event?.name)}`, 11, true)
      y += 6
      addText(`Cliente: ${toStr(q?.client?.name)}`, 10)
      y += 6
      if (q?.client?.email) {
        addText(`Email: ${toStr(q.client.email)}`, 10)
        y += 6
      }
      if (q?.client?.phone) {
        addText(`Telefono: ${toStr(q.client.phone)}`, 10)
        y += 6
      }
      y += 6

      // Servicios
      need(30)
      addText("SERVICIOS INCLUIDOS", 14, true)
      y += 8
      addLine()
      y += 8
      if (services.length === 0) {
        addText("Sin servicios", 10)
        y += 6
      } else {
        services.forEach((s: any, i: number) => {
          need(10)
          addText(`${i + 1}. ${toStr(s?.service?.name)}`, 10)
          addText(`S/ ${toNum(s?.price, 0).toFixed(2)}`, 10, false, "right")
          y += 7
        })
      }
      y += 5

      // Productos
      need(30)
      addText("PRODUCTOS INCLUIDOS", 14, true)
      y += 8
      addLine()
      y += 8
      if (products.length === 0) {
        addText("Sin productos", 10)
        y += 6
      } else {
        products.forEach((p: any, i: number) => {
          need(10)
          addText(`${i + 1}. ${toStr(p?.product?.name)}`, 10)
          addText(`S/ ${toNum(p?.price, 0).toFixed(2)}`, 10, false, "right")
          y += 7
        })
      }
      y += 5

      // Menu personalizado
      if (menuItems.length > 0) {
        need(30)
        addText("MENU PERSONALIZADO", 14, true)
        y += 8
        addLine()
        y += 8
        menuItems.forEach((m: any, i: number) => {
          need(12)
          const productName = toStr(m?.buildYourMenu?.product?.name)
          const sectionName = toStr(m?.buildYourMenu?.structureMenu?.name)
          addText(`${i + 1}. ${productName} (${sectionName})`, 10)
          addText(`S/ ${toNum(m?.price, 0).toFixed(2)}`, 10, false, "right")
          y += 7
        })
        y += 5
      }

      // Resumen costos
      need(40)
      addText("RESUMEN DE COSTOS", 14, true)
      y += 8
      addLine()
      y += 10
      addText(`Costo por persona:`, 10)
      addText(`S/ ${costPerPerson.toFixed(2)}`, 10, false, "right")
      y += 7
      addText(`Cantidad de personas:`, 10)
      addText(`${numberOfPeople}`, 10, false, "right")
      y += 10
      pdf.setFillColor(23, 23, 23)
      pdf.rect(margin, y - 5, contentWidth, 12, "F")
      pdf.setTextColor(255, 255, 255)
      y += 3
      addText("TOTAL:", 12, true)
      addText(`S/ ${totalQuote.toFixed(2)}`, 14, true, "right")
      pdf.setTextColor(0, 0, 0)
      y += 15

      // Notas
      if (q?.notes) {
        need(25)
        addText("NOTAS", 14, true)
        y += 8
        addLine()
        y += 8
        const notes = toStr(q.notes)
        const words = notes.split(/\s+/)
        let line = ""
        words.forEach((w) => {
          const test = line ? line + " " + w : w
          if (test.length > 80) {
            addText(line, 10)
            y += 6
            line = w
            need(10)
          } else {
            line = test
          }
        })
        if (line) {
          addText(line, 10)
          y += 6
        }
      }

      // Footer
      need(20)
      y += 5
      addLine()
      y += 8
      addText("Este documento es una proforma y no constituye un contrato vinculante.", 8, false, "center")
      y += 5
      addText("Los precios y disponibilidad estan sujetos a confirmacion final.", 8, false, "center")

      pdf.save(`proforma-cotizacion-${toStr(q?.id) || "sn"}.pdf`)
      return
    } catch (err) {
      customToast.error({ title: "Error", description: "No se pudo generar el PDF de la cotización." })
      return
    }
  }

  const handleSendQuote = () => {
    const q: any = quote?.[0]
    if (!q) {
      customToast.error({ title: "Error", description: "Cotización no disponible para enviar." })
      return
    }

    const toStr = (v: any) => String(v ?? "")
    const toNum = (v: any, def = 0) => (Number.isFinite(Number(v)) ? Number(v) : def)

    const costPerPerson = toNum(q?.price_person, 0)
    const numberOfPeople = toNum(q?.quantity_person, 0)
    const totalQuote = toNum(q?.total, costPerPerson * numberOfPeople)

    const services: any[] = Array.isArray(q?.cotizacionServices) ? q.cotizacionServices : []
    const products: any[] = Array.isArray(q?.cotizacionProducts) ? q.cotizacionProducts : []
    const menuItems: any[] = Array.isArray(q?.cotizacionMenu) ? q.cotizacionMenu : []

    const eventName = toStr(q?.packageService?.event?.name)
    const clientName = toStr(q?.client?.name)

    const shortLines: string[] = []
    shortLines.push(`Hola ${clientName || ""},`)
    shortLines.push(`Te compartimos la proforma #${toStr(q?.id)}`)
    if (eventName) shortLines.push(`Evento: ${eventName}`)
    shortLines.push(`Invitados: ${numberOfPeople}`)
    shortLines.push(`Costo por persona: S/ ${costPerPerson.toFixed(2)}`)
    shortLines.push(`Total: S/ ${totalQuote.toFixed(2)}`)

    if (products.length) {
      const names = products.slice(0, 3).map((p) => toStr(p?.product?.name)).filter(Boolean)
      if (names.length) shortLines.push(`Productos: ${names.join(", ")}${products.length > 3 ? "…" : ""}`)
    }

    if (services.length) {
      const names = services.slice(0, 3).map((s) => toStr(s?.service?.name)).filter(Boolean)
      if (names.length) shortLines.push(`Servicios: ${names.join(", ")}${services.length > 3 ? "…" : ""}`)
    }

    if (menuItems.length) {
      const names = menuItems.slice(0, 3).map((m) => toStr(m?.buildYourMenu?.product?.name)).filter(Boolean)
      if (names.length) shortLines.push(`Menú: ${names.join(", ")}${menuItems.length > 3 ? "…" : ""}`)
    }

    shortLines.push("")
    shortLines.push("Quedamos atentos a cualquier consulta.")

    const shortBody = encodeURIComponent(shortLines.join("\n"))
    const email: string | undefined = q?.client?.email
    const rawPhone: string | undefined = q?.client?.phone

    const normPhone = (() => {
      if (!rawPhone) return ""
      const digits = String(rawPhone).replace(/\D/g, "")
      if (digits.length === 9) return `51${digits}`
      return digits
    })()

    const hasEmail = Boolean(email)
    const hasPhone = Boolean(normPhone)

    if (!hasEmail && !hasPhone) {
      toast.error("El cliente no tiene email ni teléfono registrados")
      return
    }

    // let channel: "whatsapp" | "email" = "whatsapp"
    let channel: "whatsapp" = "whatsapp"
    // if (hasPhone) {
    //   const useWhatsApp = window.confirm("¿Deseas enviar la proforma por WhatsApp?")
    //   channel = useWhatsApp ? "whatsapp" : "email"
    // } else {
    //   channel = "email"
    // }

    try {
      if (channel === "whatsapp" && normPhone) {
        const wa = `https://wa.me/${normPhone}?text=${shortBody}`

        if (wa.length > 1800) {
          customToast.error({ 
            title: "Error",
            description: "El mensaje es demasiado largo para enviarlo por WhatsApp. Intenta reducir la información."
          })
        }

        setTimeout(() => {
          window.open(wa, "_blank")
        }, 300)

        customToast.success({
          title: "Éxito",
          description: "WhatsApp abierto con el mensaje de cotización.",
        })
      }
    } catch (e) {
      customToast.error({ title: "Error", description: "No se pudo abrir el canal de envío." })
    }
  }

  const handleConvertToSale = async () => {
    setIsConverting(true)
    try {
      await convertQuoteToSale(quoteId)
      customToast.success({
        title: "Éxito",
        description: "La cotización ha sido convertida a una venta exitosamente.",
      })
      refresh()
      setShowConvertDialog(false)
    } catch (error: any) {
      toast.error(error.message || "Error al convertir la cotización")
    } finally {
      setIsConverting(false)
    }
  }

  const handleUpdateStatus = async () => {
    if (!newStatus) return

    setIsUpdatingStatus(true)
    try {
      await updateQuoteStatus(quoteId, newStatus)
      toast.success("Estado actualizado exitosamente")
      refresh()
      setShowStatusDialog(false)
    } catch (error: any) {
      toast.error(error.message || "Error al actualizar el estado")
    } finally {
      setIsUpdatingStatus(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
    }).format(amount)
  }

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <Skeleton className="h-12 w-1/3" />
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !quote) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Error</CardTitle>
            <CardDescription>{error || "Cotización no encontrada"}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleGoBack}>Volver al listado</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const menuItemsCount =
    (quote.menu?.starters?.length || 0) +
    (quote.menu?.mainCourses?.length || 0) +
    (quote.menu?.desserts?.length || 0) +
    (quote.menu?.beverages?.length || 0)

  const canConvert = quote[0].status === 1

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={handleGoBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">Cotización # {quote[0].id}</h1>
              {/* <Badge
                variant="secondary"
                className={`${
                  QUOTE_STATUS_LABELS[quote.status]?.color || "bg-gray-500"
                } text-white`}
              >
                {QUOTE_STATUS_LABELS[quote.status]?.label || quote.status}
              </Badge> */}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Creada el {formatDate(quote[0].createdAt)}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={handleDownloadPDF}>
            <Download className="mr-2 h-4 w-4" />
            Descargar PDF
          </Button>
          <Button variant="outline" onClick={handleSendQuote}>
            <svg fill="#000000" viewBox="0 0 32 32" version="1.1" xmlns="http://www.w3.org/2000/svg"><g id="SVGRepo_bgCarrier" strokeWidth="0"></g><g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round"></g><g id="SVGRepo_iconCarrier"> <title>whatsapp</title> <path d="M26.576 5.363c-2.69-2.69-6.406-4.354-10.511-4.354-8.209 0-14.865 6.655-14.865 14.865 0 2.732 0.737 5.291 2.022 7.491l-0.038-0.070-2.109 7.702 7.879-2.067c2.051 1.139 4.498 1.809 7.102 1.809h0.006c8.209-0.003 14.862-6.659 14.862-14.868 0-4.103-1.662-7.817-4.349-10.507l0 0zM16.062 28.228h-0.005c-0 0-0.001 0-0.001 0-2.319 0-4.489-0.64-6.342-1.753l0.056 0.031-0.451-0.267-4.675 1.227 1.247-4.559-0.294-0.467c-1.185-1.862-1.889-4.131-1.889-6.565 0-6.822 5.531-12.353 12.353-12.353s12.353 5.531 12.353 12.353c0 6.822-5.53 12.353-12.353 12.353h-0zM22.838 18.977c-0.371-0.186-2.197-1.083-2.537-1.208-0.341-0.124-0.589-0.185-0.837 0.187-0.246 0.371-0.958 1.207-1.175 1.455-0.216 0.249-0.434 0.279-0.805 0.094-1.15-0.466-2.138-1.087-2.997-1.852l0.010 0.009c-0.799-0.74-1.484-1.587-2.037-2.521l-0.028-0.052c-0.216-0.371-0.023-0.572 0.162-0.757 0.167-0.166 0.372-0.434 0.557-0.65 0.146-0.179 0.271-0.384 0.366-0.604l0.006-0.017c0.043-0.087 0.068-0.188 0.068-0.296 0-0.131-0.037-0.253-0.101-0.357l0.002 0.003c-0.094-0.186-0.836-2.014-1.145-2.758-0.302-0.724-0.609-0.625-0.836-0.637-0.216-0.010-0.464-0.012-0.712-0.012-0.395 0.010-0.746 0.188-0.988 0.463l-0.001 0.002c-0.802 0.761-1.3 1.834-1.3 3.023 0 0.026 0 0.053 0.001 0.079l-0-0.004c0.131 1.467 0.681 2.784 1.527 3.857l-0.012-0.015c1.604 2.379 3.742 4.282 6.251 5.564l0.094 0.043c0.548 0.248 1.25 0.513 1.968 0.74l0.149 0.041c0.442 0.14 0.951 0.221 1.479 0.221 0.303 0 0.601-0.027 0.889-0.078l-0.031 0.004c1.069-0.223 1.956-0.868 2.497-1.749l0.009-0.017c0.165-0.366 0.261-0.793 0.261-1.242 0-0.185-0.016-0.366-0.047-0.542l0.003 0.019c-0.092-0.155-0.34-0.247-0.712-0.434z"></path> </g></svg>
            Enviar por WhatsApp
          </Button>
          {canConvert && (
            <Button onClick={() => setShowConvertDialog(true)}>
              <TrendingUp className="mr-2 h-4 w-4" />
              Convertir a venta
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setShowStatusDialog(true)}>
                <Pencil className="mr-2 h-4 w-4" />
                Cambiar de estado
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600">
                <Trash2 className="mr-2 h-4 w-4 text-red-600" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Event Summary */}
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="pt-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">
                      Tipo de Evento
                    </p>
                    <p className="text-xl font-semibold capitalize mt-1">{quote[0].packageService.event.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">
                      Invitados
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xl font-semibold">{quote[0].quantity_person} personas</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">
                      Presupuesto por Persona
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xl font-semibold">
                        {formatCurrency(quote[0].price_person)}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">
                      Total Estimado
                    </p>
                    <p className="text-2xl font-bold text-green-600 mt-1">
                      {formatCurrency(quote[0].total)}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Package Info */}
          {/* {quote[0].packageService && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Paquete Seleccionado
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="font-semibold text-lg">{quote[0].packageService.name}</p>
                    {quote[0].packageService.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {quote[0].packageService.description}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-4 pt-2 border-t">
                    {quote[0].packageService.cotizacionServices && quote[0].packageService.cotizacionServices.length > 0 && (
                      <Badge variant="outline">{quote[0].packageService.cotizacionServices.length} servicios</Badge>
                    )}
                    {quote[0].packageService.cotizacionProducts && quote[0].packageService.cotizacionProducts.length > 0 && (
                      <Badge variant="outline">{quote[0].packageService.cotizacionProducts.length} productos</Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )} */}

          {/* Productos */}
          {quote[0].cotizacionProducts?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Productos incluidos
                </CardTitle>
                <CardDescription>
                  {quote[0].cotizacionProducts.length} producto(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {quote[0].cotizacionProducts.map((item: any) => (
                    <li key={item.id} className="flex items-center justify-between text-sm border-b pb-1">
                      <div className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        <span>{item.product.name}</span>
                      </div>
                      <span className="text-muted-foreground">
                        {formatCurrency(Number(item.price))}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Servicios */}
          {quote[0].cotizacionServices?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Servicios incluidos
                </CardTitle>
                <CardDescription>
                  {quote[0].cotizacionServices.length} servicio(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {quote[0].cotizacionServices.map((item: any) => (
                    <li key={item.id} className="flex items-center justify-between text-sm border-b pb-1">
                      <div className="flex items-center gap-2">
                        <Check className="h-3 w-3 text-green-500" />
                        <span>{item.service.name}</span>
                      </div>
                      <span className="text-muted-foreground">
                        {formatCurrency(Number(item.price))}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Menú personalizado */}
          {quote[0].cotizacionMenu?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Menú personalizado
                </CardTitle>

              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {quote[0].cotizacionMenu.map((item: any) => (
                    <li key={item.id} className="flex items-center justify-between text-sm border-b pb-1">
                      <div>
                        <p className="font-medium">{item.buildYourMenu.product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.buildYourMenu.structureMenu.name}
                        </p>
                      </div>
                      <span className="text-muted-foreground">
                        {formatCurrency(Number(item.price))}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}


          {/* Notes */}
          {quote[0].notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notas Adicionales</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {quote[0].notes}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Client Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Información del Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <User className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">Nombre</p>
                  <p className="font-medium">{quote[0].client.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar1 className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">Fecha del evento</p>
                  <p className="font-medium">{quote[0].event_date}</p>
                </div>
              </div>

              {quote[0].client.email && (
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="font-medium text-sm break-all">{quote[0].client.email}</p>
                  </div>
                </div>
              )}

              {quote[0].client.phone && (
                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">Teléfono</p>
                    <p className="font-medium">{quote[0].client.phone}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Historial
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Fecha de Creación</p>
                <p className="text-sm font-medium">{formatDate(quote[0].createdAt)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Última Actualización</p>
                <p className="text-sm font-medium">{formatDate(quote[0].updatedAt)}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Convert to Sale Dialog */}
      <Dialog open={showConvertDialog} onOpenChange={setShowConvertDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Convertir a Venta</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de que deseas convertir esta cotización en una venta? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConvertDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleConvertToSale} disabled={isConverting}>
              {isConverting ? "Convirtiendo..." : "Convertir a venta"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Update Status Dialog */}
      <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cambiar estado</DialogTitle>
            <DialogDescription>
              Selecciona el nuevo estado para esta cotización
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecciona un estado" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(QUOTE_STATUS_LABELS).map(([value, { label }]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStatusDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateStatus} disabled={!newStatus || isUpdatingStatus}>
              {isUpdatingStatus ? "Actualizando..." : "Actualizar Estado"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
