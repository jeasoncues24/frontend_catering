"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle, CheckCircle2, Circle, Download, MoreHorizontal, Plus, Search, Package, CirclePlus, Loader2 } from "lucide-react";
import { useState } from "react";
import { customToast } from "@/components/ui/custom-toast";
import Image from "next/image";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { createServiceS, deleteServiceS, updateServiceS } from "@/services/services-for-clients/serviceForClients";
import { CreateProductModal } from "./ProductsModal";
import { useProducts } from "@/hooks/use-products";
import { createProductService } from "@/services/products/productService";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useProvidersActives } from "@/hooks/use-providers";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

// Lista de colores de fondo para los badges
const badgeColors = [
    "bg-blue-100 text-blue-700 border-blue-200",
    "bg-green-100 text-green-700 border-green-200",
    "bg-yellow-100 text-yellow-700 border-yellow-200",
    "bg-purple-100 text-purple-700 border-purple-200",
    "bg-pink-100 text-pink-700 border-pink-200",
    "bg-indigo-100 text-indigo-700 border-indigo-200",
    "bg-orange-100 text-orange-700 border-orange-200",
    "bg-teal-100 text-teal-700 border-teal-200",
    "bg-red-100 text-red-700 border-red-200",
];

function getBadgeColor(name: string) {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % badgeColors.length;
    return badgeColors[index];
}

