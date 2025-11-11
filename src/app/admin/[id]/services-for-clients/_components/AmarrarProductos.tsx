"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
// Importamos getLinkedProductsByService y el nuevo servicio de desvinculación
import { getProducts, getLinkedProductsByService, deleteProductServiceLink } from "@/services/products/productService"
import { useEffect, useState, useMemo } from "react"
import { Search } from "lucide-react"
import { customToast } from "@/components/ui/custom-toast"

interface Props {
  open: boolean
  onClose: () => void
  // Función para crear/vincular el producto
  onCreate: (data: { productId: string, serviceId: string, status: number }) => Promise<void>
  service: { id: string, name: string } | any // Aseguramos que 'service' tenga al menos id y name
  establishmentId: string
}

export default function AmarrarProductsModal({ open, onClose, onCreate, service, establishmentId }: Props) {
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [initialLinkedIds, setInitialLinkedIds] = useState<string[]>([]) 
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<any[]>([])
  const [submitting, setSubmitting] = useState(false)

  // 1. Efecto para Cargar TODOS los productos y los VINCULADOS
 useEffect(() => {
    if (open && establishmentId && service?.id) {
      setLoading(true)
      
      const fetchProducts = getProducts(establishmentId)
        .then((res) => res.data || res)
        .catch(() => [])

      // Llama al nuevo servicio para obtener IDs vinculados
      const fetchLinked = getLinkedProductsByService(service.id)
        .then((res: any) => { // El tipo 'res' ahora es 'any' (el objeto entero)
            // Primero accedemos a res.data, y luego mapeamos ese array.
            const linkedArray = res.data || [];
            return linkedArray.map((link: any) => link.productId || link.id) 
        })
        .catch(() => [])
      
      Promise.all([fetchProducts, fetchLinked])
        .then(([allProds, linkedIds]) => {
          setProducts(allProds)
          setInitialLinkedIds(linkedIds) 
          setSelectedProducts(linkedIds) 
        })
        .finally(() => setLoading(false))
    }
}, [open, establishmentId, service?.id])

  console.log(initialLinkedIds)

  // 2. Efecto para Resetear estados al cerrar el modal
  useEffect(() => {
    if (!open) {
      setSelectedProducts([])
      setInitialLinkedIds([])
      setSearchQuery("")
    }
  }, [open])

  // 3. Filtro de productos por búsqueda
  const filteredProducts = useMemo(() => {
    return products.filter((product) => product.name?.toLowerCase().includes(searchQuery.toLowerCase()))
  }, [products, searchQuery])

  // 4. Alternar selección
  const handleProductToggle = (productId: string) => {
    setSelectedProducts((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    )
  }

  // 5. Lógica de Guardado (Creación y Desvinculación)
  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const initialSet = new Set(initialLinkedIds)
      
      // 1. Productos a VINCULAR (Crear): Están seleccionados AHORA, pero NO estaban ANTES.
      const toCreate = selectedProducts.filter(id => !initialSet.has(id))

      // 2. Productos a DESVINCULAR (Eliminar): Estaban ANTES, pero NO están seleccionados AHORA.
      const toDelete = initialLinkedIds.filter(id => !selectedProducts.includes(id))
      
      // Crear promesas para Vincular
      const createPromises = toCreate.map(productId => 
        onCreate({
          productId,
          serviceId: service.id,
          status: 1,
        })
      )

      // Crear promesas para Desvincular
      // Usamos el nuevo servicio, asumiendo que tu backend puede borrar el vínculo 
      // con el productId y serviceId.
      const deletePromises = toDelete.map(productId => 
          deleteProductServiceLink(productId, service.id)
      )

      await Promise.all([...createPromises, ...deletePromises])
      
      onClose()
    } catch (error) {
      console.error("Error al guardar vínculos:", error)
      customToast.error({
        title: "Error",
        description: "Ocurrio un error, vuelve a intentarlo"
      })
      // Puedes añadir un toast o notificación aquí
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Vincular productos a {service?.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar productos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="max-h-96 overflow-y-auto rounded-lg border border-border bg-background">
            {loading ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">Cargando productos...</div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                {products.length === 0 ? "No hay productos disponibles" : "No se encontraron productos"}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors">
                    <Checkbox
                      id={product.id}
                      checked={selectedProducts.includes(product.id)}
                      onCheckedChange={() => handleProductToggle(product.id)}
                    />
                    <label
                      htmlFor={product.id}
                      className="flex-1 cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {product.name}
                    </label>
                    {product.price && (
                      // Asegúrate de que product.price sea un número o lo conviertes, si no, usa una cadena simple.
                      <span className="text-sm text-muted-foreground">S/ {typeof product.price === 'number' ? product.price.toFixed(2) : product.price}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}> 
              {/* Deshabilitamos solo con submitting, ya que la lógica de CREATE/DELETE maneja 0 seleccionados */}
              {submitting ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}