// components/operation/DispatchGuideForm.tsx
"use client";
import { useState, useMemo } from "react";
import { FileText, Loader2, Package, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

// Tipos para los datos de la venta
interface SaleProduct {
  id: string;
  sale_id: string;
  product_id: string;
  description: string;
  quantity: number;
  unit_price: string;
  discount: string;
  tax_rate: number;
  tax_amount: string;
  line_total: string;
  status: number;
  createdAt: string;
  updatedAt: string;
  product: {
    id: string;
    name: string;
    description: string | null;
    type: string;
    price: number;
    stock: number;
    category_id: string;
    image: string | null;
    category: {
      id: string;
      name: string;
      description: string;
    };
  };
}

interface SaleService {
  id: string;
  sale_id: string;
  service_id: string;
  description: string;
  quantity: number;
  unit_price: string;
  discount: string;
  tax_rate: number;
  tax_amount: string;
  line_total: string;
  status: number;
  createdAt: string;
  updatedAt: string;
  service: {
    id: string;
    name: string;
    duration: number;
    price: number;
    category_id: string;
    image: string | null;
    category: {
      id: string;
      name: string;
      description: string;
    };
  };
}

interface SaleMenu {
  id: string;
  sale_id: string;
  build_your_menu_id: string;
  description: string;
  quantity: number;
  price: string;
  line_total: string;
  status: number;
  createdAt: string;
  updatedAt: string;
  buildYourMenu: {
    id: string;
    type_component_menu_id: string;
    structureMenuId: string;
    product_id: string;
    establishmentId: string;
    status: number;
  };
}

interface AgendaData {
  id: string;
  sale_id: string;
  event_date: string;
  event_time_start: string;
  event_time_end: string;
  event_type: string;
  location: string;
  guests_count: number;
  notes: string;
  status: number;
  createdAt: string;
  updatedAt: string;
  sale: {
    id: string;
    cotizacion_id: string;
    client_id: string;
    notes: string;
    coins_id: string | null;
    sub_total: string;
    discount: string;
    tax_total: string;
    total: string;
    payment_id: string | null;
    payment_terms: string | null;
    due_date: string | null;
    anticipo: string;
    saldo_pendiente: string;
    establishment_id: string;
    status: number;
    createdAt: string;
    updatedAt: string;
    cancel_reason: string | null;
    saleProduct: SaleProduct[];
    saleService: SaleService[];
    saleMenu: SaleMenu[];
    client?: {
      name: string;
      phone?: string;
    };
    cotizacion?: {
      local_event?: string;
      quantity_person?: number;
    };
  };
}

export interface DispatchGuideFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  agendaData: AgendaData; // Datos reales del backend
  selectedProducts: Array<{
    id: string;
    name: string;
    category: string;
    quantityNeeded: number;
    quantityAvailable: number;
    unit: string;
    productId?: string;
  }>;
  onSuccess?: () => void;
}

