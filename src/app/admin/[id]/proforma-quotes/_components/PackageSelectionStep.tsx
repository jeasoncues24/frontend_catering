"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { usePackage } from "@/hooks/use-package"
import { Input } from "@/components/ui/input"
import { Check, Package as PackageIcon, Sun, Moon } from "lucide-react"
import { useTypeEvent } from "@/hooks/use-type-events"

interface PackageSelectionStepProps {
  establishmentId: string
  eventType: string
  selectedPackageId?: string
  budgetPerPerson: number
  numberOfGuests: number
  eventDate?: string
  eventDateType?: "fija" | "tentativa"
  eventTimeOfDay?: "dia" | "noche"
  onUpdate: (data: {
    eventType: string
    selectedPackageId?: string
    packageData?: any
    eventDate?: string
    eventDateType?: "fija" | "tentativa"
    eventTimeOfDay?: "dia" | "noche"
  }) => void
  onNext: () => void
  onBack: () => void
}

export function PackageSelectionStep({
  establishmentId,
  eventType,
  selectedPackageId,
  budgetPerPerson,
  numberOfGuests,
  eventDate,
  eventDateType,
  eventTimeOfDay,
  onUpdate,
  onNext,
  onBack,
}: PackageSelectionStepProps) {
  const [selectedEvent, setSelectedEvent] = useState(eventType || "")
  const [selectedPkg, setSelectedPkg] = useState(selectedPackageId || "")
  const [date, setDate] = useState(eventDate || "")
  const [dateType, setDateType] = useState<"fija" | "tentativa">(eventDateType || "tentativa")
  const [timeOfDay, setTimeOfDay] = useState<"dia" | "noche">(eventTimeOfDay || "dia")

  const { packages, loading } = usePackage(establishmentId, 0)
  const { typeEvent } = useTypeEvent(establishmentId, 0)
  const eventTypes = typeEvent.filter((et: any) => et.status === 1)

  // useEffect(() => {
  //   onUpdate({
  //     eventType: selectedEvent,
  //     selectedPackageId: selectedPkg,
  //     eventDate: date,
  //     eventDateType: dateType,
  //     eventTimeOfDay: timeOfDay,
  //   })
  // }, [selectedEvent, selectedPkg, date, dateType, timeOfDay])

  const handleNextClick = async () => {
    const updatedData = {
      eventType: selectedEvent,
      selectedPackageId: selectedPkg,
      eventDate: date || "",
      eventDateType: dateType || "tentativa",
      eventTimeOfDay: timeOfDay || "dia",
    }

    console.log("🔄 Enviando al padre:", updatedData)

    // 🔥 Espera a que el padre actualice
    await Promise.resolve(onUpdate(updatedData))

    // 🔥 Pequeño retraso para asegurar el render antes del desmontaje
    setTimeout(() => {
      onNext()
    }, 50)
  }


  const filteredPackages = packages.filter((pkg: any) => {
    const matchesEvent = !selectedEvent || pkg.event_id === selectedEvent
    const cost = Number(pkg.price_person || 0)
    const matchesBudget = cost <= budgetPerPerson * 1.5
    return matchesEvent && matchesBudget
  })

  const canProceed = selectedEvent && selectedPkg && date

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Tipo de evento y paquete</h2>
        <p className="text-muted-foreground mt-1">
          Selecciona el tipo de evento y elige el paquete que mejor se adapte
        </p>
      </div>

      {/* Selección de tipo de evento */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Tipo de evento
          </CardTitle>
          <CardDescription>
            ¿Qué tipo de evento estás planeando?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="event-type">Selecciona el evento</Label>
            <Select value={selectedEvent} onValueChange={setSelectedEvent}>
              <SelectTrigger id="event-type" className="w-[250px]">
                <SelectValue placeholder="Selecciona un tipo de evento" />
              </SelectTrigger>
              <SelectContent>
                {eventTypes.map((event: any) => (
                  <SelectItem key={event.id} value={event.id}>
                    {event.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Fecha y horario */}
      {selectedEvent && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Fecha y horario del evento
            </CardTitle>
            <CardDescription>
              Información sobre cuándo se realizará el evento
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Fecha */}
            <div className="space-y-2">
              <Label htmlFor="event-date">Fecha del evento</Label>
              <Input
                id="event-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            {/* Tipo de fecha */}
            <div className="space-y-2">
              <Label>Tipo de Fecha</Label>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant={dateType === "fija" ? "default" : "outline"}
                  className="h-auto py-3"
                  onClick={() => setDateType("fija")}
                >
                  <div className="text-center w-full">
                    <p className="font-semibold">Fecha Fija</p>
                    <p className="text-xs opacity-80">Confirmada</p>
                  </div>
                </Button>
                <Button
                  type="button"
                  variant={dateType === "tentativa" ? "default" : "outline"}
                  className="h-auto py-3"
                  onClick={() => setDateType("tentativa")}
                >
                  <div className="text-center w-full">
                    <p className="font-semibold">Fecha Tentativa</p>
                    <p className="text-xs opacity-80">Por confirmar</p>
                  </div>
                </Button>
              </div>
            </div>

            {/* Horario */}
            <div className="space-y-2">
              <Label>Horario del Evento</Label>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant={timeOfDay === "dia" ? "default" : "outline"}
                  className="h-auto py-3"
                  onClick={() => setTimeOfDay("dia")}
                >
                  <Sun className="mr-2 h-5 w-5" />
                  <p className="font-semibold">De día</p>
                </Button>
                <Button
                  type="button"
                  variant={timeOfDay === "noche" ? "default" : "outline"}
                  className="h-auto py-3"
                  onClick={() => setTimeOfDay("noche")}
                >
                  <Moon className="mr-2 h-5 w-5" />
                  <p className="font-semibold">De noche</p>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Paquetes disponibles */}
      {selectedEvent && date && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Paquetes disponibles
            </CardTitle>
            <CardDescription>
              Paquetes dentro del presupuesto de S/ {budgetPerPerson.toFixed(2)} por persona
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <div key={i} className="p-4 border rounded-lg">
                    <Skeleton className="h-6 w-2/3 mb-3" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                ))}
              </div>
            ) : filteredPackages.length === 0 ? (
              <div className="text-center py-12">
                <PackageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hay paquetes disponibles</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  No encontramos paquetes para este tipo de evento con tu presupuesto actual.
                  Puedes continuar sin paquete base y crear una cotización personalizada.
                </p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={onNext}
                >
                  Continuar sin paquete
                </Button>
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredPackages.map((pkg: any) => {
                  const isSelected = selectedPkg === pkg.id
                  const isInBudget = pkg.price_person <= budgetPerPerson
                  const totalCost = pkg.price_person * numberOfGuests

                  return (
                    <div
                      key={pkg.id}
                      className={`relative p-6 border-2 rounded-lg cursor-pointer transition-all ${isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                        }`}
                      onClick={() => setSelectedPkg(pkg.id)}
                    >
                      {isSelected && (
                        <div className="absolute top-4 right-4 rounded-full bg-primary text-primary-foreground p-1">
                          <Check className="h-4 w-4" />
                        </div>
                      )}

                      <div className="space-y-4">
                        <div className="flex items-start justify-between pr-8">
                          <div>
                            <h3 className="text-lg font-semibold">{pkg.name}</h3>
                            {pkg.description && (
                              <p className="text-sm text-muted-foreground mt-1">
                                {pkg.description}
                              </p>
                            )}
                          </div>
                          {!isInBudget && (
                            <Badge variant="secondary" className="bg-amber-100 text-amber-700">
                              Premium
                            </Badge>
                          )}
                        </div>

                        <div className="grid grid-cols-3 gap-4 pt-2 border-t">
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">Por Persona</p>
                            <p className="text-lg font-bold mt-1">S/ {pkg.price_person}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">Invitados</p>
                            <p className="text-lg font-semibold mt-1">{numberOfGuests}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground uppercase tracking-wide">Total</p>
                            <p className="text-lg font-bold mt-1 text-green-600">
                              S/ {totalCost.toLocaleString("es-PE", { minimumFractionDigits: 2 })}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Navegación */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={onBack}>
          Atrás
        </Button>
        <Button onClick={handleNextClick} disabled={!canProceed}>
          Continuar
        </Button>
      </div>
    </div>
  )
}
