"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Download, MoreHorizontal, CirclePlus } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"

import { customToast } from "@/components/ui/custom-toast"
import { Empty } from "@/components/icons/Empty"
import { createLocal } from "@/services/locales/localService"
import { useLocales } from "@/hooks/use-local-event"
import { CreateLocalModal } from "./LocalModal"

export default function ListLocal({ companyId, establishmentId }: { companyId: string; establishmentId?: string }) {
  const [refreshKey, setRefreshKey] = useState(0)
  const { local, isLoading, error } = useLocales(establishmentId, refreshKey)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  const handleCreateLocal = async (data: any) => {
    try {
      await createLocal(data)
      customToast.success({ title: "Local creado", description: "El local fue creado correctamente." })
      setRefreshKey((k) => k + 1)
    } catch (err: any) {
      customToast.error({ title: "Error", description: err.message })
    }
  }

  return (
    <>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Locales para eventos</h1>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" className="flex items-center space-x-2 h-12 px-6 bg-transparent">
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </Button>
          <Button
            className="flex items-center gap-2 bg-black text-white font-bold rounded-lg h-12 px-6 text-base transition-colors"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <CirclePlus className="h-16 w-16" />
            Crear local
          </Button>
        </div>
      </div>
      <div className="max-w-full mx-auto p-6 bg-white min-h-screen rounded-xl">
        {/* Search and Filters */}
        <div className="flex justify-end items-center mb-6">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar local"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-10 pr-10 py-2 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-black border-0"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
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

        <div>
          <div className="p-0">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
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
            ) : local.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-6">
                <div className="flex items-center justify-center mb-6">
                  <Empty />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {searchTerm ? "No se encontraron locales" : "No tienes locales aún"}
                </h3>
                <p className="text-gray-600 text-center mb-8 max-w-md">
                  {searchTerm
                    ? "No se encontraron locales que coincidan con tu búsqueda. Intenta con otros términos."
                    : "Comienza creando tu primer local. Es fácil y rápido."}
                </p>
                {!searchTerm && (
                  <Button
                    className="flex items-center space-x-2 rounded-lg h-12 px-6 "
                    onClick={() => setIsCreateModalOpen(true)}
                  >
                    <CirclePlus className="w-4 h-4" />
                    <span className="font-bold text-white">Crear mi primer local</span>
                  </Button>
                )}
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-black font-semibold">Nombres</TableHead>
                      <TableHead className="text-black font-semibold">Descripción</TableHead>
                      <TableHead className="text-black font-semibold">Capacidad</TableHead>
                      <TableHead className="text-black font-semibold">Dirección</TableHead>
                      <TableHead className="text-black font-semibold">Referencia</TableHead>
                      <TableHead className="text-black font-semibold">Precio</TableHead>
                      <TableHead className="text-black font-semibold">Caracteristicas</TableHead>
                      <TableHead className="text-black font-semibold">Estado</TableHead>
                      <TableHead className="w-4"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {local.map((local: any) => (
                      <TableRow key={local.id} className="bg-gray-50 rounded-xl shadow-sm my-2 align-middle">
                        <TableCell className="font-medium text-gray-900">{local.name}</TableCell>
                        <TableCell className="font-medium text-gray-900">{local.description}</TableCell>
                        <TableCell className="font-medium text-gray-900">{local.capacity}</TableCell>
                        <TableCell className="font-medium text-gray-900">{local.ubication}</TableCell>
                        <TableCell className="font-medium text-gray-900">{local.reference}</TableCell>
                        <TableCell className="font-medium text-gray-900">{local.price_aprox}</TableCell>
                        <TableCell className="font-medium text-gray-900">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {local.characteristics && local.characteristics.length > 0 ? (
                              typeof local.characteristics === "string" ? (
                                local.characteristics.split(",").map((char: string, index: number) => (
                                  <Badge
                                    key={index}
                                    variant="secondary"
                                    className="text-xs bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                                  >
                                    {char.trim()}
                                  </Badge>
                                ))
                              ) : (
                                local.characteristics.map((char: string, index: number) => (
                                  <Badge
                                    key={index}
                                    variant="secondary"
                                    className="text-xs bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                                  >
                                    {char}
                                  </Badge>
                                ))
                              )
                            ) : (
                              <span className="text-gray-400 text-sm">Sin características</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {local.status === 1 ? (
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

                        <TableCell className="px-4 py-4">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedUser(local)
                                  setIsEditModalOpen(true)
                                }}
                              >
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => {
                                  setSelectedUser(local)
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
                  <span className="text-sm text-gray-700">Página 1 de 10</span>
                  <div className="flex space-x-2">
                    <Button
                      className="h-12 px-6 rounded-lg border border-gray-200 bg-white text-gray-700 font-semibold transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-100"
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                    >
                      Anterior
                    </Button>
                    <Button
                      className="h-12 px-6 rounded-lg border border-gray-200 bg-white text-gray-500 font-semibold hover:bg-gray-200 transition-colors disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-100"
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === 1}
                    >
                      Siguiente
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <CreateLocalModal
          open={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onCreate={handleCreateLocal}
          companyId={companyId}
          establishmentId={establishmentId}
        />
      </div>
    </>
  )
}
