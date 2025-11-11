"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Cookies from "js-cookie"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar,
  MapPin,
  Users,
  Clock,
  Truck,
  Eye,
} from "lucide-react"

import { useBranchStore } from "@/store/branchStore"
import { useAgendaByMonth } from "@/hooks/use-agenda"

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

// ----------------------------------------------------
// Tipos
// ----------------------------------------------------
interface TransformedEvent {
  id: string
  title: string
  date: Date
  dateKey: string
  startTime: string
  endTime: string
  location: string
  type: string
  guests: number
  status: number
  saleId: string
  notes: string | null
  proforma: string
}

// ----------------------------------------------------
// Helpers
// ----------------------------------------------------

// YYYY-MM-DD a string
const createDateKey = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

// parsear YYYY-MM-DD a fecha local (para que NO reste un día)
const parseDateKeyToLocal = (dateKey: string): Date => {
  const [y, m, d] = dateKey.split("-").map(Number)
  return new Date(y, m - 1, d)
}

// formatear YYYY-MM-DD directamente
const formatDateFromKey = (dateKey: string) => {
  const [y, m, d] = dateKey.split("-").map(Number)
  return new Date(y, m - 1, d).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

// color lateral según estado
const getEventStatusColor = (status: number) => {
  switch (status) {
    case 1:
      return "bg-emerald-500"
    case 2:
      return "bg-amber-400"
    case 4: 
      return "bg-blue-500"
    default:
      return "bg-rose-400"
  }
}

export default function AgendaPage() {
  const params = useParams()
  const companyId = params.id as string
  const router = useRouter()
  const { selectedBranch } = useBranchStore()

  const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null)
  const [refreshKey] = useState(0)

  // cargar sucursal
  useEffect(() => {
    const user = Cookies.get("user")
    if (user && selectedBranch) {
      setEstablishmentId(selectedBranch)
    }
  }, [selectedBranch])

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth() + 1

  const { events, isLoading } = useAgendaByMonth(
    establishmentId || "",
    year,
    month,
    refreshKey
  ) as {
    events: any[]
    isLoading: boolean
    error: Error | null
  }

  // ----------------------------------------------------
  // Normalización (con fecha local real)
  // ----------------------------------------------------
  const transformedEvents: TransformedEvent[] = events.map((event) => {
    const dateKey = event.event_date.split("T")[0] // "2025-11-01"
    const localDate = parseDateKeyToLocal(dateKey)

    return {
      id: event.id,
      title: event.sale?.client?.name || "Sin título",
      date: localDate,
      dateKey,
      startTime: event.event_time_start,
      endTime: event.event_time_end || "",
      location: event.sale?.cotizacion?.localEvent?.name || event.location || "Sin ubicación",
      type: event.event_type,
      guests: event.guests_count || event.sale?.cotizacion?.quantity_person || 0,
      status: event.status,
      saleId: event.sale_id,
      notes: event.notes,
      proforma: event.sale?.cotizacion_id,
    }
  })

  // ----------------------------------------------------
  // utilidades de calendario
  // ----------------------------------------------------
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()
    return { daysInMonth, startingDayOfWeek, year, month }
  }

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate)

  const monthNames = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ]

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
    setSelectedDate(null)
    setSelectedEventId(null)
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
    setSelectedDate(null)
    setSelectedEventId(null)
  }

  const getEventsForDate = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
    const calendarDateKey = createDateKey(date)
    return transformedEvents.filter((event) => event.dateKey === calendarDateKey)
  }

  const getEventsByDate = () => {
    if (!selectedDate) return []
    const selectedDateKey = createDateKey(selectedDate)
    return transformedEvents.filter((event) => event.dateKey === selectedDateKey)
  }

  const selectedEvents = getEventsByDate()
  // const selectedEvent = selectedEvents.find((ev) => ev.id === selectedEventId) || null

  // const isToday = (date: Date | null) => {
  //   if (!date) return false
  //   const today = new Date()
  //   return today.toDateString() === date.toDateString()
  // }

  // Validar si el evento puede iniciar seguimiento (faltando 2 días o menos)
  const canStartEventTracking = (eventDate: Date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Normalizar a medianoche
    
    const event = new Date(eventDate)
    event.setHours(0, 0, 0, 0) // Normalizar a medianoche
    
    const diffTime = event.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    return diffDays <= 2 // Permite iniciar si faltan 2 días o menos
  }

  // Obtener días faltantes para el evento
  const getDaysUntilEvent = (eventDate: Date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const event = new Date(eventDate)
    event.setHours(0, 0, 0, 0)
    
    const diffTime = event.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    return diffDays
  }

  const showAgenda = !!selectedDate

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-full p-6">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between pb-2">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">Agenda</h1>
            <p className="mt-1 text-sm text-gray-500">Gestiona tus eventos programados</p>
          </div>
          <Button className="bg-black hover:bg-gray-800 cursor-not-allowed" disabled>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Evento
          </Button>
        </div>

        {/* GRID DINÁMICO */}
        <div className={showAgenda ? "grid gap-6 lg:grid-cols-3" : "grid gap-6 lg:grid-cols-1"}>
          {/* 1. CALENDARIO */}
          <div className={showAgenda ? "lg:col-span-2" : "lg:col-span-1"}>
            <Card className="border border-gray-200">
              <CardContent className="p-6">
                {/* Calendar Header */}
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                  </h2>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={previousMonth}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={nextMonth}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Days of week */}
                <div className="mb-2 grid grid-cols-7 gap-2">
                  {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((day) => (
                    <div key={day} className="py-2 text-center text-xs font-medium text-gray-500">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Calendar Grid */}
                {isLoading ? (
                  <div className="grid grid-cols-7 gap-2">
                    {Array.from({ length: 35 }).map((_, i) => (
                      <Skeleton key={i} className="aspect-square" />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-7 gap-2">
                    {/* Empty cells */}
                    {Array.from({ length: startingDayOfWeek }).map((_, i) => (
                      <div key={`empty-${i}`} className="aspect-square" />
                    ))}

                    {/* Days */}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                      const day = i + 1
                      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
                      const eventsDay = getEventsForDate(day)
                      const today = new Date().toDateString() === date.toDateString()
                      const dayIsSelected = selectedDate?.toDateString() === date.toDateString()

                      return (
                        <button
                          key={day}
                          onClick={() => {
                            setSelectedDate(date)
                            setSelectedEventId(null)
                          }}
                          className={`
                            aspect-square rounded-xl border p-2 text-left transition-all
                            ${dayIsSelected ? "border-slate-900 bg-slate-50 shadow-sm" : "border-slate-200 hover:border-slate-400"}
                            ${today ? "ring-2 ring-slate-900/30" : ""}
                            ${eventsDay.length > 0 ? "relative pt-2" : ""}
                          `}
                        >
                          {/* número + contador */}
                          <div className="flex items-start justify-between gap-1 mb-1">
                            <span
                              className={`text-sm font-medium ${
                                today ? "text-slate-900" : "text-slate-700"
                              }`}
                            >
                              {day}
                            </span>
                            {eventsDay.length > 0 && (
                              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-900/5 px-1 text-[10px] font-semibold text-slate-700">
                                {eventsDay.length}
                              </span>
                            )}
                          </div>

                          {/* eventos del día como chips */}
                          {eventsDay.length > 0 && (
                            <div className="flex flex-col gap-1">
                              {eventsDay.slice(0, 2).map((ev) => (
                                <div
                                  key={ev.id}
                                  className={`
                                    flex w-full items-center gap-2 rounded-lg bg-white
                                    border border-slate-100 shadow-sm
                                    ${dayIsSelected ? "ring-1 ring-slate-200" : ""}
                                    min-h-[54px] px-3
                                  `}
                                >
                                  {/* barrita lateral de estado */}
                                  <div
                                    className={`h-10 w-1 rounded-full ${getEventStatusColor(ev.status)}`}
                                  />

                                  {/* contenido */}
                                  <div className="flex-1 min-w-0 py-2">
                                    <p className="truncate text-[12px] font-semibold text-slate-900 leading-5">
                                      {ev.title}
                                    </p>
                                    <p className="flex items-center gap-1 text-[11px] text-slate-400 leading-4">
                                      <Clock className="h-3 w-3" />
                                      {ev.startTime}
                                    </p>
                                  </div>
                                </div>
                              ))}

                              {eventsDay.length > 2 && (
                                <p className="text-[10px] text-slate-400 font-medium">
                                  +{eventsDay.length - 2} más
                                </p>
                              )}
                            </div>
                          )}



                        </button>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* 2. AGENDA DEL DÍA */}
          {showAgenda && (
            <div className="space-y-4">
              <Card className="border border-gray-200">
                <CardContent className="p-6">
                  <div className="mb-4 flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <h3 className="font-semibold text-gray-900">
                      {selectedDate
                        ? selectedDate.toLocaleDateString("es-ES", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : "Selecciona una fecha"}
                    </h3>
                  </div>

                  <div className="space-y-3">
                    {selectedEvents.length === 0 ? (
                      <div className="py-8 text-center">
                        <Calendar className="mx-auto h-12 w-12 text-gray-300" />
                        <p className="mt-2 text-sm text-gray-500">No hay eventos programados para este día.</p>
                      </div>
                    ) : (
                      selectedEvents.map((event) => {
                        const isSelectedEvent = event.id === selectedEventId
                        return (
                          <Card
                            key={event.id}
                            onClick={() => setSelectedEventId(event.id)}
                            className={`border transition-colors cursor-pointer ${
                              isSelectedEvent ? "border-blue-500 bg-gray-50" : "border-gray-200 hover:border-gray-300"
                            }`}
                          >
                            <CardContent className="p-4">
                              <div className="mb-3 flex items-start justify-between">
                                <h4 className="font-medium text-gray-900">{event.title}</h4>
                                <Badge
                                  variant="outline"
                                  className={
                                    event.status === 1
                                      ? "border-green-200 bg-green-50 text-green-700"
                                      : event.status === 2
                                      ? "border-yellow-200 bg-yellow-50 text-yellow-700"
                                      : event.status === 4 
                                      ? "border-blue-200 bg-blue-50 text-blue-700"
                                      : "border-red-200 bg-red-50 text-red-700"
                                  }
                                >
                                  {event.status === 1 ? "Confirmado" : event.status === 2 ? "Pendiente" : event.status === 4 ? "Completada" : "Cancelado"}
                                </Badge>
                              </div>

                              <div className="space-y-2 text-sm text-gray-600">
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4 text-gray-400" />
                                  <span>
                                    {event.startTime} - {event.endTime || "Fin no especificado"}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4 text-gray-400" />
                                  <span>{event.location}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Users className="h-4 w-4 text-gray-400" />
                                  <span>{event.guests} invitados</span>
                                </div>
                              </div>

                              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 justify-between">
                                <Badge variant="outline" className="border-gray-200 text-gray-700">
                                  {event.type}
                                </Badge>

                                {/* Sheet solo si este es el evento seleccionado */}
                                {isSelectedEvent && (
                                  <Sheet>
                                    <SheetTrigger asChild>
                                      <Button size="sm" variant="outline">
                                        Seguimiento de operación
                                      </Button>
                                    </SheetTrigger>
                                    <SheetContent className="flex flex-col gap-4 sm:max-w-md">
                                      <SheetHeader>
                                        <SheetTitle>Operación del evento</SheetTitle>
                                        <SheetDescription>Cliente: {event.title}</SheetDescription>
                                      </SheetHeader>

                                      {/* INFO GENERAL */}
                                      <div className="space-y-3 m-4 rounded-lg border bg-muted/40 p-3 text-sm">
                                        <p className="flex items-center gap-2">
                                          <Calendar className="h-4 w-4 text-gray-400" />
                                          {formatDateFromKey(event.dateKey)} · {event.startTime}
                                        </p>
                                        <p className="flex items-center gap-2">
                                          <MapPin className="h-4 w-4 text-gray-400" />
                                          {event.location}
                                        </p>
                                        <p className="flex items-center gap-2">
                                          <Users className="h-4 w-4 text-gray-400" />
                                          {event.guests} invitados
                                        </p>
                                        <p className="flex items-center gap-2">
                                          <span className="text-xs text-gray-500">Estado:</span>
                                          <Badge
                                            variant="outline"
                                            className={
                                              event.status === 1
                                                ? "border-green-200 bg-green-50 text-green-700"
                                                : event.status === 2
                                                ? "border-yellow-200 bg-yellow-50 text-yellow-700"
                                                : event.status === 4 
                                                ? "border-blue-200 bg-blue-50 text-blue-700"
                                                : "border-red-200 bg-red-50 text-red-700"
                                            }
                                          >
                                            {event.status === 1
                                              ? "Confirmado"
                                              : event.status === 2
                                              ? "Pendiente"
                                              : event.status === 4
                                              ? "Completada"
                                              : "Cancelado"}
                                          </Badge>
                                        </p>
                                        {event.notes && (
                                          <p className="text-xs text-gray-500 italic">Notas: {event.notes}</p>
                                        )}
                                      </div>

                                      {/* ACCIONES */}
                                      <div className="space-y-2 m-4">
                                        <Button
                                          className="w-full flex items-center gap-2"
                                          onClick={() => {
                                            router.push(`/admin/${companyId}/event-quote/${event.id}`)
                                          }}
                                          disabled={event.status !== 1 || !canStartEventTracking(event.date)}
                                        >
                                          <Truck className="h-4 w-4" />
                                          Seguimiento
                                        </Button>

                                        {event.status === 1 && !canStartEventTracking(event.date) && (
                                          <p className="text-[11px] text-amber-600 bg-amber-50 border border-amber-200 rounded p-2">
                                            Podrás iniciar el seguimiento faltando 2 días o menos. 
                                            Faltan {getDaysUntilEvent(event.date)} días para este evento.
                                          </p>
                                        )}

                                        <Button
                                          variant="outline"
                                          className="w-full"
                                          onClick={() =>
                                            router.push(`/admin/${companyId}/proforma-quotes/${event.proforma}`)
                                          }
                                        >
                                          <Eye className="h-4 w-4" />
                                          Ver proforma del evento
                                        </Button>

                                        {!canStartEventTracking(event.date) && getDaysUntilEvent(event.date) > 2 && (
                                          <p className="text-[11px] text-gray-400">
                                            El seguimiento operativo estará disponible 2 días antes del evento.
                                          </p>
                                        )}
                                      </div>
                                    </SheetContent>
                                  </Sheet>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        )
                      })
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}