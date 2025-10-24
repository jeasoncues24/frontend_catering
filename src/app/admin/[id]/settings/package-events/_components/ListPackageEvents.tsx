"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Search,
  Download,
  MoreHorizontal,
  CirclePlus,
} from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"


import { customToast } from "@/components/ui/custom-toast"
import { Empty } from "@/components/icons/Empty"
import { useProviders } from "@/hooks/use-providers"
import { createProvider } from "@/services/providers/providerService"
import { CreatePackageEventModal } from "./PackageEventModal"
import { useActiveTypeEvent } from "@/hooks/use-type-events"
import { useLocalesActives } from "@/hooks/use-local-event"
import { createPackage } from "@/services/packages/packageProvider"
import { usePackage } from "@/hooks/use-package"
import { useRouter } from "next/navigation"



export default function ListPackageEvents({ companyId, establishmentId }: { companyId: string, establishmentId?: string }) {
  const [refreshKey, setRefreshKey] = useState(0)
  const { activeEvents, isLoading, error } = useActiveTypeEvent(establishmentId, refreshKey)
  const { packages } = usePackage(establishmentId || "", refreshKey)
  const { activesLocales } = useLocalesActives(establishmentId, refreshKey)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const router = useRouter()


  const handleCreatePackageEvent = async (data: any) => {
    try {
      await createPackage(data)
      customToast.success({ title: "Paquete creado", description: "El paquete fue creado correctamente." })
      setRefreshKey(k => k + 1)
    } catch (err: any) {
      customToast.error({ title: "Error", description: err.message })
    }
  }

  const handleEditPackage = async (data: any) => {
    try {
      // await updateUser(selectedUser.id, data)
      customToast.success({ title: "Paquete actualizado", description: "El paquete fue actualizado correctamente." })
      setRefreshKey(k => k + 1)
    } catch (err: any) {
      customToast.error({ title: "Error", description: err.message })
    }
  }

  const handleDeletePackage = async (pack: any) => {
    try {
      // await deleteUser(user.id)
      customToast.success({ title: "Paquete eliminado", description: "El paquete fue eliminado correctamente." })
      setRefreshKey(k => k + 1)
    } catch (err: any) {
      customToast.error({ title: "Error", description: err.message })
    }
  }

  const detailPackage = async ( pack: any ) => {
    try {
      const idPack = pack.id;
      let url = `/admin/${companyId}/settings/package-events/${idPack}`;
      // http://localhost:3000/admin/85bc8fd1-c7bb-490a-af81-a880dccf5558/package-events/4a9323be-1376-48c7-83f0-4157867aec7e
      router.replace(url)
    } catch ( err: any ) {
      customToast.error({ title: "Error", description: err.message });
    }
  }


  return (
    <>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Paquetes de eventos</h1>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" className="flex items-center space-x-2 h-12 px-6">
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </Button>
          <Button
            className="flex items-center gap-2 bg-black text-white font-bold rounded-lg h-12 px-6 text-base transition-colors"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <CirclePlus className="h-16 w-16"/>
            Crear paquetes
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
              placeholder="Buscar paquete"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-10 pr-10 py-2 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-black border-0"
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

        <div>
          <div className="p-0">
            {isLoading ? (
              <div className="space-y-4">
                {[1,2,3].map(i => (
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
            ) : packages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-6">
                <div className="flex items-center justify-center mb-6">
                  <Empty />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {searchTerm ? "No se encontraron paquetes" : "No tienes paquetes aún"}
                </h3>
                <p className="text-gray-600 text-center mb-8 max-w-md">
                  {searchTerm
                    ? "No se encontraron paquetes que coincidan con tu búsqueda. Intenta con otros términos."
                    : "Comienza creando tu primer paquete. Es fácil y rápido."
                  }
                </p>
                {!searchTerm && (
                  <Button
                    className="flex items-center space-x-2 rounded-lg h-12 px-6 "
                    onClick={() => setIsCreateModalOpen(true)}
                  >
                    <CirclePlus className="w-4 h-4" />
                    <span className="font-bold text-white">Crear mi primer paquete</span>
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
                      <TableHead className="text-black font-semibold">Precio por persona</TableHead>
                      <TableHead className="text-black font-semibold">Cantidad de personas</TableHead>
                      <TableHead className="text-black font-semibold">Total del paquete</TableHead>
                      <TableHead className="text-black font-semibold">Local</TableHead>
                      <TableHead className="text-black font-semibold">Evento</TableHead>
                      <TableHead className="text-black font-semibold">¿Cuenta con regalo?</TableHead>
                      <TableHead className="text-black font-semibold">Estado</TableHead>
                      <TableHead className="w-4"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {packages.map((pack: any) => (
                      <TableRow key={pack.id} className="bg-gray-50 rounded-xl shadow-sm my-2 align-middle">
                        <TableCell className="font-medium text-gray-900">{pack.name}</TableCell>
                        <TableCell className="font-medium text-gray-900">{pack.description}</TableCell>
                        <TableCell className="font-medium text-gray-900">{pack.price_person}</TableCell>
                        <TableCell className="font-medium text-gray-900">{pack.quantity_person}</TableCell>
                        <TableCell className="font-medium text-gray-900">{pack.total_package}</TableCell>
                        <TableCell className="font-medium text-gray-900">{pack.localEvent.name}</TableCell>
                        <TableCell className="font-medium text-gray-900">{pack.event.name}</TableCell>
                        <TableCell >
                          {pack.isGift === 1 ? (
                            <Badge className="bg-orange-100 text-orange-600 border-orange-100 flex items-center gap-1">
                              Si
                            </Badge>
                          )  : (
                            <Badge className="bg-red-200 text-red-600 border-red-200 flex items-center gap-1">
                              No
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell >
                          {pack.status === 1 ? (
                            <Badge className="bg-green-100 text-green-600 border-green-100 flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-green-600 inline-block"></span>
                              Activo
                            </Badge>
                          )  : (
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
                              {
                                pack.isDetail !== 1 && (
                                  <DropdownMenuItem onClick={() => { detailPackage(pack); }}>Detallar paquete</DropdownMenuItem>
                                )
                              }

                              {
                                pack.isDetail === 1 && (
                                  <DropdownMenuItem onClick={() => { detailPackage(pack); }}>Descargar proforma</DropdownMenuItem>
                                )
                              }
                              <DropdownMenuItem onClick={() => { setSelectedUser(pack); setIsEditModalOpen(true); }}>Editar</DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600" onClick={() => { setSelectedUser(pack); setIsDeleteModalOpen(true); }}>Eliminar</DropdownMenuItem>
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


        <CreatePackageEventModal 
          open={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onCreate={handleCreatePackageEvent}
          activeEvents={activeEvents}
          activesLocales={activesLocales}
          companyId={companyId}
          establishmentId={establishmentId}
        />

       
      </div>
    </>

  )
}

