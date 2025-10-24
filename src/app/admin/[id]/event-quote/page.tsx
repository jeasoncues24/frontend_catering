"use client"

import { CalendarGrid } from "@/components/agenda/calendar-grid"
import { CalendarHeader } from "@/components/agenda/calendar-header"
import { EventModal } from "@/components/agenda/event-modal"
import { EventsList } from "@/components/agenda/events-list"
import { useState } from "react"

export default function AgendaPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 9, 15))
  const [viewMode, setViewMode] = useState<"month" | "week" | "day">("month")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<any>(null)

  // Mock events data
  const mockEvents = [
    {
      id: "1",
      title: "Boda García - López",
      date: new Date(2025, 9, 18),
      startTime: "14:00",
      endTime: "22:00",
      location: "Salón Casa Blanca",
      category: "Boda",
      color: "bg-pink-100 border-pink-300",
      guests: 150,
      status: "confirmado",
    },
    {
      id: "2",
      title: "Cumpleaños María",
      date: new Date(2025, 9, 20),
      startTime: "18:00",
      endTime: "23:00",
      location: "Jardín Central",
      category: "Cumpleaños",
      color: "bg-purple-100 border-purple-300",
      guests: 80,
      status: "confirmado",
    },
    {
      id: "3",
      title: "Evento Corporativo",
      date: new Date(2025, 9, 22),
      startTime: "09:00",
      endTime: "17:00",
      location: "Centro de Convenciones",
      category: "Corporativo",
      color: "bg-blue-100 border-blue-300",
      guests: 200,
      status: "pendiente",
    },
    {
      id: "4",
      title: "Bautizo Familia Rodríguez",
      date: new Date(2025, 9, 25),
      startTime: "12:00",
      endTime: "18:00",
      location: "Iglesia San José",
      category: "Bautizo",
      color: "bg-green-100 border-green-300",
      guests: 120,
      status: "confirmado",
    },
  ]

  const handleCreateEvent = () => {
    setSelectedEvent(null)
    setIsModalOpen(true)
  }

  const handleSelectEvent = (event: any) => {
    setSelectedEvent(event)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedEvent(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="mx-auto max-w-full p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900">Agenda de Eventos</h1>
          <p className="mt-2 text-slate-600">Gestiona todos tus eventos en un solo lugar</p>
        </div>

        {/* Controls */}
        <CalendarHeader
          currentDate={currentDate}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onDateChange={setCurrentDate}
          onCreateEvent={handleCreateEvent}
        />

        {/* Main Content */}
        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
              <CalendarGrid
                currentDate={currentDate}
                viewMode={viewMode}
                events={mockEvents}
                onSelectEvent={handleSelectEvent}
              />
            </div>
          </div>

          {/* Events List Sidebar */}
          <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
            <EventsList events={mockEvents} onSelectEvent={handleSelectEvent} />
          </div>
        </div>
      </div>

      {/* Event Modal */}
      {isModalOpen && <EventModal event={selectedEvent} isOpen={isModalOpen} onClose={handleCloseModal} />}
    </div>
  )
}
