"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Edit2, Trash2, Package, Download, Search, MoreHorizontal } from "lucide-react"
import { customToast } from "@/components/ui/custom-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import Image from "next/image"
import { useWarehouses } from "@/hooks/use-warehouses"
import { createWarehouse } from "@/services/warehouses/warehouseService"

interface WarehouseModuleProps {
  companyId: string
  establishmentId: string
}

export function WarehouseModule({ companyId, establishmentId }: WarehouseModuleProps) {
  const [refreshKey, setRefreshKey] = useState(0)
  const { warehouses, isLoading, error } = useWarehouses(establishmentId, refreshKey)
  
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [selectedWarehouse, setSelectedWarehouse] = useState<any>(null)
  const [formData, setFormData] = useState({ name: "", ubication: "", status: 1 })

  const filteredWarehouses = warehouses.filter((warehouse: any) => 
    warehouse.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    warehouse.ubication?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCreateWarehouse = async () => {
    if (formData.name && formData.ubication && formData.status) {
      try {
        await createWarehouse(formData, establishmentId)
        
        setFormData({ name: "", ubication: "", status: 1 })
        setIsCreateModalOpen(false)
        setRefreshKey(k => k + 1)
        
        customToast.success({
          title: "Almacén creado",
          description: "El almacén fue creado correctamente."
        })
      } catch (err: any) {
        customToast.error({
          title: "Error",
          description: err.message || "No se pudo crear el almacén."
        })
      }
    } else {
      customToast.error({
        title: "Error",
        description: "Por favor completa todos los campos."
      })
    }
  }

  const handleEditWarehouse = async () => {
    if (selectedWarehouse && formData.name && formData.ubication && formData.status) {
      try {
        // TODO: Llamar al servicio real
        // await updateWarehouse(selectedWarehouse.id, formData)
        
        setFormData({ name: "", ubication: "", status: 1 })
        setIsEditModalOpen(false)
        setSelectedWarehouse(null)
        setRefreshKey(k => k + 1)
        
        customToast.success({
          title: "Almacén actualizado",
          description: "El almacén fue actualizado correctamente."
        })
      } catch (err: any) {
        customToast.error({
          title: "Error",
          description: err.message || "No se pudo actualizar el almacén."
        })
      }
    }
  }

  const handleDeleteWarehouse = async () => {
    if (selectedWarehouse) {
      try {
        // TODO: Llamar al servicio real
        // await deleteWarehouse(selectedWarehouse.id)
        
        setIsDeleteModalOpen(false)
        setSelectedWarehouse(null)
        setRefreshKey(k => k + 1)
        
        customToast.success({
          title: "Almacén eliminado",
          description: "El almacén fue eliminado correctamente."
        })
      } catch (err: any) {
        customToast.error({
          title: "Error",
          description: err.message || "No se pudo eliminar el almacén."
        })
      }
    }
  }

  const openEditModal = (warehouse: any) => {
    setSelectedWarehouse(warehouse)
    setFormData({
      name: warehouse.name,
      ubication: warehouse.ubication,
      status: warehouse.status
    })
    setIsEditModalOpen(true)
  }

  const openDeleteModal = (warehouse: any) => {
    setSelectedWarehouse(warehouse)
    setIsDeleteModalOpen(true)
  }

  const getUsagePercent = (used: number, capacity: number) => {
    return (used / capacity) * 100
  }

  return (
    <>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Almacenes</h2>
          <p className="text-sm text-gray-500">Total: {warehouses.length} almacenes</p>
        </div>
        <div className="flex space-x-3">
          
          <Button 
            onClick={() => setIsCreateModalOpen(true)} 
            className="flex items-center gap-2 bg-black text-white font-bold rounded-lg h-12 px-6 text-base transition-colors hover:bg-gray-800"
          >
            <Plus className="w-4 h-4" />
            <span>Crear almacén</span>
          </Button>
        </div>
      </div>

      <div className="max-w-full mx-auto p-6 bg-white min-h-screen">
        <div className="flex justify-end items-center mb-6">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar almacén"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-12 pl-10 pr-10 py-2 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600 border-0"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-700 hover:text-gray-900 focus:outline-none"
                tabIndex={-1}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
        </div>

        <div className="p-0">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100">
                  <Skeleton className="w-12 h-12 rounded" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/3 rounded" />
                    <Skeleton className="h-4 w-1/4 rounded" />
                  </div>
                  <Skeleton className="h-8 w-20 rounded" />
                </div>
              ))}
            </div>
          ) : filteredWarehouses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-6">
              <div className="flex items-center justify-center mb-6">
                <Image
                  src="/images/empty.png"
                  alt="empty"
                  height={200}
                  width={200}
                />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {searchTerm ? "No se encontraron almacenes" : "No tienes almacenes aún"}
              </h3>
              <p className="text-gray-600 text-center mb-8 max-w-md">
                {searchTerm
                  ? "No se encontraron almacenes que coincidan con tu búsqueda. Intenta con otros términos."
                  : "Comienza creando tu primer almacén para gestionar tus productos. Es fácil y rápido."
                }
              </p>
              {!searchTerm && (
                <Button
                  className="flex items-center space-x-2"
                  onClick={() => setIsCreateModalOpen(true)}
                >
                  <Plus className="w-4 h-4" />
                  <span>Crear mi primer almacén</span>
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-black font-semibold">Nombre</TableHead>
                  <TableHead className="text-black font-semibold">Ubicación</TableHead>
                  <TableHead className="text-black font-semibold">Estado</TableHead>
                  <TableHead className="w-4"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWarehouses.map((warehouse: any) => {
                  const usagePercent = getUsagePercent(warehouse.used, warehouse.capacity)
                  return (
                    <TableRow
                      key={warehouse.id}
                      className="bg-gray-50 rounded-xl shadow-sm my-2 align-middle"
                    >
                      <TableCell className="font-medium text-gray-900">
                        {warehouse.name}
                      </TableCell>
                      <TableCell className="text-gray-600">
                        {warehouse.ubication}
                      </TableCell>
                    
                      <TableCell>
                        {warehouse.status === 1 ? (
                          <Badge className="bg-green-100 text-green-600 border-green-100 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-green-600 inline-block"></span>
                            Activo
                          </Badge>
                        ) : (
                          <Badge className="bg-red-200 text-red-600 border-red-200 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-red-500 inline-block"></span>
                            Inactivo
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditModal(warehouse)}>
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600" 
                              onClick={() => openDeleteModal(warehouse)}
                            >
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {/* Modal Crear */}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Crear nuevo almacén</DialogTitle>
            <DialogDescription>
              Completa los datos del nuevo almacén
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="create-name">Nombre *</Label>
              <Input
                id="create-name"
                placeholder="Ej: Almacén Central"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-ubication">Ubicación *</Label>
              <Input
                id="create-ubication"
                placeholder="Ej: Lima Centro"
                value={formData.ubication}
                onChange={(e) => setFormData({ ...formData, ubication: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateWarehouse} className="bg-black hover:bg-gray-800 text-white">
              Crear almacén
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Editar */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Almacén</DialogTitle>
            <DialogDescription>
              Actualiza la información del almacén
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nombre *</Label>
              <Input
                id="edit-name"
                placeholder="Ej: Almacén Central"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-ubication">Ubicación *</Label>
              <Input
                id="edit-ubication"
                placeholder="Ej: Lima Centro"
                value={formData.ubication}
                onChange={(e) => setFormData({ ...formData, ubication: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditWarehouse} className="bg-black hover:bg-gray-800 text-white">
              Actualizar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal Eliminar */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar almacén?</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer. El almacén "{selectedWarehouse?.name}" será eliminado permanentemente.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleDeleteWarehouse} 
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}