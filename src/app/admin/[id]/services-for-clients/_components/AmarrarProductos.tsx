"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { getProducts } from "@/services/products/productService"
import { useEffect, useState, useMemo } from "react"
import { X, Search } from "lucide-react"

interface Props {
  open: boolean
  onClose: () => void
  onCreate: (data: any) => Promise<void>
  service: any
  establishmentId: string
}

export default function AmarrarProductsModal({ open, onClose, onCreate, service, establishmentId }: Props) {
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState<any[]>([])
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open && establishmentId) {
      setLoading(true)
      getProducts(establishmentId)
        .then((res) => setProducts(res.data || res))
        .catch(() => setProducts([]))
        .finally(() => setLoading(false))
    }
  }, [open, establishmentId])

  useEffect(() => {
    if (!open) {
      setSelectedProducts([])
      setSearchQuery("")
    }
  }, [open])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => product.name?.toLowerCase().includes(searchQuery.toLowerCase()))
  }, [products, searchQuery])

  const handleProductToggle = (productId: string) => {
    setSelectedProducts((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    )
  }

  const handleSubmit = async () => {
    if (selectedProducts.length === 0) return

    setSubmitting(true)
    try {
      for (const productId of selectedProducts) {
        await onCreate({
          productId,
          serviceId: service.id,
          status: 1,
        })
      }
      onClose()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Vincular productos a {service?.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar productos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="max-h-96 overflow-y-auto rounded-lg border border-border bg-background">
            {loading ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">Cargando productos...</div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                {products.length === 0 ? "No hay productos disponibles" : "No se encontraron productos"}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors">
                    <Checkbox
                      id={product.id}
                      checked={selectedProducts.includes(product.id)}
                      onCheckedChange={() => handleProductToggle(product.id)}
                    />
                    <label
                      htmlFor={product.id}
                      className="flex-1 cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {product.name}
                    </label>
                    {product.price && (
                      <span className="text-sm text-muted-foreground">S/ {product.price.toFixed(2)}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit} disabled={selectedProducts.length === 0 || submitting}>
              {submitting ? "Guardando..." : "Guardar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
