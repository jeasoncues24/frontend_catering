"use client"

import { X, Calendar, MapPin, Users, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"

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

interface EventModalProps {
  event: Event | null
  isOpen: boolean
  onClose: () => void
}

export function EventModal({ event, isOpen, onClose }: EventModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-900">{event ? "Detalles del Evento" : "Nuevo Evento"}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {event ? (
            <>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">{event.title}</h3>
                <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
                  {event.category}
                </span>
              </div>

              <div className="space-y-3 border-t border-slate-200 pt-4">
                <div className="flex items-center gap-3 text-slate-700">
                  <Calendar className="h-5 w-5 text-slate-400" />
                  <div>
                    <div className="text-sm font-medium">Fecha</div>
                    <div className="text-sm text-slate-600">
                      {event.date.toLocaleDateString("es-ES", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <Clock className="h-5 w-5 text-slate-400" />
                  <div>
                    <div className="text-sm font-medium">Hora</div>
                    <div className="text-sm text-slate-600">
                      {event.startTime} - {event.endTime}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <MapPin className="h-5 w-5 text-slate-400" />
                  <div>
                    <div className="text-sm font-medium">Ubicación</div>
                    <div className="text-sm text-slate-600">{event.location}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-slate-700">
                  <Users className="h-5 w-5 text-slate-400" />
                  <div>
                    <div className="text-sm font-medium">Invitados</div>
                    <div className="text-sm text-slate-600">{event.guests}</div>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <div className="text-sm font-medium text-slate-900 mb-2">Estado</div>
                <div
                  className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${
                    event.status === "confirmado" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {event.status === "confirmado" ? "✓ Confirmado" : "⏳ Pendiente"}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-600">Cargando formulario...</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 border-t border-slate-200 p-6">
          <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
            Cerrar
          </Button>
          <Button className="flex-1 bg-blue-600 hover:bg-blue-700">{event ? "Editar" : "Crear"}</Button>
        </div>
      </div>
    </div>
  )
}
