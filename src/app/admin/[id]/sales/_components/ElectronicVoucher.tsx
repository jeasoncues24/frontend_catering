"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { X, FileText, Building2, User, Mail, Phone, MapPin, Calendar, Hash, Loader2 } from "lucide-react"
import { customToast } from "@/components/ui/custom-toast"
import { generateElectronicVoucher } from "@/services/voucher-electronic/voucherElectronicService"

interface ElectronicVoucherModalProps {
  selectedSale: any
  showModal: boolean
  onClose: () => void
  onSuccess?: () => void
}

export function ElectronicVoucherModal({
  selectedSale,
  showModal,
  onClose,
  onSuccess
}: ElectronicVoucherModalProps) {
  // Estados del formulario
  const [voucherType, setVoucherType] = useState<"factura" | "boleta">("factura")
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Datos del cliente/empresa
  const [clientData, setClientData] = useState({
    documentType: voucherType === "factura" ? "ruc" : "dni",
    documentNumber: "",
    businessName: "", // Razón Social (solo factura)
    name: selectedSale?.client?.name || "", // Nombre (para boleta)
    email: selectedSale?.client?.email || "",
    phone: selectedSale?.client?.phone || "",
    address: "",
  })

  // Datos del comprobante
  const [voucherData, setVoucherData] = useState({
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: "",
    paymentCondition: "contado",
    observations: ""
  })

  // Cálculos
  const calculateIGV = (total: number) => {
    return total * 0.10 // IGV en Perú es 18%
  }

  const calculateSubtotal = (total: number) => {
    return total * 0.10 // Subtotal sin IGV
  }

  const calculateTotalConIGV = (sale: { total: any }) => {
    // 1. Convertir sale.total a un número (float)
    const totalBase = parseFloat(sale.total); 
    
    // Verificar si la conversión es válida para evitar errores
    // if (isNaN(totalBase)) {
    //   console.error("Error: El total de la venta no es un número válido.");
    //   return 0; // O manejar el error de otra manera
    // }
    
    // Asumiendo una tasa de IGV del 10% (0.10) basada en tu imagen (17500 + 1750)
    // Nota: Si la tasa debe ser 18%, usa 0.18
    const IGV_RATE = 0.10; // Usamos 0.10 porque (1750 / 17500) = 0.10

    // Cálculo: Total Venta + (Total Venta * Tasa IGV)
    const totalConIgv = totalBase + (totalBase * IGV_RATE);
    
    // O de forma simplificada:
    // const totalConIgv = totalBase * (1 + IGV_RATE); 
    
    // 2. Opcionalmente, redondear a dos decimales
    return parseFloat(totalConIgv.toFixed(2));
  }

  const subtotal = calculateSubtotal(selectedSale?.total || 0)
  const igv = calculateIGV(subtotal)
  const total = calculateTotalConIGV(selectedSale || 0)

  // Validaciones
  const validateForm = () => {
    if (voucherType === "factura") {
      if (!clientData.documentNumber || clientData.documentNumber.length !== 11) {
        customToast.error({
          title: "Error",
          description: "El RUC debe tener 11 dígitos"
        })
        return false
      }
      if (!clientData.businessName) {
        customToast.error({
          title: "Error", 
          description: "La razón social es requerida"
        })
        return false
      }
    } else {
      if (!clientData.documentNumber || (clientData.documentNumber.length !== 8 && clientData.documentNumber.length !== 11)) {
        customToast.error({
          title: "Error",
          description: "El DNI debe tener 8 dígitos"
        })
        return false
      }
      if (!clientData.name) {
        customToast.error({
          title: "Error",
          description: "El nombre es requerido"
        })
        return false
      }
    }

    if (!clientData.email) {
      customToast.error({
        title: "Error",
        description: "El correo electrónico es requerido"
      })
      return false
    }

    if (!clientData.address) {
      customToast.error({
        title: "Error",
        description: "La dirección es requerida"
      })
      return false
    }

    return true
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)

    try {
      // Aquí va tu llamada al API
      const payload = {
        saleId: selectedSale.id,
        voucherType,
        client: clientData,
        voucher: voucherData,
        amounts: {
          subtotal: subtotal.toFixed(2),
          igv: igv.toFixed(2),
          total: total.toFixed(2)
        }
      }

      const result = await generateElectronicVoucher(payload)

      customToast.success({
        title: "Comprobante generado",
        description: `${voucherType === "factura" ? "Factura" : "Boleta"} ${result.voucherNumber} generada exitosamente`
      })

      onSuccess?.()
      onClose()
    } catch (error: any) {
      customToast.error({
        title: "Error",
        description: error.message || "Error al generar comprobante"
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVoucherTypeChange = (type: "factura" | "boleta") => {
    setVoucherType(type)
    setClientData({
      ...clientData,
      documentType: type === "factura" ? "ruc" : "dni",
      documentNumber: "",
      businessName: "",
      name: type === "boleta" ? selectedSale?.client?.name || "" : ""
    })
  }

  if (!showModal) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Generar Comprobante Electrónico
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Venta: {selectedSale?.id.slice(0, 8)}... - Cliente: {selectedSale?.client?.name}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>

        <CardContent className="overflow-y-auto flex-1">
          <div className="space-y-2">
            {/* Resumen de totales */}
            <div className="p-2">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                Resumen de Montos
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <p className="text-sm text-gray-600 mb-1">Subtotal</p>
                  <p className="text-2xl font-bold text-gray-900">
                    S/ {subtotal.toFixed(2)}
                  </p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <p className="text-sm text-gray-600 mb-1">IGV (10%)</p>
                  <p className="text-2xl font-bold text-blue-600">
                    S/ {igv.toFixed(2)}
                  </p>
                </div>
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <p className="text-sm text-gray-600 mb-1">Total</p>
                  <p className="text-2xl font-bold text-green-600">
                    S/ {total}
                  </p>
                </div>
              </div>
            </div>

            {/* Tipo de comprobante */}
            <div className="space-y-4 p-2">
              <Label className="text-base font-semibold flex items-center gap-2">
                Tipo de comprobante
              </Label>
              <RadioGroup
                value={voucherType}
                onValueChange={(value: any) => handleVoucherTypeChange(value as "factura" | "boleta")}
                className="grid grid-cols-2 gap-4"
              >
                <div className="relative">
                  <RadioGroupItem value="factura" id="factura" className="peer sr-only" />
                  <Label
                    htmlFor="factura"
                    className="flex flex-col items-center justify-center rounded-xl border-2 border-gray-200 bg-white p-6 peer-data-[state=checked]:border-black cursor-pointer transition-all"
                  >
                    <span className="text-md">Factura</span>
                  </Label>
                </div>
                <div className="relative">
                  <RadioGroupItem value="boleta" id="boleta" className="peer sr-only" />
                  <Label
                    htmlFor="boleta"
                    className="flex flex-col items-center justify-center rounded-xl border-2 border-gray-200 bg-white p-6 peer-data-[state=checked]:border-black cursor-pointer transition-all"
                  >
                    <span className="text-md">Boleta</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Datos del cliente */}
            <div className="space-y-4 p-2">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                Datos del {voucherType === "factura" ? "Cliente/Empresa" : "Cliente"}
              </h3>

              <div className="grid grid-cols-2 gap-4">
                {/* Documento */}
                <div className="space-y-2">
                  <Label htmlFor="documentNumber" className="flex items-center gap-2">
                    {voucherType === "factura" ? "RUC" : "DNI"}
                  </Label>
                  <Input
                    id="documentNumber"
                    type="text"
                    placeholder={voucherType === "factura" ? "20123456789" : "12345678"}
                    value={clientData.documentNumber}
                    onChange={(e) => setClientData({ ...clientData, documentNumber: e.target.value })}
                    maxLength={voucherType === "factura" ? 11 : 8}
                    className="h-11"
                  />
                </div>

                {/* Razón Social o Nombre */}
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center gap-2">
                    {voucherType === "factura" ? "Razón Social" : "Nombre Completo"}
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder={voucherType === "factura" ? "Mi Empresa S.A.C." : "Juan Pérez"}
                    value={voucherType === "factura" ? clientData.businessName : clientData.name}
                    onChange={(e) =>
                      setClientData({
                        ...clientData,
                        [voucherType === "factura" ? "businessName" : "name"]: e.target.value
                      })
                    }
                    className="h-11"
                  />
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    Correo Electrónico
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="correo@ejemplo.com"
                    value={clientData.email}
                    onChange={(e) => setClientData({ ...clientData, email: e.target.value })}
                    className="h-11"
                  />
                </div>

                {/* Teléfono */}
                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    Teléfono
                  </Label>
                  <Input
                    id="phone"
                    type="text"
                    placeholder="+51 987654321"
                    value={clientData.phone}
                    onChange={(e) => setClientData({ ...clientData, phone: e.target.value })}
                    className="h-11"
                  />
                </div>

                {/* Dirección */}
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="address" className="flex items-center gap-2">
                    Dirección
                  </Label>
                  <Input
                    id="address"
                    type="text"
                    placeholder="Av. Principal 123, Lima, Perú"
                    value={clientData.address}
                    onChange={(e) => setClientData({ ...clientData, address: e.target.value })}
                    className="h-11"
                  />
                </div>
              </div>
            </div>

            {/* Datos del comprobante */}
            <div className="space-y-4 p-2">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                Información del Comprobante
              </h3>

              <div className="grid grid-cols-2 gap-4">
                {/* Fecha de emisión */}
                <div className="space-y-2">
                  <Label htmlFor="issueDate">Fecha de Emisión</Label>
                  <Input
                    id="issueDate"
                    type="date"
                    value={voucherData.issueDate}
                    onChange={(e) => setVoucherData({ ...voucherData, issueDate: e.target.value })}
                    className="h-11"
                  />
                </div>

                {/* Condición de pago */}
                <div className="space-y-2">
                  <Label htmlFor="paymentCondition">Condición de Pago</Label>
                  <select
                    id="paymentCondition"
                    value={voucherData.paymentCondition}
                    onChange={(e) => setVoucherData({ ...voucherData, paymentCondition: e.target.value })}
                    className="w-full h-11 px-3 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="contado">Contado</option>
                    <option value="credito">Crédito</option>
                  </select>
                </div>

                {/* Fecha de vencimiento (solo si es crédito) */}
                {voucherData.paymentCondition === "credito" && (
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Fecha de Vencimiento</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={voucherData.dueDate}
                      onChange={(e) => setVoucherData({ ...voucherData, dueDate: e.target.value })}
                      min={voucherData.issueDate}
                      className="h-11"
                    />
                  </div>
                )}

                {/* Observaciones */}
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="observations">Observaciones (opcional)</Label>
                  <textarea
                    id="observations"
                    placeholder="Agregar observaciones sobre el comprobante..."
                    value={voucherData.observations}
                    onChange={(e) => setVoucherData({ ...voucherData, observations: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>

        {/* Footer con botones */}
        <div className="border-t p-6 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              <p className="font-medium">
                Se generará {voucherType === "factura" ? "una factura" : "una boleta"} electrónica
              </p>
              <p className="text-gray-500">El comprobante se enviará al correo del cliente</p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
                className="h-11 px-6"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="h-11 px-8 text-white font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generando...
                  </>
                ) : (
                  <>
                    Generar comprobante
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}