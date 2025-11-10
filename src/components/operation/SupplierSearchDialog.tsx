// components/operation/SupplierSearchDialog.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Search, Phone, Mail, ExternalLink, Star, MapPin } from "lucide-react";

type Supplier = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  location?: string;
  rating?: number;          // 1..5
  leadTimeDays?: number;    // tiempo de respuesta / entrega
  lastPrice?: number;       // referencia
  notes?: string;
};

interface SupplierSearchDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  service: {
    id: string;
    name: string;
    quantityNeeded: number;
  };
  onRequestQuote?: (supplierId: string) => void;
  onCreatePO?: (supplierId: string) => void;
}

export default function SupplierSearchDialog({
  open,
  onOpenChange,
  service,
  onRequestQuote,
  onCreatePO,
}: SupplierSearchDialogProps) {
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  useEffect(() => {
    if (!open) return;
    const run = async () => {
      try {
        setLoading(true);
        // const res = await getServiceSuppliers(service.id, service.name);
        // setSuppliers(res);
      } catch (e) {
        console.error(e);
        setSuppliers([]);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [open, service.id, service.name]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return suppliers;
    return suppliers.filter((s) =>
      [s.name, s.email, s.phone, s.location, s.notes]
        .filter(Boolean)
        .some((v) => (v as string).toLowerCase().includes(needle))
    );
  }, [q, suppliers]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Consultar terceros — {service.name}</DialogTitle>
          <DialogDescription>
            Busca y contacta proveedores para cubrir {service.quantityNeeded} {service.quantityNeeded > 1 ? "veces" : "vez"}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label>Buscar</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
              <Input className="pl-9" placeholder="Nombre, email, teléfono, ciudad..." value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2 max-h-[440px] overflow-auto pr-1">
            {loading ? (
              <Card>
                <CardContent className="py-6 text-sm text-muted-foreground">Cargando proveedores…</CardContent>
              </Card>
            ) : filtered.length === 0 ? (
              <Card>
                <CardContent className="py-6 text-sm text-muted-foreground">No se encontraron proveedores.</CardContent>
              </Card>
            ) : (
              filtered.map((s) => (
                <Card key={s.id} className="border-border/50">
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{s.name}</span>
                          {s.rating && (
                            <Badge variant="secondary" className="text-xs">
                              <Star className="h-3 w-3 mr-1" />
                              {s.rating.toFixed(1)}
                            </Badge>
                          )}
                          {typeof s.leadTimeDays === "number" && (
                            <Badge variant="outline" className="text-xs">
                              Lead {s.leadTimeDays}d
                            </Badge>
                          )}
                          {typeof s.lastPrice === "number" && (
                            <Badge variant="outline" className="text-xs">
                              Últ. S/ {s.lastPrice.toFixed(2)}
                            </Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                          {s.email && (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="h-3 w-3" /> {s.email}
                            </span>
                          )}
                          {s.phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3 w-3" /> {s.phone}
                            </span>
                          )}
                          {s.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3" /> {s.location}
                            </span>
                          )}
                        </div>
                        {s.notes && <p className="text-xs text-muted-foreground">{s.notes}</p>}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {onRequestQuote && (
                          <Button variant="outline" size="sm" onClick={() => onRequestQuote(s.id)}>
                            <ExternalLink className="h-4 w-4 mr-1" />
                            Solicitar cotización
                          </Button>
                        )}
                        {onCreatePO && (
                          <Button size="sm" onClick={() => onCreatePO(s.id)}>
                            Crear OC
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cerrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
