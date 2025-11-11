"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { CirclePlus, Download, MoreHorizontal, Plus, Search } from "lucide-react"
import { useState } from "react"
import { customToast } from "@/components/ui/custom-toast"
import Image from "next/image"
import { Skeleton } from "@/components/ui/skeleton"
import { useCategoryProducts } from "@/hooks/use-category-products"
import {
  CreateCategoryProductModal,
  DeleteCategoryModal,
  EditCategoryModal,
} from "./CategoryProductModal"
import {
  createCategoryProduct,
  deleteCategoryProduct,
  updateCategoryProduct,
} from "@/services/category-products/categoryProducts"

type CategoryProduct = {
  id: string
  name: string
  description: string
  status: number
}

type CategoryProductPayload = {
  name: string
  description: string
  status: number
  establishment_id?: string
}

interface CategoryProductListProps {
  companyId: string
  establishmentId?: string
}

export default function CategoryProductList({
  companyId,
  establishmentId,
}: CategoryProductListProps) {
  const [refreshKey, setRefreshKey] = useState(0)

  const {
    categoryProducts,
    isLoading,
    error,
  } = useCategoryProducts(companyId, establishmentId, refreshKey)

  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryProduct | null>(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  const filteredCategories = categoryProducts.filter((category: CategoryProduct) =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCreateCategory = async (data: CategoryProductPayload) => {
    try {
      await createCategoryProduct(data)
      customToast.success({
        title: "Categoría creada",
        description:
          "La categoría de producto fue creada correctamente.",
      })
      setRefreshKey((k) => k + 1)
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Ocurrió un error al crear la categoría."
      customToast.error({ title: "Error", description: message })
    }
  }

  const handleEditCategory = async (data: CategoryProductPayload) => {
    if (!selectedCategory) return
    try {
      await updateCategoryProduct(selectedCategory.id, data)
      customToast.success({
        title: "Categoría actualizada",
        description: "La categoría fue actualizada correctamente.",
      })
      setRefreshKey((k) => k + 1)
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Ocurrió un error al actualizar la categoría."
      customToast.error({ title: "Error", description: message })
    }
  }

  // onDelete recibe el id desde DeleteCategoryModal
  const handleDeleteCategory = async (id: string) => {
    try {
      await deleteCategoryProduct(id)
      customToast.success({
        title: "Categoría eliminada",
        description: "La categoría fue eliminada correctamente.",
      })
      setRefreshKey((k) => k + 1)
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Ocurrió un error al eliminar la categoría."
      customToast.error({ title: "Error", description: message })
    }
  }

  return (
    <>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">
            Categorías de productos
          </h1>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="outline"
            className="flex items-center space-x-2 h-12 px-6"
          >
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </Button>
          <Button
            className="flex items-center gap-2 bg-black text-white font-bold rounded-lg h-12 px-6 text-base transition-colors"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <CirclePlus className="w-4 h-4" />
            <span>Crear categoría</span>
          </Button>
        </div>
      </div>

      <div className="max-w-full mx-auto p-6 bg-white min-h-screen">
        {/* Buscador */}
        <div className="flex justify-end items-center mb-6">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar categoría"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-12 pl-10 pr-10 py-2 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600 border-0"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-700 hover:text-gray-900 focus:outline-none"
                tabIndex={-1}
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Error de carga */}
        {error && (
          <div className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
            Error al cargar categorías: {error}
          </div>
        )}

        <div className="p-0">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100"
                >
                  <Skeleton className="w-12 h-12 rounded" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/3 rounded" />
                    <Skeleton className="h-4 w-1/4 rounded" />
                  </div>
                  <Skeleton className="h-8 w-20 rounded" />
                </div>
              ))}
            </div>
          ) : filteredCategories.length === 0 ? (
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
                {searchTerm
                  ? "No se encontraron categorías de productos"
                  : "No tienes categorías de productos aún"}
              </h3>
              <p className="text-gray-600 text-center mb-8 max-w-md">
                {searchTerm
                  ? "No se encontraron categorías de productos que coincidan con tu búsqueda. Intenta con otros términos."
                  : "Comienza creando tu primera categoría de producto para organizar mejor tu catálogo."}
              </p>
              {!searchTerm && (
                <Button
                  className="flex items-center space-x-2"
                  onClick={() => setIsCreateModalOpen(true)}
                >
                  <Plus className="w-4 h-4" />
                  <span>Crear mi primera categoría</span>
                </Button>
              )}
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-4" />
                    <TableHead className="text-black font-semibold">
                      Nombre
                    </TableHead>
                    <TableHead className="text-black font-semibold">
                      Descripción
                    </TableHead>
                    <TableHead className="text-black font-semibold">
                      Estado
                    </TableHead>
                    <TableHead className="w-4" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCategories.map((category: CategoryProduct) => (
                    <TableRow
                      key={category.id}
                      className="bg-gray-50 rounded-xl shadow-sm my-2 align-middle"
                    >
                      <TableCell className="px-4 py-4">
                        <input
                          type="checkbox"
                          className="w-5 h-5 rounded border-gray-300"
                        />
                      </TableCell>
                      <TableCell className="px-4 py-4 font-medium text-gray-900">
                        {category.name}
                      </TableCell>
                      <TableCell className="font-medium text-gray-900">
                        {category.description}
                      </TableCell>
                      <TableCell className="px-4 py-4">
                        {category.status === 1 ? (
                          <Badge className="bg-green-100 text-green-600 border-green-100 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-green-600 inline-block" />
                            Activo
                          </Badge>
                        ) : (
                          <Badge className="bg-red-200 text-red-600 border-red-200 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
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
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedCategory(category)
                                setIsEditModalOpen(true)
                              }}
                            >
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-600 hover:text-red-500"
                              onClick={() => {
                                setSelectedCategory(category)
                                setIsDeleteModalOpen(true)
                              }}
                            >
                              Eliminar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="flex justify-between items-center p-6">
                <span className="text-sm text-gray-700">
                  Página 1 de 10
                </span>
                <div className="flex space-x-2">
                  <Button
                    className="h-12 px-6 rounded-lg border border-gray-200 bg-white text-gray-700 font-semibold transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-100"
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    disabled={currentPage === 1}
                  >
                    Anterior
                  </Button>
                  <Button
                    className="h-12 px-6 rounded-lg border border-gray-200 bg-white text-gray-500 font-semibold hover:bg-gray-200 transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-100"
                    onClick={() =>
                      setCurrentPage((page) => page + 1)
                    }
                    disabled={currentPage === 1}
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modales */}
        <CreateCategoryProductModal
          open={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onCreate={handleCreateCategory}
          establishmentId={establishmentId}
        />

        <EditCategoryModal
          open={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onEdit={handleEditCategory}
          category={selectedCategory || { id: "", name: "", description: "", status: 1 }}
          establishmentId={establishmentId}
        />

        <DeleteCategoryModal
          open={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onDelete={handleDeleteCategory}
          category={selectedCategory}
        />
      </div>
    </>
  )
}

// (Si no necesitas re-exportar los modales desde aquí, puedes borrar esto)
export { CreateCategoryProductModal, EditCategoryModal, DeleteCategoryModal }
