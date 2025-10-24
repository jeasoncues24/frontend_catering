"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Plus, Edit2, Trash2, Search, Loader2, ListOrdered, ArrowUpDown } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

import { useStructureMenu } from "@/hooks/use-structure-menu"


export function MenuStructureModule({ establishmentId }: { establishmentId: string }) {

  const {
    structureMenu,
    loading,
    error,
    createStructureMenu,
    deleteStructureMenu,
    refreshStructureMenu
  } = useStructureMenu(establishmentId);

  const [searchTerm, setSearchTerm] = useState("")
  const [newStructure, setNewStructure] = useState({
    name: "",
    order: 0,
    status: 1
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const filteredStructures = structureMenu.filter((s) => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleAdd = async () => {
    if (!newStructure.name || !newStructure.order) {
      return;
    }

    setIsSubmitting(true);
    // const newItem: MenuStructure = {
    //   id: Date.now().toString(),
    //   name: newStructure.name,
    //   order: parseInt(newStructure.order),
    //   status: newStructure.status,
    //   establishment_id: establishmentId
    // };
    
    // setStructures([...structures, newItem]);
    // setNewStructure({ name: "", order: "", status: "active" });
    // setIsModalOpen(false);
    // setIsSubmitting(false);
    const result = await createStructureMenu({
      name: newStructure.name,
      order: newStructure.order,
      status: newStructure.status,
      establishmentId: establishmentId
    });

    if ( result ) {
      setNewStructure({ name: "", order: 0, status: 1})
      setIsModalOpen(false);
    }

    setIsSubmitting(false);
  }

  const handleDelete = (id: string) => {
    // if (window.confirm('¿Estás seguro de eliminar esta estructura?')) {
    //   setStructures(structures.filter((s) => s.id !== id));
    // }
  }

  const getStatusBadge = (status: number) => {
    if (status === 1) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 font-medium text-xs">
          Activo
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100 text-red-700 font-medium text-xs">
        Inactivo
      </span>
    );
  }

  return (
    <div className="space-y-6 p-4 max-w-full mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Estructura del Menú</h1>
            <p className="text-sm text-muted-foreground">Organiza las secciones de tu menú (Entradas, Sopas, Segundos, etc.)</p>
          </div>
        </div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button className="transition-all">
              <Plus className="w-4 h-4 mr-2" />
              Agregar
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                Crear Estructura de Menú
              </DialogTitle>
              <DialogDescription>
                Define una nueva sección para organizar los platos de tu menú.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-5 py-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">
                  Nombre de la Estructura
                </Label>
                <Input
                  id="name"
                  value={newStructure.name}
                  onChange={(e) => setNewStructure({ ...newStructure, name: e.target.value })}
                  disabled={isSubmitting}
                  className="h-11"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="order" className="text-sm font-medium">
                  Orden de Aparición
                </Label>
                <div className="relative">
                  <Input
                    id="order"
                    type="number"
                    value={newStructure.order}
                    onChange={(e) => setNewStructure({ ...newStructure, order: Number(e.target.value) })}
                    disabled={isSubmitting}
                    className="h-11"
                    min="1"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Define el orden en que aparecerá esta sección</p>
              </div>

             
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsModalOpen(false);
                  setNewStructure({ name: "", order: 0, status: 1 });
                }}
                disabled={isSubmitting}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button 
                onClick={handleAdd}
                disabled={isSubmitting || !newStructure.name || !newStructure.order}
                className="flex-1 text-white"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    Guardar
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-6 shadow-md border-border/50">
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Buscar estructura..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11 border-border/60 focus:border-primary transition-colors"
            />
          </div>
        </div>

        {filteredStructures.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
              <ListOrdered className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-lg font-medium text-foreground mb-1">No se encontraron estructuras</p>
            <p className="text-sm text-muted-foreground mb-4">
              {searchTerm ? "Intenta con otro término de búsqueda" : "Comienza creando tu primera estructura de menú"}
            </p>
            {!searchTerm && (
              <Button 
                onClick={() => setIsModalOpen(true)}
                variant="outline"
                className="mt-2"
              >
                <Plus className="w-4 h-4 mr-2" />
                Crear primera estructura
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border/50">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-muted/50 border-b border-border">
                    <th className="text-left py-4 px-6 font-semibold text-sm text-foreground">ID</th>
                    <th className="text-left py-4 px-6 font-semibold text-sm text-foreground">Nombre</th>
                    <th className="text-left py-4 px-6 font-semibold text-sm text-foreground">Orden</th>
                    <th className="text-left py-4 px-6 font-semibold text-sm text-foreground">Estado</th>
                    <th className="text-right py-4 px-6 font-semibold text-sm text-foreground">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStructures
                    .sort((a, b) => a.order - b.order)
                    .map((structure, index) => (
                      <tr 
                        key={structure.id} 
                        className={`border-b border-border/30 hover:bg-muted/30 transition-colors ${
                          index % 2 === 0 ? 'bg-background' : 'bg-muted/10'
                        }`}
                      >
                        <td className="py-4 px-6 text-sm text-muted-foreground font-mono">
                          #{structure.id}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <span className="text-foreground">{structure.name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-sm">
                            {structure.order}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          {getStatusBadge(structure.status)}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex gap-2 justify-end">
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-9 w-9 p-0 hover:bg-blue-100 hover:text-blue-600 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-9 w-9 p-0 hover:bg-red-100 hover:text-red-600 transition-colors"
                              onClick={() => handleDelete(structure.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}