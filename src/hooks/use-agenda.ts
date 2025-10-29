import { getAgendaEvents, getAgendaEventsByMonth } from "@/services/agenda/agendaService"
import { useEffect, useState } from "react"

export const useAgenda = (establishmentId: string, refreshKey: number = 0) => {
  const [events, setEvents] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEvents = async () => {
    if (!establishmentId) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await getAgendaEvents(establishmentId)
      setEvents(response.data || [])
    } catch (err: any) {
      setError(err.message || "Error al cargar los eventos")
      setEvents([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [establishmentId, refreshKey])

  return { events, isLoading, error, refresh: fetchEvents }
}

export const useAgendaByMonth = (
  establishmentId: string, 
  year: number, 
  month: number,
  refreshKey: number = 0
) => {
  const [events, setEvents] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchEvents = async () => {
    if (!establishmentId) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await getAgendaEventsByMonth(establishmentId, year, month)
      setEvents(response.data || [])
    } catch (err: any) {
      setError(err.message || "Error al cargar los eventos")
      setEvents([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [establishmentId, year, month, refreshKey])

  return { events, isLoading, error, refresh: fetchEvents }
}