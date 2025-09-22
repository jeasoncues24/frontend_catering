"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
    FolderOpen,
    Calendar,
    Plus,
    Upload,
    Trash2,
    Key,
    Shield,
    Facebook,
    Instagram,
    Loader2,
    ImageIcon,
    X,
} from "lucide-react"
import { useParams } from "next/navigation"
import { useCompany } from "@/hooks/use-company"
import { Company } from "@/interfaces/company.interface"
import Image from "next/image"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { customToast } from "@/components/ui/custom-toast"



export default function CompanyPage() {
    const params = useParams();
    const companyId = params.id as string;

    const { companyData, isLoading, updateCompany } = useCompany(companyId);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [currentLogoPath, setCurrentLogoPath] = useState<string | null>(null);

    const [logo, setLogo] = useState<File | null>(null)
    const [logoPreview, setLogoPreview] = useState<string | null>(null)

    const [activeTab, setActiveTab] = useState("Empresa")
    const [isDarkMode, setIsDarkMode] = useState(false)

    const [formData, setFormData] = useState<Company>({
        identification: "",
        bussines_name: "",
        type_company_id: 0,
        trade_name: "",
        phone: "",
        address: "",
        color_primary: companyData?.color_primary || "#000000",
        status: 1,
        tax_id: 0,
        logo_path: null as File | null,
        logo_ticket: 0,
        isEventCorporate: 0,
        isEventSocials: 0,
        isPolityPayment: 0,
        isReturnMoney: 0
    })

    useEffect(() => {
        if (companyData?.logo_path) {
            setCurrentLogoPath(companyData.logo_path);
        }
    }, [companyData]);

    useEffect(() => {
        if (companyData) {
            setFormData({
                identification: companyData.identification || "",
                bussines_name: companyData.bussines_name || "",
                type_company_id: companyData.type_company_id || 0,
                trade_name: companyData.trade_name || "",
                phone: companyData.phone || "",
                address: companyData.address || "",
                color_primary: companyData.color_primary || "#000000",
                status: companyData.status || 1,
                tax_id: companyData.tax_id || 0,
                logo_path: companyData.logo_path,
                logo_ticket: companyData.logo_ticket || 0,
                isEventCorporate: companyData.isEventCorporate || 0,
                isEventSocials: companyData.isEventSocials || 0,
                isPolityPayment: companyData.isPolityPayment || 0,
                isReturnMoney: companyData.isReturnMoney || 0
            });
        }
    }, [companyData]);



    const handleInputChange = (field: string, value: string | number) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            setLogo(file)
            const reader = new FileReader()
            reader.onload = (e) => {
                setLogoPreview(e.target?.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    const removeLogo = () => {
        setLogo(null);
        setLogoPreview(null);
        setCurrentLogoPath(null);
    }

    const handleUpdate = async () => {
        if (!companyData) return;

        try {
            setIsUpdating(true);
            
            const formDataToSend = new FormData();
            
            formDataToSend.append('identification', formData.identification || companyData.identification);
            formDataToSend.append('bussines_name', formData.bussines_name || companyData.bussines_name);
            formDataToSend.append('phone', formData.phone || companyData.phone);
            formDataToSend.append('address', formData.address || companyData.address);
            formDataToSend.append('type_company_id', String(formData.type_company_id || companyData.type_company_id));
            formDataToSend.append('tax_id', String(formData.tax_id || companyData.tax_id));
            formDataToSend.append('logo_ticket', String(formData.logo_ticket || companyData.logo_ticket));
            formDataToSend.append('isReturnMoney', String(formData.isReturnMoney || companyData.isReturnMoney));
            formDataToSend.append('isEventCorporate', String(formData.isEventCorporate || companyData.isEventCorporate));
            formDataToSend.append('isEventSocials', String(formData.isEventSocials || companyData.isEventSocials));
            formDataToSend.append('isPolityPayment', String(formData.isPolityPayment || companyData.isPolityPayment));

            if (logo) {
                formDataToSend.append('logo', logo);
            }

            await updateCompany(formDataToSend);
            
            customToast.success({
                title: "Empresa actualizada",
                description: "La información de la empresa se ha actualizado correctamente"
            });
        } catch (error) {
            customToast.error({
                title: "Error al actualizar",
                description: "No se pudo actualizar la información de la empresa. Por favor, inténtalo de nuevo."
            });
        } finally {
            setIsUpdating(false);
        }
    };


    const tabs = ["Empresa", "Integraciones", "Seguridad", "Avanzado"]


    return (
        <div className="min-h-screen bg-gray-100 text-gray-900 p-8">
            <main className="flex-1 p-6">
                <div className="max-w-6xl mx-auto">
                    <h1 className="text-2xl font-semibold text-gray-900 mb-2">Configuración de empresa</h1>
                    <p className="mb-6 text-sm text-gray-500">Ingresar los datos fiscales de la empresa para tener una mejor experiencia en el sistema.</p>

                    {/* Tabs */}
                    <div className="flex border-b border-gray-200 mb-8">
                        {tabs.map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === tab
                                    ? "border-black-500 text-black-600"
                                    : "border-transparent text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {activeTab === "Empresa" && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-white p-6 rounded-lg border border-gray-200">
                            {/* Left Column */}
                            <div className="lg:col-span-1 space-y-6">
                                
                                <div className="space-y-4">
                                    <Label>Logo de empresa</Label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                                        {logoPreview || currentLogoPath ? (
                                            <div className="space-y-4">
                                                <div className="relative w-64 h-32 mx-auto">
                                                    <Image
                                                        src={logoPreview || `${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV}${currentLogoPath}`}
                                                        alt="Logo preview"
                                                        fill
                                                        className="object-contain"
                                                        onError={(e) => {
                                                            console.error('Error loading image:', e);
                                                            console.log('Image path:', `${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV}${currentLogoPath}`);
                                                        }}
                                                    />
                                                </div>
                                                <div className="flex justify-center space-x-4">
                                                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                                        <DialogTrigger asChild>
                                                            <Button variant="outline" className="text-gray-600">
                                                                <X className="w-4 h-4 mr-2" />
                                                                Quitar logo
                                                            </Button>
                                                        </DialogTrigger>
                                                        <DialogContent>
                                                            <DialogHeader>
                                                                <DialogTitle>¿Quitar el logo?</DialogTitle>
                                                                <DialogDescription>
                                                                    Esta acción solo quitará la vista previa del logo. Para guardar los cambios, deberás hacer clic en "Actualizar".
                                                                </DialogDescription>
                                                            </DialogHeader>
                                                            <DialogFooter>
                                                                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                                                                    Cancelar
                                                                </Button>
                                                                <Button onClick={() => {
                                                                    removeLogo();
                                                                    setIsDialogOpen(false);
                                                                }}>
                                                                    Quitar
                                                                </Button>
                                                            </DialogFooter>
                                                        </DialogContent>
                                                    </Dialog>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                                                <div>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleFileUpload}
                                                        className="hidden"
                                                        id="logo-upload"
                                                    />
                                                    <label htmlFor="logo-upload">
                                                        <Button variant="outline" className="cursor-pointer" asChild>
                                                            <span>Seleccione</span>
                                                        </Button>
                                                    </label>
                                                    <p className="text-sm text-gray-500 mt-2">o suelta archivos para subir</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Additional Options */}
                                    <div className="flex justify-between items-center pt-4">
                                        {(logoPreview || currentLogoPath) && (
                                            <Button variant="ghost" className="text-gray-600">
                                                <ImageIcon className="w-4 h-4 mr-2" />
                                                Galería de fotos
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="company-name" className="text-sm font-medium text-gray-700">
                                        Razón Social
                                    </Label>
                                    <Input
                                        id="company-name"
                                        value={formData.bussines_name}
                                        onChange={(e) => handleInputChange("bussines_name", e.target.value)}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="company-name" className="text-sm font-medium text-gray-700">
                                        Nombre comercial
                                    </Label>
                                    <Input
                                        id="company-name"
                                        value={formData.trade_name}
                                        onChange={(e) => handleInputChange("trade_name", e.target.value)}
                                        className="mt-1"
                                    />
                                </div>

                                <div>
                                    <Label htmlFor="company-name" className="text-sm font-medium text-gray-700">
                                        Dirección
                                    </Label>
                                    <Input
                                        id="company-name"
                                        value={formData.address}
                                        onChange={(e) => handleInputChange("address", e.target.value)}
                                        className="mt-1"
                                    />
                                </div>


                                <div >
                                    <Label htmlFor="company-name" className="text-sm font-medium text-gray-700">
                                        Telefono
                                    </Label>
                                    <Input
                                        id="company-name"
                                        value={formData.phone}
                                        onChange={(e) => handleInputChange("phone", e.target.value)}
                                        className="mt-1"
                                    />
                                </div>

                            </div>

                            {/* Right Column - Color Selector and Theme */}
                            <div className="lg:col-span-1 space-y-6">
                                <div>
                                    <Label>Seleccionar tema</Label>
                                    <div className="grid grid-cols-2 gap-3 mb-4 mt-4">
                                        <div className="relative">
                                            <div className="bg-gray-800 rounded-lg p-3 border-2 border-transparent hover:border-blue-500 cursor-pointer transition-colors">
                                                <div className="flex items-center gap-1 mb-2">
                                                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                </div>
                                                <div className="bg-gray-700 h-2 rounded mb-1"></div>
                                                <div className="bg-gray-600 h-1 rounded mb-1 w-3/4"></div>
                                                <div className="bg-gray-600 h-1 rounded w-1/2"></div>
                                                <div className="absolute bottom-2 right-2">
                                                    <div className="w-4 h-4 bg-blue-500 rounded flex items-center justify-center">
                                                        <div className="w-2 h-2 bg-white rounded-full"></div>
                                                    </div>
                                                </div>
                                            </div>
                                            <p className="text-sm text-gray-600 mt-2">Modo dark</p>
                                        </div>
                                        <div className="relative">
                                            <div className="bg-white rounded-lg p-3 border-2 border-gray-200 hover:border-blue-500 cursor-pointer transition-colors">
                                                <div className="flex items-center gap-1 mb-2">
                                                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                </div>
                                                <div className="bg-gray-200 h-2 rounded mb-1"></div>
                                                <div className="bg-gray-300 h-1 rounded mb-1 w-3/4"></div>
                                                <div className="bg-gray-300 h-1 rounded w-1/2"></div>
                                            </div>
                                            <p className="text-sm text-gray-600 mt-2">Modo ligth</p>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="company-type" className="text-sm font-medium text-gray-700">
                                            Tipo de empresa
                                        </Label>
                                        <Select
                                            value={String(formData.type_company_id)}
                                            onValueChange={(value: any) => handleInputChange("type_company_id", Number(value))}
                                        >
                                            <SelectTrigger className="mt-1 w-full">
                                                <SelectValue placeholder="Selecciona el tipo de empresa" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">Catering All</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>


                                    <div className="space-y-2">
                                        <Label htmlFor="communication-style" className="text-sm font-medium text-gray-700 mt-6">
                                            Tipo de IGV
                                        </Label>
                                        <Select
                                            value={String(formData.tax_id)}
                                            onValueChange={(value: any) => handleInputChange("tax_id", Number(value))}
                                        >
                                            <SelectTrigger className="mt-1 w-full">
                                                <SelectValue placeholder="Selecciona el tipo de igv" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">10%</SelectItem>
                                                <SelectItem value="2">18%</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>


                                    <div className="mt-6">
                                        <Label>Visualizar logo en comprobantes</Label>
                                        <Switch
                                            checked={formData.logo_ticket === 1}
                                            onCheckedChange={(checked) => handleInputChange("logo_ticket", checked ? 1 : 0)}
                                            className="data-[state=checked]:bg-green-500 mt-4"
                                        />

                                    </div>

                                    <div className="mt-6">
                                        <Label>¿Cuentas con una politica de pagos?</Label>
                                        <Switch
                                            checked={formData.isPolityPayment === 1}
                                            onCheckedChange={(checked) => handleInputChange("isPolityPayment", checked ? 1 : 0)}
                                            className="data-[state=checked]:bg-green-500 mt-4"
                                        />
                                    </div>

                                    <div className="mt-6">
                                        <Label>¿Aceptas devoluciones?</Label>
                                        <Switch
                                            checked={formData.isReturnMoney === 1}
                                            onCheckedChange={(checked) => handleInputChange("isReturnMoney", checked ? 1 : 0)}
                                            className="data-[state=checked]:bg-green-500 mt-4"
                                        />
                                    </div>

                                    <div className="mt-6">
                                        <Label>¿Realizas eventos sociales? (No aplica IGV)</Label>
                                        <Switch
                                            checked={formData.isEventSocials === 1}
                                            onCheckedChange={(checked) => handleInputChange("isEventSocials", checked ? 1 : 0)}
                                            className="data-[state=checked]:bg-green-500 mt-4"
                                        />
                                    </div>

                                    <div className="mt-6">
                                        <Label>¿Realizas eventos coorporativos? (Si aplica IGV)</Label>
                                        <Switch
                                            checked={formData.isEventCorporate === 1}
                                            onCheckedChange={(checked) => handleInputChange("isEventCorporate", checked ? 1 : 0)}
                                            className="data-[state=checked]:bg-green-500 mt-4"
                                        />
                                    </div>


                                </div>
                            </div>


                            <div className="lg:col-span-3 flex justify-end gap-3 pt-6">
                                <Button variant="outline">Cancelar</Button>
                                <Button 
                                    onClick={handleUpdate}
                                    disabled={isUpdating}
                                    className="bg-black hover:bg-black text-white"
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
                    )}


                    {/* Integrations Tab Content */}
                    {activeTab === "Integraciones" && (
                        <div className="bg-white p-6 rounded-lg border border-gray-200">
                            <h2 className="text-xl font-semibold text-gray-900 mb-6">Integraciones disponibles</h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {/* Google Calendar Integration */}
                                <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                                <Calendar className="w-5 h-5 text-black" />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-gray-900">Google Calendar</h3>
                                                <p className="text-sm text-gray-500">Sincronizar eventos</p>
                                            </div>
                                        </div>
                                        <Switch className="data-[state=checked]:bg-green-500" />
                                    </div>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Conecta tu calendario de Google para sincronizar automáticamente tus eventos y citas.
                                    </p>
                                    <Button variant="outline" size="sm" className="w-full bg-transparent">
                                        Configurar
                                    </Button>
                                </div>

                                {/* Instagram Integration */}
                                <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                                <Instagram className="w-5 h-5 text-black" />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-gray-900">Instagram</h3>
                                                <p className="text-sm text-gray-500">Gestión de contenido</p>
                                            </div>
                                        </div>
                                        <Switch className="data-[state=checked]:bg-green-500" />
                                    </div>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Programa y publica contenido automáticamente en tu cuenta de Instagram.
                                    </p>
                                    <Button variant="outline" size="sm" className="w-full bg-transparent">
                                        Conectar
                                    </Button>
                                </div>

                                {/* Facebook Ads Integration */}
                                <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                                <Facebook className="w-5 h-5 text-black" />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-gray-900">Facebook Ads</h3>
                                                <p className="text-sm text-gray-500">Gestión de anuncios</p>
                                            </div>
                                        </div>
                                        <Switch className="data-[state=checked]:bg-green-500" />
                                    </div>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Administra tus campañas publicitarias de Facebook desde una sola plataforma.
                                    </p>
                                    <Button variant="outline" size="sm" className="w-full bg-transparent">
                                        Conectar
                                    </Button>
                                </div>

                                {/* WhatsApp Business Integration */}
                                <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-whatsapp" viewBox="0 0 16 16">
                                                    <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232" />
                                                </svg>
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-gray-900">WhatsApp Business</h3>
                                                <p className="text-sm text-gray-500">Mensajería automática</p>
                                            </div>
                                        </div>
                                        <Switch className="data-[state=checked]:bg-green-500" />
                                    </div>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Automatiza respuestas y gestiona conversaciones con tus clientes.
                                    </p>
                                    <Button variant="outline" size="sm" className="w-full bg-transparent">
                                        Configurar
                                    </Button>
                                </div>

                            </div>
                        </div>
                    )}

                    {activeTab === "Seguridad" && (
                        <div className="space-y-6">

                            {/* Security Settings */}
                            <div className="bg-white p-6 rounded-lg border border-gray-200">
                                <h2 className="text-xl font-semibold text-gray-900 mb-6">Configuración de seguridad</h2>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                                <Shield className="w-5 h-5 text-black" />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-gray-900">Autenticación de dos factores</h3>
                                                <p className="text-sm text-gray-500">Añade una capa extra de seguridad</p>
                                            </div>
                                        </div>
                                        <Switch className="data-[state=checked]:bg-green-500" />
                                    </div>

                                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                                <Key className="w-5 h-5 text-black" />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-gray-900">Tokens de API</h3>
                                                <p className="text-sm text-gray-500">Gestionar claves de acceso a la API</p>
                                            </div>
                                        </div>
                                        <Button variant="outline" size="sm">
                                            Ver tokens
                                        </Button>
                                    </div>

                                </div>
                            </div>
                        </div>
                    )}

                    {/* Advanced Tab Content */}
                    {activeTab === "Avanzado" && (
                        <div className="space-y-6">
                            {/* Data Management */}
                            <div className="bg-white p-6 rounded-lg border border-gray-200">

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                                <Upload className="w-5 h-5 text-gray-600" />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-gray-900">Exportar datos</h3>
                                                <p className="text-sm text-black">Descargar todos los datos de la empresa</p>
                                            </div>
                                        </div>
                                        <Button variant="outline" size="sm">
                                            Exportar
                                        </Button>
                                    </div>

                                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                                <FolderOpen className="w-5 h-5 text-black" />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-gray-900">Backup automático</h3>
                                                <p className="text-sm text-gray-500">Configurar copias de seguridad periódicas</p>
                                            </div>
                                        </div>
                                        <Switch className="data-[state=checked]:bg-green-500" />
                                    </div>

                                    <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg bg-red-50">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                                                <Trash2 className="w-5 h-5 text-red-600" />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-red-600">Eliminar cuenta</h3>
                                                <p className="text-sm text-red-500">Esta acción no se puede deshacer</p>
                                            </div>
                                        </div>
                                        <Button variant="destructive" size="sm">
                                            Eliminar cuenta
                                        </Button>
                                    </div>
                                </div>
                            </div>

                        </div>
                    )}
                </div>
            </main>
        </div>
    )
}
