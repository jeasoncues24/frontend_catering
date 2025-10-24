"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import { Plus, Edit2, Trash2, Search, Loader2, UtensilsCrossed } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useBuildYourMenu } from "@/hooks/use-build-your-menu"
import { useStructureMenu } from "@/hooks/use-structure-menu"
import { useMenuTypes } from "@/hooks/useMenuTypes"
import { useProducts } from "@/hooks/use-products"


export default function MenuComponentsModule({ establishmentId }: { establishmentId: string }) {

  const { structureMenu } = useStructureMenu(establishmentId);
  const { menuTypes } = useMenuTypes(establishmentId);
  const { products } = useProducts('leon' ,establishmentId, 0);

  const activeStructureMenu = structureMenu.filter(item => item.status === 1);
  const activesProducts = products.filter((product: any) => product.status === 1 && product.category.name === 'Comida');

  const { 
    buildYourMenu,
    loading,
    error,
    createBuildYourMenu,
    updateBuildYourMenu,
    deleteBuildYourMenu,
    refreshBuildYourMenu,
  } = useBuildYourMenu(establishmentId);

  
  const [searchTerm, setSearchTerm] = useState("")
  const [newComponent, setNewComponent] = useState({
    type_component_menu_id: "",
    structure_menu_id: "",
    product_id: "",
    status: 1
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const filteredComponents = buildYourMenu.filter(
    (c) =>
      c.product_id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleAdd = async () => {
    if (!newComponent.type_component_menu_id || !newComponent.structure_menu_id || !newComponent.product_id) {
      return
    }

    setIsSubmitting(true)
    
    const result = await createBuildYourMenu({
      type_component_menu_id: newComponent.type_component_menu_id,
      structure_menu_id: newComponent.structure_menu_id,
      product_id: newComponent.product_id,
      status: 1,
      establishmentId: establishmentId,

    })

    if ( result ) {
      setNewComponent({
        type_component_menu_id: "",
        structure_menu_id: "",
        product_id: "",
        status: 1
      })
      setIsModalOpen(false)
    }
    
    setIsSubmitting(false)
  }



  return (
    <div className="space-y-6 p-4 max-w-full mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Componentes del Menú</h1>
            <p className="text-sm text-muted-foreground">Gestiona los platos disponibles para cada tipo de menú</p>
          </div>
        </div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogTrigger asChild>
            <Button className="transition-all">
              <Plus className="w-4 h-4 mr-2" />
              Agregar
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                Crear nuevo componente
              </DialogTitle>
              <DialogDescription>
                Agrega un nuevo plato al menú con su información correspondiente.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-5 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="menuType" className="text-sm font-medium">
                    Tipo de menú
                  </Label>
                  <Select
                    value={newComponent.type_component_menu_id}
                    onValueChange={(value) => setNewComponent({ ...newComponent, type_component_menu_id: value })}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="menuType" className="h-11 w-full">
                      <SelectValue placeholder="Seleccionar tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {menuTypes.map((type: any) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="componentType" className="text-sm font-medium">
                    Tipo de componente
                  </Label>
                  <Select
                    value={newComponent.structure_menu_id}
                    onValueChange={(value) => setNewComponent({ ...newComponent, structure_menu_id: value })}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="componentType" className="h-11 w-full">
                      <SelectValue placeholder="Seleccionar componente" />
                    </SelectTrigger>
                    <SelectContent>
                      {activeStructureMenu.map((type) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dish" className="text-sm font-medium">
                  Nombre del plato
                </Label>
                {/* <Input
                  id="dish"
                  placeholder="Ej: CREMA DE PIMIENTO"
                  value={newComponent.product_id}
                  onChange={(e) => setNewComponent({ ...newComponent, product_id: e.target.value })}
                  disabled={isSubmitting}
                  className="h-11"
                /> */}
                <Select
                    value={newComponent.product_id}
                    onValueChange={(value) => setNewComponent({ ...newComponent, product_id: value })}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger id="dish" className="h-11 w-full">
                      <SelectValue placeholder="Seleccionar el plato" />
                    </SelectTrigger>
                    <SelectContent>
                      {activesProducts.map((type: any) => (
                        <SelectItem key={type.id} value={type.id}>
                          {type.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
              </div>
            
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsModalOpen(false)
                  setNewComponent({
                    type_component_menu_id: "",
                    structure_menu_id: "",
                    product_id: "",
                    status: 1
                  })
                }}
                disabled={isSubmitting}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button 
                onClick={handleAdd}
                disabled={isSubmitting || !newComponent.structure_menu_id || !newComponent.type_component_menu_id || !newComponent.product_id}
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
              placeholder="Buscar componente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11 border-border/60 focus:border-primary transition-colors"
            />
          </div>
        </div>

        {filteredComponents.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
              <UtensilsCrossed className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-lg font-medium text-foreground mb-1">No se encontraron componentes</p>
            <p className="text-sm text-muted-foreground mb-4">
              {searchTerm ? "Intenta con otro término de búsqueda" : "Comienza creando tu primer componente de menú"}
            </p>
            {!searchTerm && (
              <Button 
                onClick={() => setIsModalOpen(true)}
                variant="outline"
                className="mt-2"
              >
                <Plus className="w-4 h-4 mr-2" />
                Crear primer componente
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
                    <th className="text-left py-4 px-6 font-semibold text-sm text-foreground">Tipo</th>
                    <th className="text-left py-4 px-6 font-semibold text-sm text-foreground">Componente</th>
                    <th className="text-left py-4 px-6 font-semibold text-sm text-foreground">Plato</th>
                    <th className="text-right py-4 px-6 font-semibold text-sm text-foreground">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComponents.map((component, index) => (
                    <tr 
                      key={component.id} 
                      className={`border-b border-border/30 hover:bg-muted/30 transition-colors ${
                        index % 2 === 0 ? 'bg-background' : 'bg-muted/10'
                      }`}
                    >
                      <td className="py-4 px-6 text-sm text-muted-foreground font-mono">
                        #{component.id}
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 font-medium text-xs">
                          {component.typeComponentMenu?.name}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 font-medium text-xs">
                          {component.structureMenu?.name}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-medium text-sm text-foreground">
                        {component.product?.name}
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
                            // onClick={() => handleDelete(component.id)}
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