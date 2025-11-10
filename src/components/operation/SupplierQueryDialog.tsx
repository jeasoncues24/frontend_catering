import { useState } from "react";
import { Search, Building2, Phone, Mail, DollarSign, Truck, CheckCircle2, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

interface SupplierQueryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: {
    id: string;
    name: string;
    quantityNeeded: number;
    quantityAvailable: number;
    unit: string;
  };
}

// Mock supplier data
const mockSuppliers = [
  {
    id: "s1",
    name: "Proveedores García S.A.",
    contact: "Juan García",
    phone: "+34 600 111 222",
    email: "contacto@garcia.com",
    available: 50,
    unitPrice: 8.50,
    transportCost: 45,
    deliveryTime: "24-48h",
    rating: 4.5,
    status: "available",
  },
  {
    id: "s2",
    name: "Suministros Modernos",
    contact: "Ana Martínez",
    phone: "+34 600 333 444",
    email: "ventas@suministros.com",
    available: 30,
    unitPrice: 7.80,
    transportCost: 35,
    deliveryTime: "48-72h",
    rating: 4.2,
    status: "available",
  },
  {
    id: "s3",
    name: "Distribuidora Central",
    contact: "Pedro López",
    phone: "+34 600 555 666",
    email: "info@central.com",
    available: 0,
    unitPrice: 9.00,
    transportCost: 50,
    deliveryTime: "N/A",
    rating: 4.8,
    status: "unavailable",
  },
];

export const SupplierQueryDialog = ({
  open,
  onOpenChange,
  product,
}: SupplierQueryDialogProps) => {
  const [isQuerying, setIsQuerying] = useState(false);
  const [suppliers, setSuppliers] = useState(mockSuppliers);
  const [selectedSupplier, setSelectedSupplier] = useState<string | null>(null);

  const shortage = product.quantityNeeded - product.quantityAvailable;

  const handleQuery = () => {
    setIsQuerying(true);
    // Simulate API call
    setTimeout(() => {
      setIsQuerying(false);
      // toast({
      //   title: "Consulta completada",
      //   description: `Se encontraron ${suppliers.length} proveedores para ${product.name}`,
      // });
    }, 1500);
  };

  const handleSelectSupplier = (supplierId: string) => {
    setSelectedSupplier(supplierId);
    const supplier = suppliers.find((s) => s.id === supplierId);
    if (supplier) {
      // toast({
      //   title: "Proveedor seleccionado",
      //   description: `${supplier.name} - Stock: ${supplier.available} ${product.unit}`,
      // });
    }
  };

  const calculateTotal = (supplier: typeof mockSuppliers[0]) => {
    const productCost = supplier.unitPrice * shortage;
    return productCost + supplier.transportCost;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-medium">Consultar Proveedores Externos</DialogTitle>
          <DialogDescription className="text-sm">
            Busca proveedores que tengan disponibilidad de {product.name}
          </DialogDescription>
        </DialogHeader>

        {/* Product Info */}
        <Card className="border-border/40 bg-muted/20">
          <CardContent className="p-4">
            <div className="space-y-2">
              <h3 className="font-medium text-foreground">{product.name}</h3>
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Faltante: {shortage} {product.unit}
                </p>
                <Badge variant="outline" className="border-border/40 font-normal text-xs">
                  Stock insuficiente
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Query Button */}
        <div className="flex gap-3">
          <Input
            placeholder="Filtrar por nombre de proveedor..."
            className="flex-1 border-border/40"
          />
          <Button onClick={handleQuery} disabled={isQuerying}>
            {isQuerying ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Consultando...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Consultar
              </>
            )}
          </Button>
        </div>

        <Separator className="bg-border/40" />

        {/* Suppliers List */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground">
            Proveedores Disponibles <span className="text-muted-foreground">({suppliers.filter((s) => s.available > 0).length})</span>
          </h3>

          {suppliers.map((supplier) => {
            const total = calculateTotal(supplier);
            const isSelected = selectedSupplier === supplier.id;
            const canSupply = supplier.available >= shortage;

            return (
              <Card
                key={supplier.id}
                className={`transition-all border-border/40 ${
                  isSelected ? "ring-1 ring-border" : ""
                } ${
                  supplier.available === 0 ? "opacity-50" : "cursor-pointer"
                }`}
                onClick={() => supplier.available > 0 && handleSelectSupplier(supplier.id)}
              >
                <CardContent className="p-4">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-medium text-foreground">{supplier.name}</h4>
                          {supplier.available > 0 ? (
                            <Badge variant="outline" className="border-border/40 text-xs font-normal shrink-0">
                              {canSupply ? "Cubre total" : "Parcial"}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="border-border/40 text-xs font-normal shrink-0">
                              Sin stock
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{supplier.contact}</p>
                        <div className="flex items-center gap-1">
                          <span className="text-sm text-muted-foreground">⭐ {supplier.rating}/5</span>
                        </div>
                      </div>
                    </div>

                    {supplier.available > 0 && (
                      <>
                        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {supplier.phone}
                          </span>
                          <span className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {supplier.email}
                          </span>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2 pt-2 border-t border-border/40">
                          <div className="space-y-2">
                            <span className="text-xs text-muted-foreground">Costos</span>
                            <div className="space-y-1.5 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground text-xs">Precio unitario</span>
                                <span className="font-medium tabular-nums">€{supplier.unitPrice.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground text-xs">Producto ({shortage} {product.unit})</span>
                                <span className="font-medium tabular-nums">€{(supplier.unitPrice * shortage).toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground text-xs">Movilidad</span>
                                <span className="font-medium tabular-nums">€{supplier.transportCost.toFixed(2)}</span>
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <span className="text-xs text-muted-foreground">Detalles</span>
                            <div className="space-y-1.5 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground text-xs">Disponible</span>
                                <span className="font-medium tabular-nums">{supplier.available} {product.unit}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground text-xs">Entrega</span>
                                <span className="font-medium">{supplier.deliveryTime}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-border/40">
                          <div className="flex items-baseline justify-between mb-3">
                            <span className="text-sm text-muted-foreground">Total estimado</span>
                            <span className="text-lg font-semibold tabular-nums">€{total.toFixed(2)}</span>
                          </div>

                          {isSelected && (
                            <Button className="w-full" size="sm">
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Solicitar Cotización
                            </Button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
};
