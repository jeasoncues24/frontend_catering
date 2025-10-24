"use client"

import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"

interface CalendarHeaderProps {
  currentDate: Date
  viewMode: "month" | "week" | "day"
  onViewModeChange: (mode: "month" | "week" | "day") => void
  onDateChange: (date: Date) => void
  onCreateEvent: () => void
}

export function CalendarHeader({
  currentDate,
  viewMode,
  onViewModeChange,
  onDateChange,
  onCreateEvent,
}: CalendarHeaderProps) {
  const monthYear = currentDate.toLocaleDateString("es-ES", {
    month: "long",
    year: "numeric",
  })

  const handlePrevious = () => {
    const newDate = new Date(currentDate)
    if (viewMode === "month") {
      newDate.setMonth(newDate.getMonth() - 1)
    } else if (viewMode === "week") {
      newDate.setDate(newDate.getDate() - 7)
    } else {
      newDate.setDate(newDate.getDate() - 1)
    }
    onDateChange(newDate)
  }

  const handleNext = () => {
    const newDate = new Date(currentDate)
    if (viewMode === "month") {
      newDate.setMonth(newDate.getMonth() + 1)
    } else if (viewMode === "week") {
      newDate.setDate(newDate.getDate() + 7)
    } else {
      newDate.setDate(newDate.getDate() + 1)
    }
    onDateChange(newDate)
  }

  const handleToday = () => {
    onDateChange(new Date())
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Date Navigation */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={handlePrevious} className="h-9 w-9 bg-transparent">
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <div className="min-w-40 text-center">
          <h2 className="text-lg font-semibold capitalize text-slate-900">{monthYear}</h2>
        </div>

        <Button variant="outline" size="icon" onClick={handleNext} className="h-9 w-9 bg-transparent">
          <ChevronRight className="h-4 w-4" />
        </Button>

        <Button variant="outline" onClick={handleToday} className="text-sm bg-transparent">
          Hoy
        </Button>
      </div>

      {/* View Mode & Create */}
      <div className="flex items-center gap-2">
        <div className="flex gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
          {(["month", "week", "day"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => onViewModeChange(mode)}
              className={`px-3 py-1.5 text-sm font-medium rounded transition-colors ${
                viewMode === mode ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {mode === "month" ? "Mes" : mode === "week" ? "Semana" : "Día"}
            </button>
          ))}
        </div>

        <Button onClick={onCreateEvent} className="gap-2 bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4" />
          Nuevo Evento
        </Button>
      </div>
    </div>
  )
}
