"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { QuoteMenu, MenuItem } from "@/types/quote"
import {
  Search,
  X,
  Info
} from "lucide-react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { useStructureMenu } from "@/hooks/use-structure-menu"
import { useBuildYourMenu } from "@/hooks/use-build-your-menu"

interface MenuBuilderStepProps {
  establishmentId: string
  numberOfGuests: number
  menu: QuoteMenu
  onUpdate: (menu: QuoteMenu) => void
  onNext: () => void
  onBack: () => void
}

export function MenuBuilderStep({
  establishmentId,
  numberOfGuests,
  menu,
  onUpdate,
  onNext,
  onBack,
}: MenuBuilderStepProps) {
  const [searchTerm, setSearchTerm] = useState("")

  const { structureMenu, loading: loadingStructures } = useStructureMenu(establishmentId)
  const { buildYourMenu, loading: loadingComponents } = useBuildYourMenu(establishmentId)

  const activeStructures = useMemo(() => 
    structureMenu.filter(item => item.status === 1).sort((a, b) => a.order - b.order),
    [structureMenu]
  )

  const componentsByStructure = useMemo(() => {
    const grouped: Record<string, any[]> = {}
    buildYourMenu.forEach(component => {
      const structureId = component.structureMenuId
      if (!grouped[structureId]) {
        grouped[structureId] = []
      }
      grouped[structureId].push(component)
    })
    
    return grouped
  }, [buildYourMenu])

  const filterComponents = (components: any[]) => {
    if (!searchTerm) return components
    return components.filter(comp => 
      comp.product?.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }

  const handleToggleProduct = (structureId: string, component: any) => {
    const currentItems = (menu as unknown as Record<string, MenuItem[]>)[structureId] || []
    const exists = currentItems.find((item) => item.id === component.product?.id)
    console.log(component)
    let updatedItems: MenuItem[]
    if (exists) {
      updatedItems = currentItems.filter((item) => item.id !== component.product?.id)
    } else {
      updatedItems = [
        ...currentItems,
        {
          id: component.product.id,
          name: component.product.name,
          category: component.structureMenu.name || "Sin categoría"
        },
      ]
    }

    onUpdate({
      ...menu,
      [structureId]: updatedItems,
    })
  }

  const isProductSelected = (structureId: string, productId: string) => {
    const items = (menu as unknown as Record<string, MenuItem[]>)[structureId] || []
    return items.some((item) => item.id === productId)
  }

  const getSelectedCount = () => {
    return Object.values(menu).reduce((total: number, items: any) => {
      return total + (Array.isArray(items) ? items.length : 0)
    }, 0)
  }

  const getSelectedCountByStructure = (structureId: string) => {
    const items = (menu as unknown as Record<string, MenuItem[]>)[structureId]
    return items?.length ? items?.length * numberOfGuests : 0
  }

  const isLoading = loadingStructures || loadingComponents

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Arma tu Menú</h2>
        <p className="text-muted-foreground mt-1">
          Personaliza el menú seleccionando componentes de cada categoría
        </p>
      </div>

      {/* Info Alert */}
      <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
        <CardContent>
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                Cantidad automática por persona
              </p>
              <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                Al seleccionar un producto, se calculará automáticamente para {numberOfGuests} personas. No necesitas seleccionar cantidades manualmente.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Card */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="space-y-1">
              <p className="text-sm font-medium text-muted-foreground">Items Seleccionados</p>
              <p className="text-2xl font-bold">{getSelectedCount()} productos</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Para {numberOfGuests} personas</span>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              {activeStructures.map((structure) => {
                const count = getSelectedCountByStructure(structure.id)
                return (
                  <div key={structure.id}>
                    <p className="text-xs text-muted-foreground truncate">{structure.name}</p>
                    <p className="text-lg font-semibold">{count}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar productos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Menu Categories - Accordions */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <Skeleton className="h-12 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Accordion type="single" collapsible defaultValue={activeStructures[0]?.id} className="space-y-4">
          {activeStructures.map((structure) => {
            const components = componentsByStructure[structure.id] || []
            const filteredComponents = filterComponents(components)
            const selectedCount = getSelectedCountByStructure(structure.id)

            return (
              <AccordionItem
                key={structure.id}
                value={structure.id}
                className="border rounded-lg px-6"
              >
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="text-left flex-1">
                      <p className="font-semibold">{structure.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {selectedCount > 0
                          ? `${selectedCount} seleccionado${selectedCount > 1 ? "s" : ""}`
                          : "Ninguno seleccionado"}
                      </p>
                    </div>
                    {selectedCount > 0 && (
                      <Badge variant="secondary" className="bg-primary/10 text-primary">
                        {selectedCount}
                      </Badge>
                    )}
                  </div>
                </AccordionTrigger>

                <AccordionContent>
                  <div className="space-y-2 pt-4">
                    {filteredComponents.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <p className="text-sm">
                          {searchTerm 
                            ? "No se encontraron productos con ese término" 
                            : "No hay productos disponibles en esta categoría"}
                        </p>
                      </div>
                    ) : (
                      filteredComponents.map((component) => {
                        const isSelected = isProductSelected(structure.id, component.product.id)

                        return (
                          <div
                            key={component.id}
                            className={`flex items-center gap-3 p-3 rounded-lg border transition-colors cursor-pointer ${
                              isSelected
                                ? "bg-primary/5 border-primary"
                                : "hover:bg-accent"
                            }`}
                            onClick={() => handleToggleProduct(structure.id, component)}
                          >
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() =>
                                handleToggleProduct(structure.id, component)
                              }
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm">{component.product.name}</p>
                              {component.menuType && (
                                <p className="text-xs text-muted-foreground">
                                  {component.menuType}
                                </p>
                              )}
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )
          })}
        </Accordion>
      )}

      {/* Selected Items Preview */}
      {getSelectedCount() > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Resumen del Menú</CardTitle>
            <CardDescription>Items seleccionados para tu evento</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {activeStructures.map((structure) => {
                const items = (menu as unknown as Record<string, any[]>)[structure.id] || []
                if (items.length === 0) return null

                return (
                  <div key={structure.id} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm">{structure.name}</p>
                      <Badge variant="outline" className="text-xs">
                        {items.length}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      {items.map((item: any, idx: number) => (
                        <div
                          key={`${structure.id}-${item.id}-${idx}`}
                          className="flex items-center justify-between text-sm bg-accent/50 rounded px-3 py-2"
                        >
                          <span className="truncate">{item.name}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 flex-shrink-0"
                            onClick={() => {
                              const component = componentsByStructure[structure.id]?.find(
                                c => c.product?.id === item.id
                              )
                              if (component) {
                                handleToggleProduct(structure.id, component)
                              }
                            }}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Atrás
        </Button>
        <Button onClick={onNext} disabled={getSelectedCount() === 0}>
          Continuar al resumen
        </Button>
      </div>
    </div>
  )
}
