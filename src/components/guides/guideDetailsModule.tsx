"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Plus, Trash2, Package, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { customToast } from "@/components/ui/custom-toast"
import { useProducts } from "@/hooks/use-products"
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
import { useWarehouses } from "@/hooks/use-warehouses"
import { getGuideDetails, saveGuideDetails } from "@/services/guides/guidesService"

interface GuideDetailsModuleProps {
  companyId: string
  establishmentId: string
  guideId: string
  userId: string
}

interface GuideItem {
  id: string
  productId: string
  productName: string
  warehouseId: string
  warehouseName: string
  quantity: number
  cost: number
  date: string
}

interface ItemFormData {
  productId: string
  warehouseId: string
  quantity: string
  cost: string
  date: string
}

interface GuideDetailPayload {
  establishmentId: string
  userId: string
  date: string
  quantity: number
  cost: number
  product_id: string
  warehouse_id: string
}

export function GuideDetailsModule({ companyId, establishmentId, guideId, userId }: GuideDetailsModuleProps) {
  const router = useRouter()
  const [guideData, setGuideData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAddingItem, setIsAddingItem] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [items, setItems] = useState<GuideItem[]>([])
  const [refreshKey, setRefreshKey] = useState(0)
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null)
    
  const { products, isLoading: isLoadingProducts } = useProducts("companyId", establishmentId, refreshKey)
  const { warehouses, isLoading: isLoadingWarehouses } = useWarehouses(establishmentId)
  
  const [formData, setFormData] = useState<ItemFormData>({
    productId: "",
    warehouseId: "",
    quantity: "",
    cost: "",
    date: new Date().toISOString().split('T')[0]
  })

  const isDataReady = !isLoadingProducts && !isLoadingWarehouses && !isLoading

  const loadGuideDetails = async () => {
    try {
      setIsLoading(true)
      const response = await getGuideDetails(guideId)
      const guide = response.data[0]
      setGuideData(guide)
      
      // Cargar los detalles existentes si los hay
      if (guide.GuidesDetails && guide.GuidesDetails.length > 0) {
        const existingItems: GuideItem[] = guide.GuidesDetails.map((detail: any, index: number) => ({
          id: detail.id || `temp-${index}`, // Usar el ID real del backend o temporal
          productId: detail.product_id || "",
          productName: detail.product?.name || "Sin nombre",
          warehouseId: detail.warehouse_id || "",
          warehouseName: detail.warehouse?.name || "Sin nombre",
          quantity: detail.quantity || 0,
          cost: parseFloat(detail.cost) || 0,
          date: detail.date || ""
        }))
        setItems(existingItems)
      } else {
        setItems([])
      }
    } catch (error: any) {
      customToast.error({
        title: "Error",
        description: error.message || "No se pudieron cargar los detalles."
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadGuideDetails()
  }, [guideId])

  const handleAddItem = async () => {
    if (!formData.productId || !formData.warehouseId || !formData.quantity || !formData.cost) {
      customToast.error({
        title: "Error",
        description: "Por favor completa todos los campos."
      })
      return
    }

    const product = products.find((p: any) => p.id === formData.productId) as any
    const warehouse = warehouses.find((w: any) => w.id === formData.warehouseId) as any

    if (!product || !warehouse) {
      customToast.error({
        title: "Error",
        description: "Ocurrió un error, vuelve a intentarlo."
      })
      return
    }

    try {
      setIsAddingItem(true)

      // Preparar el payload para enviar al backend
      const payload: GuideDetailPayload[] = [{
        establishmentId,
        userId,
        date: formData.date,
        quantity: Number(formData.quantity),
        cost: Number(formData.cost),
        product_id: formData.productId,
        warehouse_id: formData.warehouseId
      }]

      // Guardar en el backend inmediatamente
      await saveGuideDetails(guideId, payload)

      // Recargar los detalles para obtener el ID real del backend
      await loadGuideDetails()

      // Limpiar el formulario
      setFormData({
        productId: "",
        warehouseId: "",
        quantity: "",
        cost: "",
        date: new Date().toISOString().split('T')[0]
      })
      
      setIsModalOpen(false)

      customToast.success({
        title: "Item agregado",
        description: "El item fue guardado correctamente."
      })
    } catch (error: any) {
      customToast.error({
        title: "Error al agregar",
        description: error.message || "No se pudo agregar el item."
      })
    } finally {
      setIsAddingItem(false)
    }
  }

  const handleRemoveItem = async (id: string) => {
    try {
      setDeletingItemId(id)
      
      // Eliminar del backend
      // await deleteGuideDetail(id)
      
      // Actualizar el estado local
      setItems(items.filter(item => item.id !== id))
      
      customToast.success({
        title: "Item eliminado",
        description: "El item fue eliminado correctamente."
      })
    } catch (error: any) {
      customToast.error({
        title: "Error al eliminar",
        description: error.message || "No se pudo eliminar el item."
      })
    } finally {
      setDeletingItemId(null)
    }
  }

  const handleBack = () => {
    router.push(`/admin/${companyId}/kardex`)
  }

  const getTotalQuantity = () => items.reduce((sum, item) => sum + item.quantity, 0)
  const getTotalCost = () => items.reduce((sum, item) => sum + (item.quantity * item.cost), 0)

  if (!isDataReady) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        <div className="text-center">
          <p className="text-gray-500 font-medium">Cargando información...</p>
          <p className="text-sm text-gray-400 mt-1">Cargando productos, almacenes y detalles...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={handleBack} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Volver
            </Button>
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">
                Guía #{guideData?.number_guide}
              </h2>
              <p className="text-sm text-gray-500">
                {guideData?.type_guide === 1 ? "Ingreso" : "Salida"} • {guideData?.provider.name}
              </p>
            </div>
          </div>
          <Button 
            onClick={() => setIsModalOpen(true)} 
            className="gap-2 bg-black hover:bg-gray-800 text-white"
          >
            <Plus className="h-4 w-4" />
            Agregar Item
          </Button>
        </div>

        {/* Resumen */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Total Items</p>
            <p className="text-2xl font-semibold text-gray-900">{items.length}</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Total Cantidad</p>
            <p className="text-2xl font-semibold text-gray-900">{getTotalQuantity()}</p>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-sm text-gray-500">Costo Total</p>
            <p className="text-2xl font-semibold text-gray-900">S/ {getTotalCost().toFixed(2)}</p>
          </div>
        </div>

        {/* Tabla de items */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Producto</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Almacén</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Cantidad</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Costo Unit.</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Subtotal</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Fecha</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-900">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <Package className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                      <p className="text-gray-500">No hay items agregados</p>
                      <p className="text-sm text-gray-400 mt-1">
                        Haz clic en "Agregar Item" para comenzar
                      </p>
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">{item.productName}</td>
                      <td className="px-6 py-4 text-gray-600">{item.warehouseName}</td>
                      <td className="px-6 py-4 text-gray-900">{item.quantity}</td>
                      <td className="px-6 py-4 text-gray-900">S/ {item.cost.toFixed(2)}</td>
                      <td className="px-6 py-4 font-semibold text-gray-900">
                        S/ {(item.quantity * item.cost).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{item.date}</td>
                      <td className="px-6 py-4">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleRemoveItem(item.id)}
                          disabled={deletingItemId === item.id}
                          className="hover:bg-red-50 hover:text-red-600"
                        >
                          {deletingItemId === item.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Agregar Item */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Agregar Item a la Guía</DialogTitle>
              <DialogDescription>
                {guideData?.type_guide === 1 ? "Ingreso de stock" : "Salida de stock"}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Producto *</Label>
                  <Select 
                    value={formData.productId} 
                    onValueChange={(v) => setFormData({...formData, productId: v})}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Seleccionar producto" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.length === 0 ? (
                        <SelectItem value="no-products" disabled>
                          No hay productos disponibles
                        </SelectItem>
                      ) : (
                        products.map((product: any) => (
                          <SelectItem key={product.id} value={product.id}>
                            {product.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Almacén *</Label>
                  <Select 
                    value={formData.warehouseId} 
                    onValueChange={(v) => setFormData({...formData, warehouseId: v})}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Seleccionar almacén" />
                    </SelectTrigger>
                    <SelectContent>
                      {warehouses.length === 0 ? (
                        <SelectItem value="no-warehouses" disabled>
                          No hay almacenes disponibles
                        </SelectItem>
                      ) : (
                        warehouses.map((warehouse: any) => (
                          <SelectItem key={warehouse.id} value={warehouse.id}>
                            {warehouse.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Cantidad *</Label>
                  <Input 
                    type="number"
                    placeholder="0"
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Costo (S/) *</Label>
                  <Input 
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.cost}
                    onChange={(e) => setFormData({...formData, cost: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Fecha *</Label>
                  <Input 
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => setIsModalOpen(false)}
                disabled={isAddingItem}
              >
                Cancelar
              </Button>
              <Button 
                onClick={handleAddItem} 
                disabled={isAddingItem}
                className="gap-2 bg-black hover:bg-gray-800 text-white"
              >
                {isAddingItem ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Agregar y Guardar
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}