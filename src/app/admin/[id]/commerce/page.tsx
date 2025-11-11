"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Loader2, Store, Wifi, Key, MapPin, Bell } from "lucide-react"
import { useParams, useSearchParams } from "next/navigation"
import { customToast } from "@/components/ui/custom-toast"
import { useInformationBranchId } from "@/hooks/use-branch"
import cookies from "js-cookie"
import { useBranchStore } from "@/store/branchStore"
import { updateBranch } from "@/services/branches/branchService"

interface BranchFormData {
    name: string
    city: number
    province: number
    district: number
    token: string
    opening_establishment: number
    isActive_payment: number
    isNotificacionesPagos: number 
    isNotificacionesAgenda: number
    isOnline: number
    isService_house: number
    status: number
    serie_boleta: string 
    serie_factura: string 
    correlativo_factura: number 
    correlativo_boleta: number
}

export default function CommercePage() {
    const params = useParams();
    const companyId = params.id as string;
    const searchParams = useSearchParams();
    const branchIdFormUrl = searchParams?.get('branch');
    const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined);
    const { selectedBranch } = useBranchStore();

    useEffect(() => {
        const user = cookies.get('user');
        if (user) {
            if (selectedBranch) {
                setEstablishmentId(selectedBranch)
            }
        }
    }, [selectedBranch]);

    const { branches, isLoading, error } = useInformationBranchId(establishmentId!)
    const [isUpdating, setIsUpdating] = useState(false)

    const [formData, setFormData] = useState<BranchFormData>({
        name: "",
        city: 1,
        province: 1,
        district: 1,
        token: "",
        opening_establishment: 1,
        isActive_payment: 0,
        isOnline: 1,
        isService_house: 0,
        isNotificacionesAgenda: 1,
        isNotificacionesPagos: 1,
        status: 1,
        serie_boleta: "",
        serie_factura: "",
        correlativo_factura: 0, 
        correlativo_boleta: 0
    })

    useEffect(() => {
        
        if (branches) {
            const data = branches;
            
            setFormData({
                name: data.name || "",
                city: data.city || 1,
                province: data.province || 1,
                district: data.district || 1,
                token: data.token || "",
                opening_establishment: data.opening_establishment ?? 1,
                isActive_payment: data.isActive_payment ?? 0,
                isOnline: data.isOnline ?? 1,
                isService_house: data.isService_house ?? 0,
                isNotificacionesAgenda: data.isNotificacionesAgenda ?? 1,
                isNotificacionesPagos: data.isNotificacionesPagos ?? 1,
                status: data.status ?? 1,
                serie_boleta: data.serie_boleta || "",
                serie_factura: data.serie_factura || "",
                correlativo_factura: data.correlativo_factura ?? 0, 
                correlativo_boleta: data.correlativo_boleta ?? 0
            })
        }
    }, [branches])

    const handleInputChange = (field: string, value: string | number) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }))
    }

    const handleUpdate = async () => {
        try {
            setIsUpdating(true)
            
            // Aquí iría tu lógica de actualización
            await updateBranch(establishmentId!, formData)
            
            customToast.success({
                title: "Sucursal actualizada",
                description: "La información de la sucursal se ha actualizado correctamente"
            })
        } catch (error) {
            customToast.error({
                title: "Error al actualizar",
                description: "No se pudo actualizar la información de la sucursal"
            })
        } finally {
            setIsUpdating(false)
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-gray-600" />
                    <p className="text-gray-600">Cargando información...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-red-600">{error}</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-100 text-gray-900 p-8">
            <main className="flex-1 p-2">
                <div className="max-w-full mx-auto">
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">Mi sucursal</h1>
                    <p className="mb-6 text-sm text-gray-500">
                        Configurar de la sucursal en la que te encuentras.
                    </p>

                    {/* Información adicional */}
                    <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                        <div className="flex items-start gap-3">
                            <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                <span className="text-white text-xs font-bold">i</span>
                            </div>
                            <div>
                                <h3 className="font-medium text-blue-900 mb-1">
                                    Información importante
                                </h3>
                                <p className="text-sm text-blue-700">
                                    El token de facturación electrónica es necesario para emitir comprobantes válidos. 
                                    Asegúrate de obtenerlo de tu proveedor de facturación electrónica.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white p-6 rounded-lg border border-gray-200">
                        {/* Left Column - Información Básica */}
                        <div className="lg:col-span-1 space-y-6">
                            <div>
                                <div className="flex items-center gap-2 mb-4">
                                    <Store className="w-5 h-5 text-gray-600" />
                                    <h2 className="text-lg font-semibold text-gray-900">Información básica</h2>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                                            Nombre de la sucursal
                                        </Label>
                                        <Input
                                            id="name"
                                            value={formData.name}
                                            onChange={(e) => handleInputChange("name", e.target.value)}
                                            className="mt-1"
                                            placeholder="Ej: Sucursal Principal"
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="city" className="text-sm font-medium text-gray-700">
                                            Departamento
                                        </Label>
                                        <Select
                                            value={String(formData.city)}
                                            onValueChange={(value) => handleInputChange("city", Number(value))}
                                        >
                                            <SelectTrigger className="mt-1 w-full">
                                                <SelectValue placeholder="Selecciona departamento" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">Piura</SelectItem>
                                                <SelectItem value="2">Lima</SelectItem>
                                                <SelectItem value="3">Arequipa</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div>
                                        <Label htmlFor="province" className="text-sm font-medium text-gray-700">
                                            Provincia
                                        </Label>
                                        <Select
                                            value={String(formData.province)}
                                            onValueChange={(value) => handleInputChange("province", Number(value))}
                                        >
                                            <SelectTrigger className="mt-1 w-full">
                                                <SelectValue placeholder="Selecciona provincia" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">Piura</SelectItem>
                                                <SelectItem value="2">Lima</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div>
                                        <Label htmlFor="district" className="text-sm font-medium text-gray-700">
                                            Distrito
                                        </Label>
                                        <Select
                                            value={String(formData.district)}
                                            onValueChange={(value) => handleInputChange("district", Number(value))}
                                        >
                                            <SelectTrigger className="mt-1 w-full">
                                                <SelectValue placeholder="Selecciona distrito" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">Piura</SelectItem>
                                                <SelectItem value="2">Castilla</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Facturación Electrónica */}
                                    <div>
                                        <div className="flex items-center gap-2 mb-4">
                                            <Key className="w-5 h-5 text-gray-600" />
                                            <h2 className="text-lg font-semibold text-gray-900">Facturación electrónica</h2>
                                        </div>

                                        <div className="space-y-4">
                                            <div>
                                                <Label htmlFor="token" className="text-sm font-medium text-gray-700">
                                                    Token de facturación
                                                </Label>
                                                <Input
                                                    id="token"
                                                    value={formData.token}
                                                    onChange={(e) => handleInputChange("token", e.target.value)}
                                                    className="mt-1"
                                                    placeholder="Ingresa el token"
                                                    type="password"
                                                />
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Token proporcionado por tu proveedor de facturación electrónica
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex justify-center">
                                            <div className="flex-1 grid sm:grid-cols-2 gap-2">
                                                <div className="space-y-2 mt-4">
                                                        <Label htmlFor="serie_factura" className="text-sm font-medium text-gray-700">
                                                            Serie Factura
                                                        </Label>
                                                        <Input
                                                            id="serie_factura"
                                                            value={formData.serie_factura}
                                                            onChange={(e) => handleInputChange("serie_factura", e.target.value)}
                                                            className="mt-1"
                                                            type="text"
                                                        />
                                                </div>
                                                
                                                <div className="space-y-2 mt-4">
                                                        <Label htmlFor="correlativo_factura" className="text-sm font-medium text-gray-700">
                                                            Correlativo Factura
                                                        </Label>
                                                        <Input
                                                            id="correlativo_factura"
                                                            value={formData.correlativo_factura}
                                                            onChange={(e) => handleInputChange("correlativo_factura", e.target.value)}
                                                            className="mt-1"
                                                            type="text"
                                                        />
                                                </div>

                                                <div className="space-y-2 mt-2">
                                                        <Label htmlFor="serie_boleta" className="text-sm font-medium text-gray-700">
                                                            Serie Boleta
                                                        </Label>
                                                        <Input
                                                            id="serie_boleta"
                                                            value={formData.serie_boleta}
                                                            onChange={(e) => handleInputChange("serie_boleta", e.target.value)}
                                                            className="mt-1"
                                                            type="text"
                                                        />
                                                </div>
                                                <div className="space-y-2 mt-2">
                                                        <Label htmlFor="correlativo_boleta" className="text-sm font-medium text-gray-700">
                                                            Correlativo Boleta
                                                        </Label>
                                                        <Input
                                                            id="correlativo_boleta"
                                                            value={formData.correlativo_boleta}
                                                            onChange={(e) => handleInputChange("correlativo_boleta", e.target.value)}
                                                            className="mt-1"
                                                            type="text"
                                                        />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Configuración de Servicios y Facturación */}
                        <div className="lg:col-span-1 space-y-6">
                            

                            {/* Configuración de Servicios */}
                            <div>
                                <div className="flex items-center gap-2 mb-4">
                                    <Wifi className="w-5 h-5 text-gray-600" />
                                    <h2 className="text-lg font-semibold text-gray-900">Servicios</h2>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                                <Store className="w-5 h-5 text-gray-600" />
                                            </div>
                                            <div>
                                                <Label className="font-medium text-gray-900">
                                                    Establecimiento abierto
                                                </Label>
                                                <p className="text-sm text-gray-500">
                                                    La sucursal está operativa
                                                </p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={formData.opening_establishment === 1}
                                            onCheckedChange={(checked) => 
                                                handleInputChange("opening_establishment", checked ? 1 : 0)
                                            }
                                            className="data-[state=checked]:bg-green-500"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                                <Wifi className="w-5 h-5 text-gray-600" />
                                            </div>
                                            <div>
                                                <Label className="font-medium text-gray-900">
                                                    Ventas online
                                                </Label>
                                                <p className="text-sm text-gray-500">
                                                    Permitir compras por internet
                                                </p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={formData.isOnline === 1}
                                            onCheckedChange={(checked) => 
                                                handleInputChange("isOnline", checked ? 1 : 0)
                                            }
                                            className="data-[state=checked]:bg-green-500"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                                <svg 
                                                    xmlns="http://www.w3.org/2000/svg" 
                                                    width="20" 
                                                    height="20" 
                                                    viewBox="0 0 24 24" 
                                                    fill="none" 
                                                    stroke="currentColor" 
                                                    strokeWidth="2" 
                                                    strokeLinecap="round" 
                                                    strokeLinejoin="round"
                                                    className="text-gray-600"
                                                >
                                                    <rect width="20" height="14" x="2" y="5" rx="2"/>
                                                    <line x1="2" x2="22" y1="10" y2="10"/>
                                                </svg>
                                            </div>
                                            <div>
                                                <Label className="font-medium text-gray-900">
                                                    Pagos activos
                                                </Label>
                                                <p className="text-sm text-gray-500">
                                                    Aceptar pagos electrónicos
                                                </p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={formData.isActive_payment === 1}
                                            onCheckedChange={(checked) => 
                                                handleInputChange("isActive_payment", checked ? 1 : 0)
                                            }
                                            className="data-[state=checked]:bg-green-500"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                                <Bell className="w-4"/>
                                            </div>
                                            <div>
                                                <Label className="font-medium text-gray-900">
                                                    Recibir notificaciones de eventos
                                                </Label>
                                                <p className="text-sm text-gray-500">
                                                    Notificaciones de eventos
                                                </p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={formData.isNotificacionesAgenda === 1}
                                            onCheckedChange={(checked) => 
                                                handleInputChange("isActive_payment", checked ? 1 : 0)
                                            }
                                            className="data-[state=checked]:bg-green-500"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                                <Bell className="w-4"/>
                                            </div>
                                            <div>
                                                <Label className="font-medium text-gray-900">
                                                    Recibir notificaciones de pagos
                                                </Label>
                                                <p className="text-sm text-gray-500">
                                                    Notificaciones de pagos
                                                </p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={formData.isNotificacionesPagos === 1}
                                            onCheckedChange={(checked) => 
                                                handleInputChange("isActive_payment", checked ? 1 : 0)
                                            }
                                            className="data-[state=checked]:bg-green-500"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Botones de acción */}
                        <div className="lg:col-span-2 flex justify-end gap-3 pt-6 border-t border-gray-200">
                            <Button variant="outline">
                                Cancelar
                            </Button>
                            <Button 
                                onClick={handleUpdate}
                                disabled={isUpdating}
                                className="bg-black hover:bg-gray-800 text-white"
                            >
                                {isUpdating ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Actualizando...
                                    </>
                                ) : (
                                    "Actualizar"
                                )}
                            </Button>
                        </div>
                    </div>

                    
                </div>
            </main>
        </div>
    )
}