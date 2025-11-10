"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { getEventInventory } from "@/services/logistic/logisticsService";
import EventOperation from "@/components/operation/EventOperation";
import { useBranchStore } from "@/store/branchStore";
import cookies from "js-cookie";

export default function EventOperationPage() {
  const params = useParams();
  const companyId = params.id as string;
  const eventId = params.eventid as string;

  const [agendaData, setAgendaData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const searchParams = useSearchParams();
  const branchIdFormUrl = searchParams?.get('branch');
  const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined);
  const { selectedBranch } = useBranchStore();

  useEffect(() => {
      const user = cookies.get('user');
      if ( user ) {
          if ( selectedBranch ) {
              setEstablishmentId(selectedBranch)
          }
      }
  }, [selectedBranch]);

  useEffect(() => {
    const loadEventData = async () => {
      try {
        setLoading(true);

        const result = await getEventInventory(eventId);
        const event = Array.isArray(result) ? result[0] : result;

        if (!event) {
          setError("No se encontró el evento");
          return;
        }

        const displayData = {
          title: event.event_type || "Sin título",
          date: event.event_date || "Sin fecha",
          time: `${event.event_time_start || ""}${
            event.event_time_end ? ` - ${event.event_time_end}` : ""
          }`,
          location:
            event.sale?.cotizacion?.local_event ||
            event.localEvent?.name ||
            "Sin ubicación",
          guests:
            event.guests_count ||
            event.sale?.cotizacion?.quantity_person ||
            0,
          status: event.status === 1 ? "confirmed" : "pending",
          client: event.sale?.client?.name || "N/A",
          phone: event.sale?.client?.phone || "N/A",
        };

        setAgendaData({ raw: event, display: displayData });
      } catch (err: any) {
        setError(err.message || "Error al cargar el evento");
      } finally {
        setLoading(false);
      }
    };

    if (eventId) loadEventData();
  }, [eventId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Cargando datos del evento...
          </p>
        </div>
      </div>
    );
  }

  if (error || !agendaData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-destructive">
          {error || "No se pudo cargar el evento"}
        </p>
      </div>
    );
  }

  return (
    <EventOperation
      agendaId={eventId}
      agendaData={agendaData.raw}
      eventData={agendaData.display}
      companyId={companyId}
      establishmentId={establishmentId!}
    />
  );
}
