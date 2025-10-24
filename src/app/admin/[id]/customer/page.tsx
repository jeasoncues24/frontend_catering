"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CirclePlus, Download, MoreHorizontal, Search } from "lucide-react"
import { useState } from "react"
import Image from "next/image"
import { Skeleton } from "@/components/ui/skeleton"

// Mock data
const mockClients = [
  {
    id: "1",
    name: "Sheyla Becerra",
    email: "sheyla@example.com",
    phone: "+51 987654321",
    city: "Lima",
    status: 1,
    totalSpent: 15000,
  },
  {
    id: "2",
    name: "Juan García",
    email: "juan@example.com",
    phone: "+51 987654322",
    city: "Arequipa",
    status: 1,
    totalSpent: 8500,
  },
  {
    id: "3",
    name: "María López",
    email: "maria@example.com",
    phone: "+51 987654323",
    city: "Cusco",
    status: 1,
    totalSpent: 12000,
  },
  {
    id: "4",
    name: "Carlos Rodríguez",
    email: "carlos@example.com",
    phone: "+51 987654324",
    city: "Lima",
    status: 0,
    totalSpent: 5000,
  },
]

export default function ClientsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(false)

  const filteredClients = mockClients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <>
      <div className="flex justify-between items-start mb-6 px-6 pt-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Clientes</h1>
          <p className="text-gray-600">Gestiona tu base de clientes</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" className="flex items-center space-x-2 h-12 px-6 bg-transparent">
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </Button>
          <Button className="flex items-center gap-2 bg-black text-white font-bold rounded-lg h-12 px-6 text-base hover:bg-gray-800">
            <CirclePlus className="w-5 h-5" />
            <span>Nuevo cliente</span>
          </Button>
        </div>
      </div>

      <div className="max-w-full p-6 bg-white">
        <div className="flex justify-end items-center mb-6">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar cliente"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-12 pl-10 pr-10 py-2 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600 border-0"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-700 hover:text-gray-900"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100">
                <Skeleton className="w-12 h-12 rounded" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3 rounded" />
                  <Skeleton className="h-4 w-1/4 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredClients.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6">
            <Image src="/abstract-geometric-shapes.png" alt="empty" height={200} width={200} />
            <h3 className="text-xl font-semibold text-gray-900 mb-2 mt-4">No se encontraron clientes</h3>
            <p className="text-gray-600 text-center mb-8 max-w-md">
              {searchTerm ? "No hay clientes que coincidan con tu búsqueda." : "Comienza agregando tu primer cliente."}
            </p>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-4"></TableHead>
                  <TableHead className="text-black font-semibold">Nombre</TableHead>
                  <TableHead className="text-black font-semibold">Email</TableHead>
                  <TableHead className="text-black font-semibold">Teléfono</TableHead>
                  <TableHead className="text-black font-semibold">Ciudad</TableHead>
                  <TableHead className="text-black font-semibold">Total gastado</TableHead>
                  <TableHead className="text-black font-semibold">Estado</TableHead>
                  <TableHead className="w-4"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.map((client) => (
                  <TableRow key={client.id} className="bg-gray-50 rounded-xl shadow-sm my-2">
                    <TableCell className="px-4 py-4">
                      <input type="checkbox" className="w-5 h-5 rounded border-gray-300" />
                    </TableCell>
                    <TableCell className="px-4 py-4 font-medium text-gray-900">{client.name}</TableCell>
                    <TableCell className="px-4 py-4 text-gray-700">{client.email}</TableCell>
                    <TableCell className="px-4 py-4 text-gray-700">{client.phone}</TableCell>
                    <TableCell className="px-4 py-4 text-gray-700">{client.city}</TableCell>
                    <TableCell className="px-4 py-4 font-semibold text-gray-900">
                      S/ {client.totalSpent.toLocaleString()}
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      {client.status === 1 ? (
                        <Badge className="bg-green-100 text-green-600 border-green-100">
                          <span className="w-2 h-2 rounded-full bg-green-600 inline-block mr-1"></span>
                          Activo
                        </Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-600 border-red-100">
                          <span className="w-2 h-2 rounded-full bg-red-600 inline-block mr-1"></span>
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
                          <DropdownMenuItem>Ver detalles</DropdownMenuItem>
                          <DropdownMenuItem>Editar</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">Eliminar</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="flex justify-between items-center p-6">
              <span className="text-sm text-gray-700">Página 1 de 1</span>
              <div className="flex space-x-2">
                <Button
                  className="h-12 px-6 rounded-lg border border-gray-200 bg-white text-gray-700 font-semibold"
                  disabled
                >
                  Anterior
                </Button>
                <Button
                  className="h-12 px-6 rounded-lg border border-gray-200 bg-white text-gray-700 font-semibold"
                  disabled
                >
                  Siguiente
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}
