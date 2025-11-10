"use client";

import { useMemo, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type GuideItem = {
  id: string;
  name: string;
  unit?: string;
  required: number;      // requerido por el evento
  available?: number;    // stock disponible (si aplica)
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: "dispatch" | "return";
  defaultPrefix?: string;     // ej GS- / GR-
  items: GuideItem[];         // lo que viene del plan de producción
  onComplete: (payload: {
    number: string;
    items: Array<{ id: string; qty: number }>;
    warehouse?: string;
    transporter?: string;
    plate?: string;
    notes?: string;
  }) => void;
};

export default function GuideWizard({
  open,
  onOpenChange,
  type,
  defaultPrefix = type === "dispatch" ? "GS-" : "GR-",
  items,
  onComplete,
}: Props) {
  const todayNum = useMemo(() => new Date().toISOString().slice(0,10).replaceAll("-",""), []);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [number, setNumber] = useState(`${defaultPrefix}${todayNum}`);
  const [warehouse, setWarehouse] = useState("");
  const [transporter, setTransporter] = useState("");
  const [plate, setPlate] = useState("");
  const [notes, setNotes] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>(() =>
    Object.fromEntries(items.map(i => [i.id, i.required]))
  );

  const canContinueStep1 = useMemo(
    () => Object.values(quantities).some(q => q > 0),
    [quantities]
  );
  const selectedRows = useMemo(() => items.map(i => ({...i, qty: quantities[i.id] ?? 0})).filter(r => r.qty > 0), [items, quantities]);

  const reset = () => {
    setStep(1);
    setWarehouse("");
    setTransporter("");
    setPlate("");
    setNotes("");
    setNumber(`${defaultPrefix}${todayNum}`);
    setQuantities(Object.fromEntries(items.map(i => [i.id, i.required])));
  };

  return (
    <Sheet open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) reset(); }}>
      <SheetContent side="right" className="w-[440px] sm:w-[520px] p-4">
        <SheetHeader>
          <SheetTitle>{type === "dispatch" ? "Guía de salida" : "Guía de retorno"}</SheetTitle>
          <SheetDescription>
            {type === "dispatch"
              ? "Revisa cantidades a despachar, completa los datos y confirma la guía."
              : "Registra el retorno desde el evento y cierra la guía."}
          </SheetDescription>
        </SheetHeader>

        {/* STEP INDICATOR */}
        <div className="flex items-center gap-2 mt-4 mb-2">
          <Badge variant={step === 1 ? "default" : "outline"} className="text-[11px]">1. Ítems</Badge>
          <Badge variant={step === 2 ? "default" : "outline"} className="text-[11px]">2. Detalles</Badge>
          <Badge variant={step === 3 ? "default" : "outline"} className="text-[11px]">3. Confirmar</Badge>
        </div>

        {/* STEP 1: ITEMS */}
        {step === 1 && (
          <div className="space-y-3 mt-2">
            <Label className="text-xs">Número de guía</Label>
            <Input value={number} onChange={(e) => setNumber(e.target.value)} />

            <Card className="border-border/40">
              <CardContent className="p-0">
                <div className="divide-y">
                  {items.map((it) => {
                    const q = quantities[it.id] ?? 0;
                    const max = type === "dispatch" ? (it.available ?? it.required) : it.required;
                    return (
                      <div key={it.id} className="flex items-center justify-between p-3">
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{it.name}</div>
                          <div className="text-xs text-muted-foreground">
                            Necesario: {it.required} {it.unit ?? "u"}
                            {type === "dispatch" && it.available !== undefined && (
                              <> · Disponible: {it.available} {it.unit ?? "u"}</>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            className="w-[88px] h-8"
                            min={0}
                            max={Math.max(0, max)}
                            value={q}
                            onChange={(e) =>
                              setQuantities((prev) => ({
                                ...prev,
                                [it.id]: Math.max(0, Math.min(Number(e.target.value || 0), max)),
                              }))
                            }
                          />
                          <span className="text-xs text-muted-foreground">{it.unit ?? "u"}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
              <Button onClick={() => setStep(2)} disabled={!number.trim() || !canContinueStep1}>
                Continuar
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: DETAILS */}
        {step === 2 && (
          <div className="space-y-3 mt-2">
            <div className="space-y-1">
              <Label>Almacén</Label>
              <Input placeholder="Ej. Almacén Principal" value={warehouse} onChange={(e) => setWarehouse(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Transportista</Label>
                <Input placeholder="Nombre" value={transporter} onChange={(e) => setTransporter(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Placa</Label>
                <Input placeholder="ABC-123" value={plate} onChange={(e) => setPlate(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Notas</Label>
              <Input placeholder="Observaciones (opcional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div className="flex justify-between gap-2 pt-2">
              <Button variant="outline" onClick={() => setStep(1)}>Volver</Button>
              <Button onClick={() => setStep(3)} disabled={!warehouse.trim()}>Revisar</Button>
            </div>
          </div>
        )}

        {/* STEP 3: CONFIRM */}
        {step === 3 && (
          <div className="space-y-3 mt-2">
            <Card className="border-border/40">
              <CardContent className="p-4 space-y-2">
                <div className="text-sm"><span className="text-muted-foreground">Guía:</span> <strong>{number}</strong></div>
                <div className="text-sm"><span className="text-muted-foreground">Almacén:</span> {warehouse}</div>
                {(transporter || plate) && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">Transporte:</span> {transporter} {plate && `· ${plate}`}
                  </div>
                )}
                {notes && <div className="text-sm"><span className="text-muted-foreground">Notas:</span> {notes}</div>}
                <div className="pt-2">
                  <div className="text-xs text-muted-foreground mb-1">Ítems</div>
                  <div className="rounded-md border">
                    {selectedRows.map(r => (
                      <div key={r.id} className="flex items-center justify-between p-2 text-sm border-b last:border-0">
                        <span className="truncate">{r.name}</span>
                        <span className="text-muted-foreground">{r.qty} {r.unit ?? "u"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between gap-2">
              <Button variant="outline" onClick={() => setStep(2)}>Volver</Button>
              <Button
                onClick={() => {
                  onComplete({
                    number,
                    items: selectedRows.map(r => ({ id: r.id, qty: r.qty })),
                    warehouse,
                    transporter,
                    plate,
                    notes,
                  });
                  onOpenChange(false);
                  reset();
                }}
              >
                Confirmar y generar
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
