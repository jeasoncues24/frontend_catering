// hooks/useEventLogistics.ts
import { customToast } from '@/components/ui/custom-toast'
import { assignProductToEvent, getEventInventory, updateProductInventory } from '@/services/logistic/logisticsService'
import { useState, useCallback, useEffect } from 'react'


export interface EventInventoryItem {
  id: string
  product: {
    id: string
    name: string
    category: {
      name: string
    }
  }
  quantity_required: number
  quantity_assigned: number
  warehouse?: {
    id: string
    name: string
  }
  status: number
  notes?: string
}

export const useEventLogistics = (agendaId: string) => {
  const [inventory, setInventory] = useState<EventInventoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadInventory = useCallback(async () => {
    console.log(agendaId)
    if (!agendaId) return
    
    setLoading(true)
    setError(null)
    try {
      const data = await getEventInventory(agendaId)
      setInventory(data)
    } catch (err: any) {
      const errorMessage = err.message || 'Error al cargar el inventario'
      setError(errorMessage)
      customToast.error({
        title: "Error",
        description: errorMessage
      })
    } finally {
      setLoading(false)
    }
  }, [agendaId])

  const updateQuantity = useCallback(async (
    inventoryId: string,
    quantityAssigned: number,
    warehouseId?: string,
    notes?: string
  ) => {
    setLoading(true)
    setError(null)
    try {
      await updateProductInventory(inventoryId, quantityAssigned, warehouseId, notes)
      await loadInventory()
      customToast.success({
        title: "Éxito",
        description: "Cantidad actualizada correctamente"
      })
      return true
    } catch (err: any) {
      const errorMessage = err.message || 'Error al actualizar la cantidad'
      setError(errorMessage)
      customToast.error({
        title: "Error",
        description: errorMessage,
      })
      return false
    } finally {
      setLoading(false)
    }
  }, [loadInventory])

  const assignProduct = useCallback(async (
    productId: string,
    quantity: number,
    warehouseId?: string
  ) => {
    setLoading(true)
    setError(null)
    try {
      await assignProductToEvent(agendaId, productId, quantity, warehouseId)
      await loadInventory()
      customToast.success({
        title: "Éxito",
        description: "Producto asignado correctamente"
      })
      return true
    } catch (err: any) {
      const errorMessage = err.message || 'Error al asignar el producto'
      setError(errorMessage)
      customToast.error({
        title: "Error",
        description: errorMessage,
      })
      return false
    } finally {
      setLoading(false)
    }
  }, [agendaId, loadInventory])

  const getInventoryStats = useCallback(() => {
    const total = inventory.length
    const completed = inventory.filter(item => item.status === 3).length
    const pending = inventory.filter(item => item.status === 1).length
    const partial = inventory.filter(item => item.status === 2).length

    return {
      total,
      completed,
      pending,
      partial,
      percentageComplete: total > 0 ? Math.round((completed / total) * 100) : 0
    }
  }, [inventory])

  useEffect(() => {
    loadInventory()
  }, [loadInventory])

  return {
    inventory,
    loading,
    error,
    loadInventory,
    updateQuantity,
    assignProduct,
    getInventoryStats
  }
}