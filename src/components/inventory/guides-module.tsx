"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Printer, Eye, ArrowDown, ArrowUp } from "lucide-react"
import { customToast } from "@/components/ui/custom-toast"
import { useRouter } from "next/navigation"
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
import { Badge } from "@/components/ui/badge"
import { createGuide, getGuidesByEstablishment } from "@/services/guides/guidesService"
import { useProvidersActives } from "@/hooks/use-providers"
import { GuideTicket } from "../guides/guideTicket"

interface GuidesModuleProps {
  companyId: string
  establishmentId: string
  userId: string
}

interface Guide {
  id: string
  establishmentId: string
  userId: string
  date_guide: string
  type_guide: number
  number_guide: string
  provider_id: string
  createdAt: string
  updatedAt: string
  provider: {
    name: string
  }
}

interface FormData {
  date_guide: string
  number_guide: string
  provider_id: string
}

export function GuidesModule({ companyId, establishmentId, userId }: GuidesModuleProps) {
  const router = useRouter()
  const [guides, setGuides] = useState<Guide[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [guideType, setGuideType] = useState<number>(1)
  const [formData, setFormData] = useState<FormData>({
    date_guide: new Date().toISOString().split('T')[0],
    number_guide: "",
    provider_id: ""
  })
  const [refreshKey, setRefreshKey] = useState(0)
  const { providersActives } = useProvidersActives(establishmentId)
  const [searchQuery, setSearchQuery] = useState("")
  
  // Estados para el ticket
  const [selectedGuide, setSelectedGuide] = useState<Guide | null>(null)
  const [isTicketOpen, setIsTicketOpen] = useState(false)

  useEffect(() => {
    const loadGuides = async () => {
      try {
        setIsLoading(true)
        const response = await getGuidesByEstablishment(establishmentId)
        if (response.status && response.data) {
          setGuides(response.data)
        }
      } catch (error: any) {
        customToast.error({
          title: "Error al cargar guías",
          description: error.message || "No se pudieron cargar las guías."
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadGuides()
  }, [establishmentId, refreshKey])

  const handleCreateGuide = async () => {
    if (!formData.date_guide || !formData.number_guide || !formData.provider_id) {
      customToast.error({
        title: "Error",
        description: "Por favor completa todos los campos obligatorios."
      })
      return
    }

    try {
      const payload = {
        establishmentId,
        userId,
        date_guide: formData.date_guide,
        type_guide: guideType,
        number_guide: formData.number_guide,
        provider_id: formData.provider_id
      }

      const response = await createGuide(payload)

      if (response.status) {
        setFormData({
          date_guide: new Date().toISOString().split('T')[0],
          number_guide: "",
          provider_id: ""
        })
        setIsCreateModalOpen(false)
        setRefreshKey(k => k + 1)

        customToast.success({
          title: "Guía creada",
          description: `La guía de ${guideType === 1 ? 'ingreso' : 'salida'} fue creada correctamente.`
        })
      }
    } catch (error: any) {
      customToast.error({
        title: "Error",
        description: error.message || "No se pudo crear la guía."
      })
    }
  }

  const handlePrintGuide = (guide: Guide) => {
    setSelectedGuide(guide)
    setIsTicketOpen(true)
  }

  const handleViewGuideDetails = (guideId: string) => {
    router.push(`/admin/${companyId}/kardex/${guideId}`)
  }

  const filteredProviders = providersActives.filter(
    (provider: any) =>
      provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      provider.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      provider.phone?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getTypeIcon = (type: number) => {
    return type === 1 ? (
      <ArrowDown className="h-4 w-4 text-green-600" />
    ) : (
      <ArrowUp className="h-4 w-4 text-red-600" />
    )
  }

  const getTypeLabel = (type: number) => {
    return type === 1 ? "Ingreso" : "Salida"
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Cargando guías...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Guías de Movimiento</h2>
          <p className="text-sm text-gray-500">Total: {guides.length} guías</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => setIsCreateModalOpen(true)} 
            className="gap-2 bg-black hover:bg-gray-800 text-white h-12"
          >
            <Plus className="h-4 w-4" />
            Nueva Guía
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-gray-900">Tipo</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-900">Fecha</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-900">Número Guía</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-900">Proveedor</th>
                <th className="px-6 py-3 text-left font-semibold text-gray-900">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {guides.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No hay guías registradas
                  </td>
                </tr>
              ) : (
                guides.map((guide) => (
                  <tr key={guide.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(guide.type_guide)}
                        <span className="capitalize text-gray-700">{getTypeLabel(guide.type_guide)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{guide.date_guide}</td>
                    <td className="px-6 py-4 font-semibold text-gray-900">{guide.number_guide}</td>
                    <td className="px-6 py-4 text-gray-600">{guide.provider.name}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="gap-1 hover:bg-blue-50"
                          onClick={() => handleViewGuideDetails(guide.id)}
                          title="Ver detalles y gestionar items"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="gap-1 hover:bg-gray-100"
                          onClick={() => handlePrintGuide(guide)}
                          title="Imprimir guía"
                        >
                          <Printer className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Crear Guía */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Crear Nueva Guía</DialogTitle>
            <DialogDescription>
              Selecciona el tipo de guía y completa la información
            </DialogDescription>
          </DialogHeader>

          <Tabs value={String(guideType)} onValueChange={(v) => setGuideType(Number(v))}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="1">Guía de Ingreso</TabsTrigger>
              <TabsTrigger value="2">Guía de Salida</TabsTrigger>
            </TabsList>

            <TabsContent value="1" className="space-y-4 mt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Fecha *</Label>
                  <Input 
                    type="date"
                    value={formData.date_guide}
                    onChange={(e) => setFormData({...formData, date_guide: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Número de Guía *</Label>
                  <Input 
                    placeholder="Ej: 00001"
                    value={formData.number_guide}
                    onChange={(e) => setFormData({...formData, number_guide: e.target.value})}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Proveedor *</Label>
                  <Select 
                    value={formData.provider_id} 
                    onValueChange={(v) => setFormData({...formData, provider_id: v})}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Seleccionar proveedor" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredProviders.length === 0 ? (
                        <SelectItem value="no-providers" disabled>
                          No hay proveedores activos
                        </SelectItem>
                      ) : (
                        filteredProviders.map((provider: any) => (
                          <SelectItem key={provider.id} value={provider.id}>
                            {provider.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="2" className="space-y-4 mt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Fecha *</Label>
                  <Input 
                    type="date"
                    value={formData.date_guide}
                    onChange={(e) => setFormData({...formData, date_guide: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Número de Guía *</Label>
                  <Input 
                    placeholder="Ej: 00002"
                    value={formData.number_guide}
                    onChange={(e) => setFormData({...formData, number_guide: e.target.value})}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Proveedor *</Label>
                  <Select 
                    value={formData.provider_id} 
                    onValueChange={(v) => setFormData({...formData, provider_id: v})}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Seleccionar proveedor" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredProviders.length === 0 ? (
                        <SelectItem value="no-providers" disabled>
                          No hay proveedores activos
                        </SelectItem>
                      ) : (
                        filteredProviders.map((provider: any) => (
                          <SelectItem key={provider.id} value={provider.id}>
                            {provider.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateGuide} className="bg-black hover:bg-gray-800 text-white">
              Crear guía
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal del Ticket */}
      <GuideTicket 
        guide={selectedGuide}
        isOpen={isTicketOpen}
        onClose={() => setIsTicketOpen(false)}
      />
    </div>
  )
}