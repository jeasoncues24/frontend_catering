"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogHeader,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox"; 
import { getAvailableColaboradores } from "@/services/users/userService"; // USA LA NUEVA FUNCIÓN

interface ServiceAvailabilityDialogProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  agendaId: string;
  companyId: string;
  establishmentId: string
  service: {
    id: string;
    name: string;
    quantityNeeded: number;
    date?: string; 
    time?: string; 
  };
  onReserve?: (newColaboradores: { colaboradorId: string, agendaId: string, serviceId: string  }[]) => Promise<void>; 
}

export default function ServiceAvailabilityDialog({
  open,
  onOpenChange,
  agendaId,
  companyId,
  establishmentId,
  service,
  onReserve,
}: ServiceAvailabilityDialogProps) {

  const [loading, setLoading] = useState(false);
  const [reserving, setReserving] = useState(false);
  
  const [selectedColaborador, setSelectedColaborador] = useState<string[]>([]); 
  const [assignedColaboradorIds, setAssignedColaboradorIds] = useState<string[]>([]);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [colaboradores, setColaboradores] = useState<any[]>([]);

  // Función para cargar colaboradores disponibles y asignados
  const loadData = async () => {
    if (!open || !establishmentId || !service?.id || !agendaId) return;

    setLoading(true);

    try {
      // UNA SOLA LLAMADA
      const response = await getAvailableColaboradores(
        establishmentId,
        agendaId,
        service.id
      );

      console.log("Response:", response);

      // Extraer datos
      const allColaboradores = response.data?.all || [];
      const assignedIds = response.data?.assigned || [];

      // Setear todos los colaboradores (disponibles + asignados + ocupados)
      setColaboradores(allColaboradores);

      // Setear IDs asignados
      setAssignedColaboradorIds(assignedIds);
      
      // Inicializar selección con los ya asignados
      setSelectedColaborador(assignedIds);
      
    } catch (error) {
      console.error("Error cargando datos:", error);
      setColaboradores([]);
      setAssignedColaboradorIds([]);
      setSelectedColaborador([]);
    } finally {
      setLoading(false);
    }
  };

  // Carga de datos al abrir el modal
  useEffect(() => {
    if (open) {
      loadData();
    }
  }, [open, establishmentId, service?.id, agendaId]);

  // Resetear estados al cerrar el modal
  useEffect(() => {
    if (!open) {
      setSelectedColaborador([]);
      setAssignedColaboradorIds([]); 
      setSearchQuery("");
      setColaboradores([]);
    }
  }, [open]);

  // Lógica de filtrado de colaboradores por nombre
  const filteredColaboradores = useMemo(() => {
    return colaboradores.filter((colaborador) =>
      colaborador.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [colaboradores, searchQuery]);

  // Lógica de Toggling
  const handleColaboradorToggle = (colaboradorId: string, isBusy: boolean) => {
    // Si el colaborador está ocupado en otro evento, no permitir toggle
    if (isBusy) {
      return;
    }

    // Si ya está asignado, no permitir deseleccionar
    if (assignedColaboradorIds.includes(colaboradorId)) {
      return; 
    }

    // Toggle normal para colaboradores disponibles
    setSelectedColaborador((prev) =>
      prev.includes(colaboradorId)
        ? prev.filter((id) => id !== colaboradorId)
        : [...prev, colaboradorId]
    );
  };
  
  // Calcula la lista de nuevos colaboradores a asignar
  const newColaboradoresToAssign = useMemo(() => {
    return selectedColaborador.filter(
      (id) => !assignedColaboradorIds.includes(id)
    );
  }, [selectedColaborador, assignedColaboradorIds]);

  const handleReserve = async () => {
    if (!onReserve) return;

    if (newColaboradoresToAssign.length === 0) {
      onOpenChange(false); 
      return;
    }

    setReserving(true);
    try {
      const reservations = newColaboradoresToAssign.map((colaboradorId) => ({ 
        colaboradorId: colaboradorId, 
        agendaId: agendaId, 
        serviceId: service.id 
      }));

      await onReserve(reservations);
      
      onOpenChange(false);
    } catch (e) {
      console.error(e);
    } finally {
      setReserving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Asignar Colaborador al Servicio — {service.name}
          </DialogTitle>
          <DialogDescription>
            Colaboradores seleccionados para asignar:{" "}
            <span className="font-medium">{newColaboradoresToAssign.length}</span> / 
            Necesarios:{" "}
            <span className="font-medium">{service.quantityNeeded}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar colaborador..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="max-h-96 overflow-y-auto rounded-lg border border-border bg-background">
            {loading ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                Cargando colaboradores...
              </div>
            ) : filteredColaboradores.length === 0 ? (
              <div className="flex items-center justify-center py-8 text-muted-foreground">
                {colaboradores.length === 0
                  ? "No hay colaboradores capacitados para este servicio"
                  : "No se encontraron colaboradores"}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredColaboradores.map((colaborador) => {
                  const isAssigned = colaborador.isAssigned;
                  const isBusy = colaborador.isBusy;
                  const isSelected = selectedColaborador.includes(colaborador.id);
                  const isDisabled = isAssigned || isBusy;

                  return (
                    <div
                      key={colaborador.id}
                      className={`flex items-center gap-3 p-3 transition-colors ${
                        isDisabled ? 'bg-gray-50' : 'hover:bg-muted/50'
                      }`}
                    >
                      <Checkbox
                        id={colaborador.id}
                        checked={isSelected}
                        onCheckedChange={() => handleColaboradorToggle(colaborador.id, isBusy)} 
                        disabled={isDisabled}
                      />
                      <label
                        htmlFor={colaborador.id}
                        className={`flex-1 cursor-pointer text-sm font-medium leading-none ${
                          isDisabled ? "text-gray-400" : ""
                        }`}
                      >
                        {colaborador.name}
                        {isAssigned && (
                          <span className="ml-2 text-xs text-green-600 font-semibold">
                            ✓ Ya asignado
                          </span>
                        )}
                        {isBusy && (
                          <span className="ml-2 text-xs text-orange-600 font-semibold">
                            ⚠ Ocupado en otro evento
                          </span>
                        )}
                      </label>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="justify-end">
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)} 
            disabled={reserving}
          >
            Cerrar
          </Button>
          <Button 
            onClick={handleReserve} 
            disabled={newColaboradoresToAssign.length === 0 || reserving}
          >
            {reserving ? "Asignando..." : "Asignar selección"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}