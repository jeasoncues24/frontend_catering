"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Loader2 } from "lucide-react"
import { getEventInventory } from "@/services/logistic/logisticsService"
import EventOperation, { AgendaDataFromBackend } from "@/components/operation/EventOperation"
import { useBranchStore } from "@/store/branchStore"
import cookies from "js-cookie"

type AgendaDisplay = {
  title: string
  date: string
  time: string
  location: string
  guests: number
  status: "confirmed" | "pending"
  client: string
  phone: string
}

type AgendaData = {
  raw: AgendaDataFromBackend
  display: AgendaDisplay
}

export default function EventOperationPage() {
  const params = useParams()
  const companyId = params.id as string
  const eventId = params.eventid as string

  const [agendaData, setAgendaData] = useState<AgendaData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined)
  const { selectedBranch } = useBranchStore()

  useEffect(() => {
    const user = cookies.get("user")
    if (user && selectedBranch) {
      setEstablishmentId(selectedBranch)
    }
  }, [selectedBranch])

  useEffect(() => {
    const loadEventData = async () => {
      try {
        setLoading(true)
        setError(null)

        const result = await getEventInventory(eventId)
        const event: AgendaDataFromBackend | undefined = Array.isArray(result) ? result[0] : result

        if (!event) {
          setError("No se encontró el evento")
          return
        }

        const display: AgendaDisplay = {
          title: event.event_type || "Sin título",
          date: event.event_date || "Sin fecha",
          time: `${event.event_time_start || ""}${
            event.event_time_end ? ` - ${event.event_time_end}` : ""
          }`,
          location:
            event.sale?.cotizacion?.local_event ||
            event.location ||
            "Sin ubicación",
          guests:
            event.guests_count ||
            event.sale?.cotizacion?.quantity_person ||
            0,
          status: event.status === 1 ? "confirmed" : "pending",
          client: event.sale?.client?.name || "N/A",
          phone: event.sale?.client?.phone || "N/A",
        }

        setAgendaData({ raw: event, display })
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Error al cargar el evento"
        setError(message)
      } finally {
        setLoading(false)
      }
    }

    if (eventId) {
      void loadEventData()
    }
  }, [eventId])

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
    )
  }

  if (error || !agendaData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-destructive">
          {error || "No se pudo cargar el evento"}
        </p>
      </div>
    )
  }

  return (
    <EventOperation
      agendaId={eventId}
      agendaData={agendaData.raw}
      eventData={agendaData.display}
      companyId={companyId}
      establishmentId={establishmentId!}
    />
  )
}
