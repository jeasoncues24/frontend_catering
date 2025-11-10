// components/operation/DispatchGuideModal.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  AlertCircle,
  Package,
  Warehouse,
  Plus,
  Trash2,
  FileText,
  CheckCircle2,
  Search,
} from "lucide-react";
import { customToast } from "../ui/custom-toast";
import cookies from "js-cookie";

interface InventoryProduct {
  id: string;
  product_id: string;
  name: string;
  category: string;
  quantity_required: number;
  quantity_available: number;
  warehouses?: { id: string; name: string; qty: number }[];
  status: "ok" | "low" | "none";
}

interface DispatchItem {
  productId: string;
  productName: string;
  warehouseId: string;
  warehouseName: string;
  quantity: number;
  maxQuantity: number;
  cost: number;
}

interface Provider {
  id: string;
  name: string;
  bussines_name: string;
}

interface DispatchGuideModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  agendaId: string;
  establishmentId: string;
  inventoryProducts: InventoryProduct[];
  onConfirm: (payload: {
    establishmentId: string;
    userId: string;
    providerId: string;
    warehouseId: string;
    items: { productId: string; quantity: number; cost: number }[];
    notes?: string;
  }) => Promise<void>;
}

export default function DispatchGuideModal({
  open,
  onOpenChange,
  agendaId,
  establishmentId,
  inventoryProducts,
  onConfirm,
}: DispatchGuideModalProps) {

  const [loading, setLoading] = useState(false);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [warehouse, setWarehouse] = useState<any[]>([])
  const [selectedProviderId, setSelectedProviderId] = useState<string>("");
  const [selectedWarehouseId, setSelectedwarehouseId] = useState<string>("");
  const [items, setItems] = useState<DispatchItem[]>([]);
  const [notes, setNotes] = useState("");
  const [searchProduct, setSearchProduct] = useState("");

  // Obtener userId de las cookies
  const userId = useMemo(() => {
    const userCookie = cookies.get("user");
    if (userCookie) {
      try {
        const userData = JSON.parse(userCookie);
        return userData.id;
      } catch {
        return "";
      }
    }
    return "";
  }, []);

  // Cargar proveedores
  useEffect(() => {
    if (open) {
      loadProviders();
      loadWarehouses();
      initializeItems();
    }
  }, [open]);

  const loadProviders = async () => {
    try {
      const endpoint = process.env.NEXT_PUBLIC_ENDPOINT_API_DEV || 'http://localhost:4000/api/v1';
      const response = await fetch(`${endpoint}/provider/${establishmentId}/active`);
      const data = await response.json();
      if (data.status && data.data) {
        setProviders(data.data);
        if (data.data.length > 0) {
          setSelectedProviderId(data.data[0].id);
        }
      }
    } catch (error) {
      console.error("Error loading providers:", error);
      customToast.error({
        title: "Error",
        description: "No se pudieron cargar los proveedores"
      });
    }
  };

   const loadWarehouses = async () => {
    try {
      const endpoint = process.env.NEXT_PUBLIC_ENDPOINT_API_DEV || 'http://localhost:4000/api/v1';
      const response = await fetch(`${endpoint}/warehouse/${establishmentId}`);
      const data = await response.json();
      if (data.status && data.data) {
        setWarehouse(data.data);
        if (data.data.length > 0) {
          setSelectedwarehouseId(data.data[0].id);
        }
      }
    } catch (error) {
      customToast.error({
        title: "Error",
        description: "No se pudieron cargar los almacenes"
      });
    }
  };



  const initializeItems = () => {
    const initialItems = inventoryProducts
      .filter(p => p.quantity_required > 0 && p.warehouses && p.warehouses.length > 0)
      .map(p => {
        const warehouse = p.warehouses![0];
        return {
          productId: p.product_id,
          productName: p.name,
          warehouseId: warehouse.id,
          warehouseName: warehouse.name,
          quantity: p.quantity_required,
          maxQuantity: p.quantity_required,
          cost: 0,
        };
      });
    
    setItems(initialItems);
  };


  const addItem = () => {
    // Agregar un nuevo item vacío
    const availableProducts = inventoryProducts.filter(
      p => !items.some(item => item.productId === p.product_id) && 
           p.warehouses && p.warehouses.length > 0
    );

    if (availableProducts.length === 0) {
      customToast.error({
        title: "Sin productos disponibles",
        description: "Todos los productos ya han sido agregados"
      });
      return;
    }

    const firstProduct = availableProducts[0];
    const warehouse = firstProduct.warehouses![0];

    setItems([...items, {
      productId: firstProduct.product_id,
      productName: firstProduct.name,
      warehouseId: warehouse.id,
      warehouseName: warehouse.name,
      quantity: 1,
      maxQuantity: warehouse.qty,
      cost: 0,
    }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof DispatchItem, value: any) => {
    const newItems = [...items];
    
    if (field === "productId") {
      // Cambiar producto
      const product = inventoryProducts.find(p => p.product_id === value);
      if (product && product.warehouses && product.warehouses.length > 0) {
        const warehouse = product.warehouses[0];
        newItems[index] = {
          productId: value,
          productName: product.name,
          warehouseId: warehouse.id,
          warehouseName: warehouse.name,
          quantity: Math.min(newItems[index].quantity, warehouse.qty),
          maxQuantity: warehouse.qty,
          cost: newItems[index].cost,
        };
      }
    } else if (field === "warehouseId") {
      // Cambiar almacén
      const product = inventoryProducts.find(p => p.product_id === newItems[index].productId);
      const warehouse = product?.warehouses?.find(w => w.id === value);
      if (warehouse) {
        newItems[index].warehouseId = value;
        newItems[index].warehouseName = warehouse.name;
        newItems[index].maxQuantity = warehouse.qty;
        newItems[index].quantity = Math.min(newItems[index].quantity, warehouse.qty);
      }
    } else if (field === "quantity") {
      const qty = parseInt(value) || 0;
      newItems[index].quantity = Math.min(Math.max(1, qty), newItems[index].maxQuantity);
    } else if (field === "cost") {
      newItems[index].cost = parseFloat(value) || 0;
    }
    
    setItems(newItems);
  };

  const filteredProducts = useMemo(() => {
    const q = searchProduct.toLowerCase().trim();
    if (!q) return inventoryProducts;
    return inventoryProducts.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.category.toLowerCase().includes(q)
    );
  }, [inventoryProducts, searchProduct]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const canSubmit = items.length > 0 && selectedProviderId && !loading;

  const handleSubmit = async () => {
    if (!canSubmit) return;

    // Validar que todos los items tengan cantidad válida
    const invalidItems = items.filter(item => item.quantity <= 0 || item.quantity > item.maxQuantity);
    if (invalidItems.length > 0) {
      customToast.error({
        title: "Cantidades inválidas",
        description: "Verifica que todas las cantidades sean válidas"
      });
      return;
    }

    setLoading(true);

    try {
      const payload = {
        establishmentId,
        userId,
        providerId: selectedProviderId,
        warehouseId: selectedWarehouseId,
        items: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          cost: item.cost,
        })),
        notes: notes.trim() || undefined,
      };

      await onConfirm(payload);
      
      // Limpiar el formulario
      setItems([]);
      setNotes("");
      onOpenChange(false);

    } catch (error) {
      console.error("Error creating dispatch guide:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Crear guía de despacho
          </DialogTitle>
          <DialogDescription>
            Selecciona los productos y cantidades a despachar para el evento
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Selector de Proveedor */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 grid grid-cols-2 gap-3">
                <div className="space-y-2">
                    <Label>Proveedor</Label>
                    <Select value={selectedProviderId} onValueChange={setSelectedProviderId}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Seleccionar proveedor" />
                        </SelectTrigger>
                        <SelectContent>
                            {providers.map((provider) => (
                            <SelectItem key={provider.id} value={provider.id}>
                                {provider.name} 
                            </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label>Almacen</Label>
                    <Select value={selectedWarehouseId} onValueChange={setSelectedwarehouseId}>
                        <SelectTrigger className="w-full">
                            <SelectValue placeholder="Seleccionar almacen" />
                        </SelectTrigger>
                        <SelectContent>
                            {warehouse.map((war) => (
                            <SelectItem key={war.id} value={war.id}>
                                {war.name} 
                            </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
          </div>

          <Separator />

          {/* Lista de Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base">Items a despachar</Label>
              {/* <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addItem}
                disabled={items.length >= inventoryProducts.length}
              >
                <Plus className="h-4 w-4 mr-1" />
                Agregar item
              </Button> */}
            </div>

            {items.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-8 text-center">
                  <Package className="h-10 w-10 mx-auto text-muted-foreground/50 mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No hay items agregados. Haz clic en "Agregar item" para comenzar.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <ScrollArea className="h-[160px] pr-4">
                <div className="space-y-2">
                  {items.map((item, index) => {
                    const product = inventoryProducts.find(p => p.product_id === item.productId);
                    const availableWarehouses = product?.warehouses || [];

                    return (
                      <Card key={index}>
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                                <div>
                                    <Label className="text-xs">Producto</Label>
                                    <Select
                                    value={item.productId}
                                    onValueChange={(value) => updateItem(index, "productId", value)}
                                    >
                                    <SelectTrigger className="mt-1 w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {filteredProducts.map((p) => (
                                            <SelectItem 
                                                key={p.product_id} 
                                                value={p.product_id}
                                                disabled={items.some((it, i) => i !== index && it.productId === p.product_id)}
                                            >
                                                {p.name}
                                                
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div className="flex-1 grid grid-cols-2 gap-3">
                              {/* Cantidad */}
                              <div>
                                <Label className="text-xs">Cantidad</Label>
                                <Input
                                  type="number"
                                  min={1}
                                  max={item.maxQuantity}
                                  value={item.quantity}
                                  onChange={(e) => updateItem(index, "quantity", e.target.value)}
                                  className="mt-1"
                                />
                                <p className="text-[10px] text-muted-foreground mt-1">
                                  Máx: {item.maxQuantity}
                                </p>
                              </div>

                              {/* Costo */}
                              <div>
                                <Label className="text-xs">Costo unitario</Label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  min={0}
                                  value={item.cost}
                                  onChange={(e) => updateItem(index, "cost", e.target.value)}
                                  className="mt-1"
                                  placeholder="0.00"
                                />
                              </div>
                            </div>

                            {/* <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeItem(index)}
                              className="shrink-0 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button> */}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </div>

          {/* Resumen */}
          {items.length > 0 && (
            <div className="rounded-lg bg-muted/50 p-3 flex items-center justify-between">
              <div className="text-sm">
                <span className="font-medium">Total de items:</span> {totalItems} unidades
              </div>
              <Badge variant="outline">
                {items.length} {items.length === 1 ? "producto" : "productos"}
              </Badge>
            </div>
          )}

         
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit}
          >
            {loading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent mr-2" />
                Generando guía...
              </>
            ) : (
              <>
                Generar
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}