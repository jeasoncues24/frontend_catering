"use client"

import { Calendar, MapPin, Users } from "lucide-react"

interface Event {
  id: string
  title: string
  date: Date
  startTime: string
  endTime: string
  location: string
  category: string
  color: string
  guests: number
  status: string
}

interface EventsListProps {
  events: Event[]
  onSelectEvent: (event: Event) => void
}

export function EventsList({ events, onSelectEvent }: EventsListProps) {
  const upcomingEvents = events.sort((a, b) => a.date.getTime() - b.date.getTime())

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-slate-200 p-4">
        <h3 className="font-semibold text-slate-900">Próximos Eventos</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {upcomingEvents.map((event) => (
          <div
            key={event.id}
            onClick={() => onSelectEvent(event)}
            className={`rounded-lg p-3 cursor-pointer transition-all hover:shadow-md ${event.color}`}
          >
            <h4 className="font-semibold text-slate-900 text-sm mb-2">{event.title}</h4>

            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <Calendar className="h-3 w-3" />
                {event.date.toLocaleDateString("es-ES")}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3 w-3" />
                {event.location}
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-3 w-3" />
                {event.guests} invitados
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between">
              <span className="inline-block rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                {event.category}
              </span>
              <span
                className={`text-xs font-medium ${
                  event.status === "confirmado" ? "text-green-600" : "text-yellow-600"
                }`}
              >
                {event.status === "confirmado" ? "✓ Confirmado" : "Pendiente"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