export const DispatchGuideForm = ({
  open,
  onOpenChange,
  agendaData,
  selectedProducts,
  onSuccess,
}: DispatchGuideFormProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    guideNumber: `GS-${Date.now()}`,
    dispatchDate: new Date().toISOString().split("T")[0],
    driver: "",
    vehicle: "",
    notes: "",
  });

  // Formatear fecha del evento
  const formatEventDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Obtener el nombre del cliente de manera segura
  const clientName = agendaData?.sale?.client?.name || "Cliente no especificado";
  const clientPhone = agendaData?.sale?.client?.phone || "Sin teléfono";

  // Calcular resumen de items de la venta
  const saleItemsSummary = useMemo(() => {
    const products = agendaData?.sale?.saleProduct?.length || 0;
    const services = agendaData?.sale?.saleService?.length || 0;
    const menus = agendaData?.sale?.saleMenu?.length || 0;
    return {
      products,
      services,
      menus,
      total: products + services + menus
    };
  }, [agendaData]);

  // Calcular totales de productos seleccionados
  const totals = useMemo(() => {
    return {
      totalItems: selectedProducts.length,
      totalQuantity: selectedProducts.reduce((sum, p) => sum + p.quantityAvailable, 0),
      coverage: selectedProducts.every(p => p.quantityAvailable >= p.quantityNeeded)
        ? "complete"
        : selectedProducts.some(p => p.quantityAvailable > 0)
        ? "partial"
        : "none"
    };
  }, [selectedProducts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Preparar datos para enviar al backend
      const dispatchGuideData = {
        guide_number: formData.guideNumber,
        dispatch_date: formData.dispatchDate,
        driver: formData.driver,
        vehicle: formData.vehicle,
        notes: formData.notes,
        agenda_id: agendaData.id,
        sale_id: agendaData.sale_id,
        products: selectedProducts.map(p => ({
          inventory_id: p.id,
          product_id: p.productId,
          quantity: p.quantityAvailable,
          name: p.name,
          category: p.category
        }))
      };

      // Aquí iría la llamada al API
      // const response = await fetch('/api/dispatch-guides', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(dispatchGuideData)
      // });
      
      console.log('Datos a enviar:', dispatchGuideData);
      
      // Simular delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Error creating dispatch guide:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <FileText className="h-5 w-5" />
            Crear Guía de Salida
          </DialogTitle>
          <DialogDescription>
            Genera una guía de despacho para los productos seleccionados del evento
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Event Information */}
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <h3 className="font-semibold text-base">Información del Evento</h3>
                <div className="flex gap-2">
                  <Badge variant={agendaData.status === 1 ? "default" : "secondary"}>
                    {agendaData.status === 1 ? "Activo" : "Inactivo"}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    Sale ID: {agendaData.sale_id.slice(0, 8)}...
                  </Badge>
                </div>
              </div>
              
              <div className="grid gap-4 text-sm">
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-muted-foreground font-medium">Tipo:</span>
                  <span className="col-span-2 font-medium">{agendaData.event_type}</span>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-muted-foreground font-medium">Cliente:</span>
                  <span className="col-span-2 font-medium">{clientName}</span>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-muted-foreground font-medium">Teléfono:</span>
                  <span className="col-span-2 font-medium">{clientPhone}</span>
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-muted-foreground font-medium">Fecha:</span>
                  <span className="col-span-2 font-medium">
                    {formatEventDate(agendaData.event_date)}
                  </span>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-muted-foreground font-medium">Horario:</span>
                  <span className="col-span-2 font-medium">
                    {agendaData.event_time_start} - {agendaData.event_time_end}
                  </span>
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <span className="text-muted-foreground font-medium">Invitados:</span>
                  <span className="col-span-2 font-medium">
                    {agendaData.guests_count} personas
                  </span>
                </div>

                {saleItemsSummary.total > 0 && (
                  <>
                    <Separator />
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-muted-foreground font-medium">Items Venta:</span>
                      <span className="col-span-2 text-sm">
                        {saleItemsSummary.products > 0 && `${saleItemsSummary.products} productos`}
                        {saleItemsSummary.services > 0 && ` • ${saleItemsSummary.services} servicios`}
                        {saleItemsSummary.menus > 0 && ` • ${saleItemsSummary.menus} menús`}
                      </span>
                    </div>
                  </>
                )}
                
                {agendaData.notes && agendaData.notes.trim() && (
                  <>
                    <Separator />
                    <div className="grid grid-cols-3 gap-2">
                      <span className="text-muted-foreground font-medium">Notas:</span>
                      <span className="col-span-2 text-muted-foreground italic">
                        {agendaData.notes}
                      </span>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Guide Details */}
          <div className="space-y-4">
            <h3 className="font-semibold text-base">Detalles de la Guía</h3>
            
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="guideNumber">
                  Número de Guía <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="guideNumber"
                  value={formData.guideNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, guideNumber: e.target.value })
                  }
                  required
                  placeholder="GS-XXXXX"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dispatchDate">
                  Fecha de Despacho <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="dispatchDate"
                  type="date"
                  value={formData.dispatchDate}
                  onChange={(e) =>
                    setFormData({ ...formData, dispatchDate: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="driver">
                  Conductor <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="driver"
                  placeholder="Nombre completo del conductor"
                  value={formData.driver}
                  onChange={(e) =>
                    setFormData({ ...formData, driver: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="vehicle">
                  Vehículo <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="vehicle"
                  placeholder="Placa del vehículo (Ej: ABC-123)"
                  value={formData.vehicle}
                  onChange={(e) =>
                    setFormData({ ...formData, vehicle: e.target.value.toUpperCase() })
                  }
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notas Adicionales</Label>
              <Textarea
                id="notes"
                placeholder="Instrucciones especiales, observaciones, precauciones de transporte, etc."
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                rows={3}
                className="resize-none"
              />
            </div>
          </div>

          {/* Selected Products Summary */}
          <Card className="border-border/40">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-base flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Productos Seleccionados
                </h3>
                <div className="flex items-center gap-3 text-sm">
                  <Badge variant="secondary">
                    {totals.totalItems} productos
                  </Badge>
                  <Badge variant="outline">
                    {totals.totalQuantity} unidades
                  </Badge>
                  <Badge 
                    variant={
                      totals.coverage === "complete" 
                        ? "default" 
                        : totals.coverage === "partial" 
                        ? "secondary" 
                        : "destructive"
                    }
                  >
                    {totals.coverage === "complete" 
                      ? "Completo" 
                      : totals.coverage === "partial"
                      ? "Parcial"
                      : "Sin stock"}
                  </Badge>
                </div>
              </div>
              
              <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                {selectedProducts.map((product, index) => (
                  <Card key={product.id} className="border-border/40">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-muted-foreground">
                              #{index + 1}
                            </span>
                            <p className="text-sm font-medium">{product.name}</p>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {product.category}
                          </Badge>
                        </div>
                        
                        <div className="text-right space-y-1">
                          <p className="text-sm font-semibold">
                            {product.quantityAvailable} {product.unit}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            de {product.quantityNeeded} requeridos
                          </p>
                          {product.quantityAvailable < product.quantityNeeded && (
                            <Badge variant="destructive" className="text-xs">
                              Falta: {product.quantityNeeded - product.quantityAvailable}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Warning if incomplete */}
          {totals.coverage !== "complete" && (
            <Card className="border-amber-200/50 bg-amber-50/30">
              <CardContent className="pt-4 pb-4">
                <p className="text-sm text-amber-800">
                  ⚠️ <strong>Atención:</strong> Algunos productos no tienen stock completo. 
                  La guía se creará con las cantidades disponibles actuales.
                </p>
              </CardContent>
            </Card>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creando guía...
                </>
              ) : (
                <>
                  <FileText className="mr-2 h-4 w-4" />
                  Crear Guía de Salida
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};