function formatFecha(fechaStr: string) {
    if (!fechaStr) return "";
    const fecha = new Date(fechaStr);
    return fecha.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

type Provider = {
        id: string;
        name: string;
        email?: string;
        phone?: string;
        imageUrl?: string;
        note?: string;
};

export default function ProductList({ companyId, establishmentId }: { companyId: string, establishmentId?: string }) {

    const [refreshKey, setRefreshKey] = useState(0);
    const { products, isLoading, error } = useProducts(companyId, establishmentId, refreshKey);
    
    const { providersActives } = useProvidersActives(establishmentId) as { providersActives: Provider[] };
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedService, setSelectedService] = useState<any>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [isProductSuppliersModal, setIsProductSuppliersModal] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("")
    const [selectedProviders, setSelectedProviders] = useState<Set<string>>(new Set([]))

    const handleToggleProvider = (providerId: string) => {
        setSelectedProviders((prev) => {
        const newSet = new Set(prev)
        if (newSet.has(providerId)) {
            newSet.delete(providerId)
        } else {
            newSet.add(providerId)
        }
        return newSet
        })
    }

    const handleSelectAll = () => {
        if (selectedProviders.size === filteredProviders.length) {
            setSelectedProviders(new Set())
        } else {
            setSelectedProviders(new Set(filteredProviders.map((p) => p.id)))
        }
    }

    // Filtrar proveedores por búsqueda
    const filteredProviders = providersActives.filter(
        (provider) =>
        provider.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        provider.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||  provider.phone?.toLocaleLowerCase().includes(searchQuery.toLocaleLowerCase()),
    )

    const filteredServices = products.filter((service: any) => service.name?.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleCreateService = async (data: any) => {
        try {
            await createProductService(data);
            customToast.success({ title: "Producto creado", description: "El producto fue creado correctamente." })
            setRefreshKey(k => k + 1)
        } catch (err: any) {
            customToast.error({ title: "Error", description: err.message })
        }
    }

    const handleDeleteService = async (service: any) => {
        try {
            await deleteServiceS(service.id)
            customToast.success({ title: "Producto eliminado", description: "El producto fue eliminado correctamente." })
            setRefreshKey(k => k + 1)
        } catch (err: any) {
            customToast.error({ title: "Error", description: err.message })
        }
    }

    const handleEditService = async (data: any) => {
        try {
            await updateServiceS(selectedService.id, data);
            customToast.success({ title: "Producto actualizado", description: "El producto fue actualizado correctamente." })
            setRefreshKey(k => k + 1)
        } catch (err: any) {
            console.log(err)
            customToast.error({ title: "Error", description: err.message })
        }
    }

    return (
        <>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">Productos</h1>
                </div>
                <div className="flex space-x-3">
                    <Button variant="outline" className="flex items-center space-x-2 h-12 px-6">
                        <Download className="w-4 h-4" />
                        <span>Exportar</span>
                    </Button>
                    <Button className="flex items-center gap-2 bg-black text-white font-bold rounded-lg h-12 px-6 text-base transition-colors" onClick={() => setIsCreateModalOpen(true)}>
                        <CirclePlus className="w-4 h-4" />
                        <span>Crear producto</span>
                    </Button>
                </div>
            </div>
            <div className="max-w-full mx-auto p-6 bg-white min-h-screen">

                <div className="flex justify-end items-center mb-6">
                    <div className="relative w-72">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Buscar producto"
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

                <div>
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
                        ) : filteredServices.length === 0 ? (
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
                                    {searchTerm ? "No se encontraron productos" : "No tienes productos aún"}
                                </h3>
                                <p className="text-gray-600 text-center mb-8 max-w-md">
                                    {searchTerm
                                        ? "No se encontraron productos que coincidan con tu búsqueda. Intenta con otros términos."
                                        : "Comienza creando tu primer producto para ofrecer a tus clientes. Es fácil y rápido."
                                    }
                                </p>
                                {!searchTerm && (
                                    <Button
                                        className="flex items-center space-x-2"
                                        onClick={() => setIsCreateModalOpen(true)}
                                    >
                                        <Plus className="w-4 h-4" />
                                        <span>Crear mi primer producto</span>
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-4"></TableHead>
                                            <TableHead className="text-black font-semibold">Nombre</TableHead>
                                            <TableHead className="text-black font-semibold">Color</TableHead>
                                            <TableHead className="text-black font-semibold">Tipo</TableHead>
                                            <TableHead className="text-black font-semibold">Precio</TableHead>
                                            <TableHead className="text-black font-semibold">Etiqueta</TableHead>
                                            <TableHead className="text-black font-semibold">¿Propio del catering?</TableHead>
                                            <TableHead className="text-black font-semibold">Categoria</TableHead>
                                            <TableHead className="text-black font-semibold">Estado</TableHead>
                                            <TableHead className="w-4"></TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredServices.map((service: any) => (
                                            <TableRow
                                                key={service.id}
                                                className="bg-gray-50 rounded-xl shadow-sm my-2 align-middle"
                                            >
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {service.image && (
                                                            <Image
                                                                src={`${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV?.replace(/\/$/, '')}/${service.image?.replace(/^\//, '')}`}
                                                                alt={service.name}
                                                                width={40}
                                                                height={40}
                                                                className="rounded object-cover border"
                                                                style={{ minWidth: 45, minHeight: 45, maxWidth: 45, maxHeight: 45 }}
                                                            />
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>{service.name}</TableCell>
                                                <TableCell>{service.color}</TableCell>
                                                <TableCell>{service.type}</TableCell>
                                                <TableCell>S/ {service.price.toFixed(2)}</TableCell>
                                                <TableCell>{service.label}</TableCell>
                                                <TableCell>
                                                    {service.is_Company === 1 ? (
                                                        <Badge className="bg-green-100 text-green-600 border-green-100 flex items-center gap-1">
                                                            Si
                                                        </Badge>
                                                    ) : (
                                                        <Badge className="bg-red-200 text-red-600 border-red-200 flex items-center gap-1">
                                                            No
                                                        </Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={getBadgeColor(service.category.name)}>
                                                        {service.category.name}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="px-4 py-4">
                                                    {service.status === 1 ? (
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
                                                            {
                                                                service.is_Company === 0 && (
                                                                    <DropdownMenuItem
                                                                        onClick={() => {
                                                                            setSelectedService(service);
                                                                            setIsProductSuppliersModal(true)
                                                                        }}
                                                                    >
                                                                        Asignar producto a proveedores
                                                                    </DropdownMenuItem>
                                                                )
                                                            }
                                                            <DropdownMenuItem
                                                                onClick={() => {
                                                                    setSelectedService(service);
                                                                    setIsSheetOpen(true);
                                                                }}
                                                            >
                                                                Ver
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => {
                                                                setSelectedService(service);
                                                                setIsEditModalOpen(true);
                                                            }}>Editar</DropdownMenuItem>
                                                            <DropdownMenuItem className="text-red-600" onClick={() => { setSelectedService(service); setIsDeleteModalOpen(true); }}>Eliminar</DropdownMenuItem>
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

                <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                    <SheetContent className="z-[9999]">
                        <SheetHeader>
                            <SheetTitle>{selectedService?.name}</SheetTitle>
                        </SheetHeader>
                        <Separator />
                        {selectedService && (

                            <div className="space-y-4 p-4">
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-xl font-semibold line-clamp-1">{selectedService?.id}</h2>
                                            <Badge variant="secondary" className="bg-green-100 text-green-500 hover:bg-green-100">
                                                <CheckCircle2 className="h-4 w-4" /> Aprobado
                                            </Badge>
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                            Creado el <span className="font-medium">{formatFecha(selectedService.createdAt)}</span>
                                        </div>
                                    </div>
                                </div>
                                <Separator />
                                <div className="space-y-3">
                                    <div className="space-y-2">
                                        <Label className="text-base font-medium">Servicio</Label>
                                        <div className="flex gap-3 p-3 bg-muted/30 rounded-lg">
                                            <div className="w-16 h-16 bg-gray-200 rounded-md flex items-center justify-center overflow-hidden">
                                                {selectedService.image && (
                                                    <Image
                                                        src={`${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV?.replace(/\/$/, '')}/${selectedService.image?.replace(/^\//, '')}`}
                                                        alt={selectedService.name}
                                                        width={200}
                                                        height={200}
                                                        className="rounded object-cover border"
                                                    />
                                                )}
                                            </div>
                                            <div className="flex-1 space-y-1">
                                                <h3 className="font-medium">{selectedService.name}</h3>
                                                <div className="text-sm text-muted-foreground space-y-0.5">
                                                    <div>{selectedService.category?.name} | Duración {selectedService.duration} hora(s)</div>
                                                    <div>S/ {selectedService.price.toFixed(2)}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Return Reason */}
                                <div className="space-y-3">
                                    <Label className="text-base font-medium">Imagen verificada</Label>
                                    <div className="p-3 bg-orange-50 border-l-4 border-orange-200 rounded-r-md">
                                        <p className="text-sm text-orange-400">La imagen se verifico correctamente.</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <Label className="text-base font-medium">Previsualización</Label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="relative aspect-square bg-muted rounded-lg overflow-hidden">
                                            <Image src={`${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV?.replace(/\/$/, '')}/${selectedService.image?.replace(/^\//, '')}`} alt={selectedService.name} fill className="object-cover" />
                                            <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                                                {selectedService.name}
                                            </div>
                                        </div>
                                        <div className="relative aspect-square bg-muted rounded-lg overflow-hidden">
                                            <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                                                <Image src={`${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV?.replace(/\/$/, '')}/${selectedService.image?.replace(/^\//, '')}`} alt={selectedService.name} fill className="object-cover" />
                                            </div>
                                            <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                                                {selectedService.name}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <Separator />

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-base font-medium">Estado</Label>
                                        <div className="flex items-center gap-2">
                                            <Label htmlFor="status" className="text-sm text-gray-500">
                                                {selectedService.status === 1 ? "Activo" : "Inactivo"}
                                            </Label>
                                            <Switch id="status" checked={selectedService.status} />
                                        </div>
                                    </div>
                                </div>

                            </div>
                        )}
                    </SheetContent>
                </Sheet>


                {/* MODAL PARA SABER QUE PROVEEDORES TIENEN ESE PRODUCTO */}
                <Dialog open={isProductSuppliersModal} onOpenChange={setIsProductSuppliersModal}>
                    <DialogContent className="sm:max-w-2xl w-full">
                        <DialogHeader>
                        <DialogTitle className="flex items-center justify-between gap-4">
                            <div className="flex flex-col">
                                <span className="text-lg font-semibold">Asignación de proveedores</span>
                            </div>
                        </DialogTitle>
                        <DialogDescription>
                            Selecciona los proveedores que pueden suministrar este producto. Esto te ayudará a identificar rápidamente
                            tus opciones de abastecimiento.
                        </DialogDescription>
                        </DialogHeader>

                        <Separator className="my-4" />

                        {/* Barra de búsqueda */}
                        <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Buscar proveedor por nombre o contacto..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9"
                        />
                        </div>

                        <div className="min-h-[300px]">
                        {error && (
                            <div className="p-4 rounded-md bg-destructive/10 text-destructive text-sm">
                            <strong>Error:</strong> {error}
                            </div>
                        )}

                        {isLoading && (
                            <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                            <span className="ml-3 text-sm text-muted-foreground">Cargando proveedores...</span>
                            </div>
                        )}

                        {!error && !isLoading && providersActives.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                            <p className="text-sm text-muted-foreground">No hay proveedores activos en esta sucursal.</p>
                            <p className="text-xs text-muted-foreground mt-2">
                                Agrega proveedores primero para poder asignarlos a productos.
                            </p>
                            </div>
                        )}

                        {!error && !isLoading && providersActives.length > 0 && (
                            <>
                            {/* Botón seleccionar todos */}
                            <div className="flex items-center justify-between mb-3">
                                {/* <Button variant="ghost" size="sm" onClick={handleSelectAll} className="text-xs">
                                {selectedProviders.size === filteredProviders.length ? "Deseleccionar todos" : "Seleccionar todos"}
                                </Button>
                                <span className="text-xs text-muted-foreground">
                                {filteredProviders.length} proveedor{filteredProviders.length !== 1 ? "es" : ""}
                                </span> */}
                            </div>

                            <ScrollArea className="h-[320px] pr-4">
                                {filteredProviders.length === 0 ? (
                                <div className="py-8 text-center text-sm text-muted-foreground">
                                    No se encontraron proveedores con "{searchQuery}"
                                </div>
                                ) : (
                                <div className="grid grid-cols-1 gap-3">
                                    {filteredProviders.map((provider) => {
                                    const isSelected = selectedProviders.has(provider.id)
                                    return (
                                        <Card
                                        key={provider.id}
                                        className={`transition-all cursor-pointer hover:border-primary/50 ${
                                            isSelected ? "border-primary bg-primary/5" : ""
                                        }`}
                                        onClick={() => handleToggleProvider(provider.id)}
                                        >
                                        <CardContent className="p-4">
                                            <div className="flex items-start gap-4">
                                            <Checkbox
                                                checked={isSelected}
                                                onCheckedChange={() => handleToggleProvider(provider.id)}
                                                onClick={(e) => e.stopPropagation()}
                                                className="mt-1"
                                            />

                                            <Avatar className="h-8 w-8 flex-shrink-0 bg-black">
                                                {provider.imageUrl ? (
                                                <AvatarImage src={provider.imageUrl || "/placeholder.svg"} alt={provider.name} />
                                                ) : (
                                                <AvatarFallback className="text-sm font-semibold">
                                                    {provider.name.charAt(0).toUpperCase()}
                                                </AvatarFallback>
                                                )}
                                            </Avatar>

                                            <div className="flex-1 min-w-0">
                                                <div className="font-medium text-sm">{provider.name}</div>
                                                {provider.email && (
                                                <div className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                                                    <span className="truncate">{provider.email} | {provider.phone}</span>
                                                </div>
                                                )}
                                                {provider.note && (
                                                <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{provider.note}</div>
                                                )}
                                            </div>
                                            </div>
                                        </CardContent>
                                        </Card>
                                    )
                                    })}
                                </div>
                                )}
                            </ScrollArea>
                            </>
                        )}
                        </div>

                        <DialogFooter className="mt-4 gap-2">
                        <Button variant="outline" onClick={() => setIsProductSuppliersModal(false)}>
                            Cancelar
                        </Button>
                        {/* <Button onClick={handleSave} disabled={isSaving || isLoading}> */}
                        <Button>
                            {/* {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} */}
                            Guardar asignación
                        </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <CreateProductModal
                    open={isCreateModalOpen}
                    onClose={() => setIsCreateModalOpen(false)}
                    onCreate={handleCreateService}
                    companyId={companyId}
                    establishmentId={establishmentId}
                />

                {/* <DeleteServiceModal
                    open={isDeleteModalOpen}
                    onClose={() => setIsDeleteModalOpen(false)}
                    onDelete={handleDeleteService}
                    service={selectedService}
                />

                <EditServiceModal
                    open={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    onEdit={handleEditService}
                    service={selectedService}
                    companyId={companyId}
                    establishmentId={establishmentId}
                /> */}
            </div>
        </>
    )
}