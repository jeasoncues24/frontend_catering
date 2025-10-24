"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, X } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Checkbox } from "@/components/ui/checkbox"

// Mock data - simulating 200+ products
const PRODUCTS = [
  {
    id: "1",
    name: "Espejo con marco de madera",
    category: "Decoración",
    style: "rustica",
    image: "/wooden-mirror.jpg",
  },
  {
    id: "2",
    name: "Mesa redonda",
    category: "Mobiliario",
    style: "rustica",
    image: "/round-table.png",
  },
  {
    id: "3",
    name: "Utensilios elegantes",
    category: "Vajilla",
    style: "elegantes",
    image: "/elegant-utensils.jpg",
  },
  {
    id: "4",
    name: "Sillas de madera",
    category: "Mobiliario",
    style: "rustica",
    image: "/various-wooden-chairs.png",
  },
  {
    id: "5",
    name: "Mantel blanco premium",
    category: "Textil",
    style: "elegante",
    image: "/white-tablecloth.jpg",
  },
  {
    id: "6",
    name: "Copas de cristal",
    category: "Vajilla",
    style: "elegante",
    image: "/crystal-glasses.jpg",
  },
  {
    id: "7",
    name: "Platos de porcelana",
    category: "Vajilla",
    style: "elegante",
    image: "/porcelain-plates.jpg",
  },
  {
    id: "8",
    name: "Servilletas de lino",
    category: "Textil",
    style: "elegante",
    image: "/folded-linen-napkins.png",
  },
]

interface ProductWithQuantity {
  id: string
  name: string
  category: string
  style: string
  image: string
  quantity: number
  price?: number
}

interface ProductSelectorProps {
  selected: ProductWithQuantity[]
  onSelect: (products: ProductWithQuantity[]) => void
  availableProducts?: any[]
  maxBudget?: number
  currentSpent?: number
}

const getDisplayValue = (value: any): string => {
  if (typeof value === "string") return value
  if (typeof value === "number") return value.toString()
  if (value && typeof value === "object" && "name" in value) return value.name
  return ""
}

export function ProductSelector({
  selected,
  onSelect,
  availableProducts = [],
  maxBudget,
  currentSpent = 0,
}: ProductSelectorProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [tempSelected, setTempSelected] = useState<ProductWithQuantity[]>(selected)

  const PRODUCTS_LIST = availableProducts.length > 0 ? availableProducts : PRODUCTS

  const filteredProducts = PRODUCTS_LIST.filter((product) => {
    const productName = getDisplayValue(product.name).toLowerCase()
    const productCategory = getDisplayValue(product.category).toLowerCase()
    const query = searchQuery.toLowerCase()
    return productName.includes(query) || productCategory.includes(query)
  })

  const handleToggle = (product: any) => {
    const exists = tempSelected.find((p) => p.id === product.id)
    if (exists) {
      setTempSelected(tempSelected.filter((p) => p.id !== product.id))
    } else {
      setTempSelected([...tempSelected, { ...product, quantity: 1 }])
    }
  }

  const handleQuantityChange = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setTempSelected(tempSelected.filter((p) => p.id !== productId))
    } else {
      setTempSelected(tempSelected.map((p) => (p.id === productId ? { ...p, quantity } : p)))
    }
  }

  const handleConfirm = () => {
    onSelect(tempSelected)
    setOpen(false)
  }

  const handleRemove = (productId: string) => {
    onSelect(selected.filter((p) => p.id !== productId))
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-medium">
          Productos
          {selected.length > 0 && (
            <Badge variant="secondary" className="ml-auto">
              {selected.length} seleccionados
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {selected.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {selected.map((product) => (
              <Badge key={product.id} variant="outline" className="gap-1 pr-1 text-xs">
                {getDisplayValue(product.name)} x{product.quantity}
                <button onClick={() => handleRemove(product.id)} className="ml-1 rounded-sm hover:bg-muted">
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
        <Dialog
          open={open}
          onOpenChange={(isOpen) => {
            setOpen(isOpen)
            if (isOpen) setTempSelected(selected)
          }}
        >
          <DialogTrigger asChild>
            <Button variant="outline" className="w-full bg-transparent">
              {selected.length > 0 ? "Modificar productos" : "Seleccionar productos"}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Seleccionar productos</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nombre o categoría..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <ScrollArea className="h-[450px] pr-4">
                <div className="grid gap-3 sm:grid-cols-1">
                  {filteredProducts.map((product) => {
                    const isSelected = tempSelected.find((p) => p.id === product.id)
                    return (
                      <div key={product.id} className="flex items-start gap-3 rounded-lg border border-border p-3">
                        <Checkbox
                          checked={!!isSelected}
                          onCheckedChange={() => handleToggle(product)}
                          className="mt-1"
                        />
                        <img
                          src={`${process.env.NEXT_PUBLIC_ROUTE_UPLOADS_DEV}${product.image}`}
                          alt={getDisplayValue(product.name)}
                          className="h-16 w-16 rounded-md border border-border object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground text-sm">{getDisplayValue(product.name)}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{getDisplayValue(product.category)}</p>
                          <Badge variant="secondary" className="mt-1 text-[10px] h-5">
                            {getDisplayValue(product.style)}
                          </Badge>
                        </div>
                        {isSelected && (
                          <div className="flex items-center gap-2 mt-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleQuantityChange(product.id, isSelected.quantity - 1)}
                              className="h-8 w-8 p-0"
                            >
                              −
                            </Button>
                            <span className="w-8 text-center font-medium text-sm">{isSelected.quantity}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleQuantityChange(product.id, isSelected.quantity + 1)}
                              className="h-8 w-8 p-0"
                            >
                              +
                            </Button>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </ScrollArea>
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={handleConfirm}>Confirmar ({tempSelected.length})</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
