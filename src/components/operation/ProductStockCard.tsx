"use client";
import { useState } from "react";
import { Package, AlertTriangle, CheckCircle2, Truck, Edit, Building2, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface ProductStockCardProps {
  kind?: "product" | "service" | "menu"; // 👈 NUEVO
  product: {
    id: string;
    name: string;
    category: string;
    quantityNeeded: number;
    quantityAvailable: number;
    unit: string;
    status: "ok" | "low" | "none";
    location: string;
    notes?: string;
    warehouseId?: string;
    productId?: string;
  };
  selected?: boolean;
  onSelect?: (productId: string) => void;
  onQuerySupplier?: (product: any) => void; // para proveedores externos
  onCheckInternalAvailability?: (product: any) => void; // 👈 NUEVO: disponibilidad interna
  onUpdateQuantity?: (quantity: number, warehouseId?: string, notes?: string) => Promise<void>;
}

export const ProductStockCard = ({
  kind = "product",
  product,
  selected = false,
  onSelect,
  onQuerySupplier,
  onCheckInternalAvailability,
  onUpdateQuantity,
}: ProductStockCardProps) => {
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [newQuantity, setNewQuantity] = useState(product.quantityAvailable);
  const [notes, setNotes] = useState(product.notes || "");

  const statusConfig = {
    ok: {
      icon: CheckCircle2,
      color: "text-green-600",
      bg: "bg-green-50",
      border: "border-green-200",
      label: "Disponible",
    },
    low: {
      icon: AlertTriangle,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
      border: "border-yellow-200",
      label: "Stock Bajo",
    },
    none: {
      icon: AlertTriangle,
      color: "text-red-600",
      bg: "bg-red-50",
      border: "border-red-200",
      label: "Sin Stock",
    },
  };

  const config = statusConfig[product.status] ?? statusConfig.ok;
  const Icon = config.icon;

  const handleUpdateQuantity = async () => {
    if (!onUpdateQuantity) return;
    setUpdating(true);
    try {
      await onUpdateQuantity(newQuantity, product.warehouseId, notes);
      setShowUpdateDialog(false);
    } catch (error) {
      console.error("Error updating quantity:", error);
    } finally {
      setUpdating(false);
    }
  };

  const isService = kind === "service";

  return (
    <>
      <Card
        className={cn(
          "transition-all hover:shadow-md",
          selected && "ring-2 ring-primary",
          // Para servicios no pintamos borde de estado “stock”
          kind === "product" ? config.border : "border-border/40"
        )}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            {onSelect && (
              <Checkbox
                checked={selected}
                onCheckedChange={() => onSelect(product.id)}
                className="mt-1"
              />
            )}

            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-sm truncate">{product.name}</h3>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {product.category}
                    </Badge>
                  </div>
                </div>

                {/* Para productos mantenemos badge de estado, para servicios un “Planificado” */}
                {isService ? (
                  <Badge variant="secondary" className="shrink-0 bg-blue-50 text-blue-700 border-blue-200">
                    Planificado
                  </Badge>
                ) : (
                  <Badge variant="secondary" className={cn("shrink-0", config.bg, config.color)}>
                    <Icon className="h-3 w-3 mr-1" />
                    {config.label}
                  </Badge>
                )}
              </div>

              {/* Cuerpo: cambia si es servicio vs producto */}
              {isService ? (
                // ======= VISTA SERVICIO (sin stock) =======
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-6 text-sm">
                    <div>
                      <span className="text-muted-foreground">Cantidad: </span>
                      <span className="font-medium">
                        {product.quantityNeeded} {product.unit}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Asignación: </span>
                      <span className="font-medium">Por confirmar</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {onCheckInternalAvailability && (
                      <Button variant="ghost" size="sm" onClick={() => onCheckInternalAvailability(product)}>
                        <Building2 className="h-4 w-4 mr-1" />
                        Ver disponibilidad
                      </Button>
                    )}
                    {onQuerySupplier && (
                      <Button variant="outline" size="sm" onClick={() => onQuerySupplier(product)}>
                        <ExternalLink className="h-4 w-4 mr-1" />
                        Consultar terceros
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                // ======= VISTA PRODUCTO (con stock) =======
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-6 text-sm">
                    <div>
                      <span className="text-muted-foreground">Necesario: </span>
                      <span className="font-medium">
                        {product.quantityNeeded} {product.unit}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Disponible: </span>
                      <span
                        className={cn(
                          "font-medium",
                          product.quantityAvailable >= product.quantityNeeded
                            ? "text-green-600"
                            : product.quantityAvailable > 0
                            ? "text-yellow-600"
                            : "text-red-600"
                        )}
                      >
                        {product.quantityAvailable} {product.unit}
                      </span>
                    </div>
                    {product.quantityAvailable < product.quantityNeeded && (
                      <div>
                        <span className="text-muted-foreground">Faltan: </span>
                        <span className="font-medium text-red-600">
                          {product.quantityNeeded - product.quantityAvailable} {product.unit}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* {onUpdateQuantity && (
                      <Button variant="ghost" size="sm" onClick={() => setShowUpdateDialog(true)}>
                        <Edit className="h-4 w-4 mr-1" />
                        Actualizar
                      </Button>
                    )} */}
                    {product.status !== "ok" && onQuerySupplier && (
                      <Button variant="outline" size="sm" onClick={() => onQuerySupplier(product)}>
                        <Truck className="h-4 w-4 mr-1" />
                        Consultar Proveedores
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {product.notes && (
                <p className="text-xs text-muted-foreground italic">Nota: {product.notes}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dialogo para actualizar (sólo tiene sentido para productos) */}
      {kind === "product" && (
        <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Actualizar Cantidad</DialogTitle>
              <DialogDescription>
                Actualiza la cantidad asignada para {product.name}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">Cantidad Asignada</Label>
                <Input
                  id="quantity"
                  type="number"
                  min={0}
                  max={product.quantityNeeded}
                  value={newQuantity}
                  onChange={(e) => setNewQuantity(Number(e.target.value))}
                />
                <p className="text-xs text-muted-foreground">
                  Necesario: {product.quantityNeeded} {product.unit}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notas (opcional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Agregar notas sobre esta asignación..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowUpdateDialog(false)} disabled={updating}>
                Cancelar
              </Button>
              <Button onClick={handleUpdateQuantity} disabled={updating}>
                {updating ? "Guardando..." : "Guardar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};
