"use client"

import { useMemo } from "react"

interface Event {
  id: string
  title: string
  date: Date
  startTime: string
  endTime: string
  category: string
  color: string
  guests: number
  status: string
}

interface CalendarGridProps {
  currentDate: Date
  viewMode: "month" | "week" | "day"
  events: Event[]
  onSelectEvent: (event: Event) => void
}

export function CalendarGrid({ currentDate, viewMode, events, onSelectEvent }: CalendarGridProps) {
  const daysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const firstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const monthView = useMemo(() => {
    const days = []
    const totalDays = daysInMonth(currentDate)
    const firstDay = firstDayOfMonth(currentDate)

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(null)
    }

    // Days of the month
    for (let i = 1; i <= totalDays; i++) {
      days.push(i)
    }

    return days
  }, [currentDate])

  const getEventsForDate = (day: number) => {
    return events.filter(
      (event) =>
        event.date.getDate() === day &&
        event.date.getMonth() === currentDate.getMonth() &&
        event.date.getFullYear() === currentDate.getFullYear(),
    )
  }

  if (viewMode === "month") {
    return (
      <div className="p-6">
        {/* Day headers */}
        <div className="mb-4 grid grid-cols-7 gap-2">
          {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sab"].map((day) => (
            <div key={day} className="text-center text-sm font-semibold text-slate-600">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-2">
          {monthView.map((day, index) => (
            <div
              key={index}
              className={`min-h-24 rounded-lg border p-2 ${
                day
                  ? "border-slate-200 bg-white hover:bg-slate-50 cursor-pointer transition-colors"
                  : "border-transparent bg-slate-50"
              }`}
            >
              {day && (
                <>
                  <div className="mb-1 text-sm font-semibold text-slate-900">{day}</div>
                  <div className="space-y-1">
                    {getEventsForDate(day)
                      .slice(0, 2)
                      .map((event) => (
                        <div
                          key={event.id}
                          onClick={() => onSelectEvent(event)}
                          className={`truncate rounded px-2 py-1 text-xs font-medium text-slate-700 cursor-pointer hover:shadow-md transition-shadow ${event.color}`}
                        >
                          {event.title}
                        </div>
                      ))}
                    {getEventsForDate(day).length > 2 && (
                      <div className="text-xs text-slate-500 px-2">+{getEventsForDate(day).length - 2} más</div>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Week view
  if (viewMode === "week") {
    const weekStart = new Date(currentDate)
    weekStart.setDate(currentDate.getDate() - currentDate.getDay())

    const weekDays = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(weekStart)
      date.setDate(date.getDate() + i)
      return date
    })

    const hours = Array.from({ length: 24 }, (_, i) => i)

    return (
      <div className="overflow-x-auto p-6">
        <div className="grid gap-2" style={{ gridTemplateColumns: "80px repeat(7, 1fr)" }}>
          {/* Time column header */}
          <div className="text-xs font-semibold text-slate-600"></div>

          {/* Day headers */}
          {weekDays.map((date) => (
            <div key={date.toISOString()} className="text-center">
              <div className="text-xs font-semibold text-slate-600">
                {date.toLocaleDateString("es-ES", { weekday: "short" })}
              </div>
              <div className="text-lg font-bold text-slate-900">{date.getDate()}</div>
            </div>
          ))}

          {/* Time slots */}
          {hours.map((hour) => (
            <div key={`hour-${hour}`}>
              <div className="text-xs text-slate-500 text-right pr-2">{hour.toString().padStart(2, "0")}:00</div>
            </div>
          ))}

          {/* Events in week view */}
          {weekDays.map((date) => (
            <div key={`day-${date.toISOString()}`} className="space-y-1">
              {getEventsForDate(date.getDate()).map((event) => (
                <div
                  key={event.id}
                  onClick={() => onSelectEvent(event)}
                  className={`rounded px-2 py-1 text-xs font-medium cursor-pointer hover:shadow-md transition-shadow ${event.color}`}
                >
                  <div className="font-semibold">{event.startTime}</div>
                  <div className="truncate">{event.title}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Day view
  return (
    <div className="p-6">
      <div className="mb-6 text-center">
        <h3 className="text-2xl font-bold text-slate-900">
          {currentDate.toLocaleDateString("es-ES", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </h3>
      </div>

      <div className="space-y-3">
        {Array.from({ length: 24 }, (_, i) => i).map((hour) => (
          <div key={hour} className="flex gap-4">
            <div className="w-16 text-sm font-semibold text-slate-600">{hour.toString().padStart(2, "0")}:00</div>
            <div className="flex-1">
              {getEventsForDate(currentDate.getDate())
                .filter((event) => {
                  const eventHour = Number.parseInt(event.startTime.split(":")[0])
                  return eventHour === hour
                })
                .map((event) => (
                  <div
                    key={event.id}
                    onClick={() => onSelectEvent(event)}
                    className={`rounded-lg p-3 cursor-pointer hover:shadow-md transition-shadow ${event.color}`}
                  >
                    <div className="font-semibold text-slate-900">{event.title}</div>
                    <div className="text-sm text-slate-600">
                      {event.startTime} - {event.endTime}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
