"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ChevronLeft, ChevronRight, Plus, Calendar, MapPin, Users, Clock } from "lucide-react"
import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { useBranchStore } from "@/store/branchStore"
import { useAgendaByMonth } from "@/hooks/use-agenda"
import Cookies from "js-cookie"

// ----------------------------------------------------------------------
// DEFINICIÓN DE TIPOS (Para mayor claridad en TypeScript)
// ----------------------------------------------------------------------

interface TransformedEvent {
  id: string;
  title: string;
  date: Date; // Usado solo para formato de fecha de JS, no para comparación crítica.
  dateKey: string; // CLAVE ÚNICA DE FECHA (YYYY-MM-DD)
  startTime: string;
  endTime: string;
  location: string;
  type: string;
  guests: number;
  status: number;
  saleId: string;
  notes: string | null;
}

// ----------------------------------------------------------------------
// HELPERS (Función para crear YYYY-MM-DD de una fecha local)
// ----------------------------------------------------------------------

// Crea una cadena YYYY-MM-DD de una fecha (usando local time) para comparación
const createDateKey = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};


export default function AgendaPage() {
  const params = useParams()
  const { selectedBranch } = useBranchStore()
  const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined)
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const user = Cookies.get('user')
    if (user && selectedBranch) {
      setEstablishmentId(selectedBranch)
    }
    // Asegurar que haya una fecha seleccionada al inicio, para que el sidebar no esté vacío
    if (!selectedDate) {
        setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), new Date().getDate()));
    }
  }, [selectedBranch, selectedDate])

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth() + 1

  const { events, isLoading, error } = useAgendaByMonth(
    establishmentId || "",
    year,
    month,
    refreshKey
  ) as { 
      events: any[]; 
      isLoading: boolean; 
      error: Error | null 
  };
  
  // **SOLUCIÓN AL TIMEZONE: Creación de la clave de fecha YYYY-MM-DD**
  const transformedEvents: TransformedEvent[] = events.map((event) => {
    // 1. Extraer la parte YYYY-MM-DD de la cadena ISO (ignorando 'T' y 'Z')
    const dateKey = event.event_date.split('T')[0]; // Ejemplo: "2025-11-01"
    
    // 2. Crear un objeto Date con la cadena YYYY-MM-DD. Esto fuerza a JS a interpretarlo como
    // el inicio de ese día en hora local, lo cual es útil para la UI, PERO
    // la comparación se hará con la cadena dateKey, que es infalible.
    const localDate = new Date(dateKey); 

    return {
      id: event.id,
      title: event.sale?.client?.name || "Sin título",
      date: localDate,
      dateKey: dateKey, // <-- CLAVE DE COMPARACIÓN
      startTime: event.event_time_start,
      endTime: event.event_time_end || "",
      location: event.sale?.cotizacion?.localEvent?.name || event.location || "Sin ubicación",
      type: event.event_type,
      guests: event.guests_count || event.sale?.cotizacion?.quantity_person || 0,
      status: event.status,
      saleId: event.sale_id,
      notes: event.notes,
    }
  })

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
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ]

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
    setSelectedDate(null) // Deseleccionar al cambiar de mes
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
    setSelectedDate(null) // Deseleccionar al cambiar de mes
  }

  // **FUNCIÓN DE COMPARACIÓN CORREGIDA**
  const getEventsForDate = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
    
    // Crea la clave de fecha del día actual del calendario para comparar
    const calendarDateKey = createDateKey(date); 

    return transformedEvents.filter(event => {
      // Comparación de cadena simple: ¡infalible!
      return event.dateKey === calendarDateKey;
    })
  }

  // **FUNCIÓN DE COMPARACIÓN CORREGIDA**
  const getEventsByDate = () => {
    if (!selectedDate) return []
    
    // Crea la clave de fecha del día seleccionado en el sidebar
    const selectedDateKey = createDateKey(selectedDate);
    
    return transformedEvents.filter(event => {
      // Comparación de cadena simple: ¡infalible!
      return event.dateKey === selectedDateKey;
    })
  }

  const selectedEvents = getEventsByDate()

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-full p-6">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between border-b pb-6">
          <div>
            <h1 className="text-3xl font-semibold text-gray-900">Agenda</h1>
            <p className="mt-1 text-sm text-gray-500">Gestiona tus eventos programados</p>
          </div>
          <Button className="bg-black hover:bg-gray-800 cursor-not-allowed" disabled>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Evento
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Calendar */}
          <div className="lg:col-span-2">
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
                    {/* Empty cells for days before month starts */}
                    {Array.from({ length: startingDayOfWeek }).map((_, i) => (
                      <div key={`empty-${i}`} className="aspect-square" />
                    ))}

                    {/* Days of the month */}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                      const day = i + 1
                      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
                      const events = getEventsForDate(day) // Usa la función corregida
                      const isToday = new Date().toDateString() === date.toDateString()
                      const isSelected = selectedDate?.toDateString() === date.toDateString()

                      return (
                        <button
                          key={day}
                          onClick={() => setSelectedDate(date)}
                          className={`
                            aspect-square rounded-lg border p-2 text-left transition-all hover:border-gray-400
                            ${isSelected ? "border-black bg-gray-50" : "border-gray-200"}
                            ${isToday ? "border-black ring-2 ring-black/30" : ""}
                          `}
                        >
                          <div className={`
                            text-sm font-medium
                            ${isToday ? "text-black font-bold" : "text-gray-700"}
                          `}>
                            {day}
                          </div>
                          {events.length > 0 && (
                              <div className="mt-1 flex flex-col gap-0.5">
                                  {events.slice(0, 2).map((event) => (
                                      <div
                                          key={event.id}
                                          className="text-xs text-gray-800 truncate leading-tight" 
                                      >
                                          {event.title}
                                      </div>
                                  ))}
                                  {events.length > 2 && (
                                      <div className="text-[10px] text-gray-500 font-medium leading-tight">
                                          +{events.length - 2} más
                                      </div>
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

          {/* Events Sidebar */}
          <div>
            <Card className="border border-gray-200">
              <CardContent className="p-6">
                <div className="mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <h3 className="font-semibold text-gray-900">
                    {selectedDate 
                      ? selectedDate.toLocaleDateString('es-ES', { 
                          day: 'numeric', 
                          month: 'long',
                          year: 'numeric'
                        })
                      : "Selecciona una fecha"
                    }
                  </h3>
                </div>

                <div className="space-y-3">
                  {selectedEvents.length === 0 ? (
                    <div className="py-8 text-center">
                      <Calendar className="mx-auto h-12 w-12 text-gray-300" />
                      <p className="mt-2 text-sm text-gray-500">
                        {selectedDate 
                          ? "No hay eventos programados para este día."
                          : "Selecciona una fecha para ver eventos."
                        }
                      </p>
                    </div>
                  ) : (
                    selectedEvents.map((event) => (
                      <Card key={event.id} className="border border-gray-200 hover:border-gray-300 transition-colors cursor-pointer">
                        <CardContent className="p-4">
                          <div className="mb-3 flex items-start justify-between">
                            <h4 className="font-medium text-gray-900">{event.title}</h4>
                            <Badge 
                              variant="outline" 
                              className={event.status === 1 ? "border-green-200 bg-green-50 text-green-700" : event.status === 2 ? "border-yellow-200 bg-yellow-50 text-yellow-700" : "border-red-200 bg-red-50 text-red-700"}
                            >
                              {event.status === 1 ? "Confirmado" : event.status === 2 ? "Pendiente" : "Cancelado"}
                            </Badge>
                          </div>

                          <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-gray-400" />
                              <span>{event.startTime} - {event.endTime || 'Fin no especificado'}</span>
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

                          <div className="mt-3 pt-3 border-t border-gray-100">
                            <Badge variant="outline" className="border-gray-200 text-gray-700">
                              {event.type}
                            </Badge>
                            {event.notes && (
                                <p className="mt-2 text-xs text-gray-500 italic truncate">
                                    Notas: {event.notes}
                                </p>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}