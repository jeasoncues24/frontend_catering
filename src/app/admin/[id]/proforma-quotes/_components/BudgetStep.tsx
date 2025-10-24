"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { BUDGET_RANGES } from "@/types/quote"
import { Calculator, Users, DollarSign, Info } from "lucide-react"

interface BudgetStepProps {
  budgetPerPerson: number
  numberOfGuests: number
  onUpdate: (data: { budgetPerPerson: number; numberOfGuests: number }) => void
  onNext: () => void
}

export function BudgetStep({ budgetPerPerson, numberOfGuests, onUpdate, onNext }: BudgetStepProps) {
  const [selectedRange, setSelectedRange] = useState<number | null>(
    budgetPerPerson > 0 ? budgetPerPerson : null
  )
  const [customBudget, setCustomBudget] = useState(budgetPerPerson > 0 && !BUDGET_RANGES.find(r => r.value === budgetPerPerson) ? budgetPerPerson : 0)
  const [guests, setGuests] = useState(numberOfGuests || 100)
  const [isCustom, setIsCustom] = useState(false)

  const handleRangeSelect = (value: number) => {
    if (value === 0) {
      setIsCustom(true)
      setSelectedRange(null)
    } else {
      setIsCustom(false)
      setSelectedRange(value)
      setCustomBudget(0)
      onUpdate({ budgetPerPerson: value, numberOfGuests: guests })
    }
  }

  const handleCustomBudgetChange = (value: number) => {
    setCustomBudget(value)
    onUpdate({ budgetPerPerson: value, numberOfGuests: guests })
  }

  const handleGuestsChange = (value: number) => {
    setGuests(value)
    const budget = isCustom ? customBudget : selectedRange || 0
    onUpdate({ budgetPerPerson: budget, numberOfGuests: value })
  }

  const totalEstimate = (isCustom ? customBudget : selectedRange || 0) * guests

  const canProceed = (selectedRange && selectedRange > 0) || (isCustom && customBudget > 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Presupuesto del Evento</h2>
        <p className="text-muted-foreground mt-1">
          Comencemos definiendo el presupuesto por persona y la cantidad de invitados
        </p>
      </div>

      {/* Budget Range Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Rango de inversión por persona
          </CardTitle>
          <CardDescription>
            Selecciona un rango aproximado o ingresa un monto personalizado
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {BUDGET_RANGES.map((range) => (
              <Button
                key={range.label}
                variant={
                  range.value === 0
                    ? isCustom
                      ? "default"
                      : "outline"
                    : selectedRange === range.value
                    ? "default"
                    : "outline"
                }
                className="h-auto py-4 px-6 justify-start"
                onClick={() => handleRangeSelect(range.value)}
              >
                <div className="text-left w-full">
                  <div className="font-semibold text-base">{range.label}</div>
                  {range.value > 0 && (
                    <div className="text-xs opacity-80 mt-1">
                      Valor promedio: S/ {range.value.toFixed(2)}
                    </div>
                  )}
                </div>
              </Button>
            ))}
          </div>

          {/* Custom Budget Input */}
          {isCustom && (
            <div className="pt-4 border-t">
              <Label htmlFor="custom-budget" className="text-sm font-medium">
                Ingresa el monto personalizado por persona
              </Label>
              <div className="relative mt-2">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  S/
                </span>
                <input
                  id="custom-budget"
                  type="number"
                  min="0"
                  step="10"
                  value={customBudget || ""}
                  onChange={(e) => handleCustomBudgetChange(Number(e.target.value))}
                  className="w-full pl-10 pr-4 py-2 border rounded-md"
                  placeholder="0.00"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Number of Guests */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Cantidad de invitados
          </CardTitle>
          <CardDescription>
            ¿Cuántas personas asistirán al evento?
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="guests" className="text-sm font-medium">
                Número de personas
              </Label>
              <input
                id="guests"
                type="number"
                min="1"
                step="1"
                value={guests || ""}
                onChange={(e) => handleGuestsChange(Number(e.target.value))}
                className="w-full mt-2 px-4 py-2 border rounded-md"
                placeholder="100"
              />
            </div>

            {/* Visual slider for quick adjustments */}
            <div className="pt-2">
              <input
                type="range"
                min="10"
                max="500"
                step="10"
                value={guests}
                onChange={(e) => handleGuestsChange(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>10</span>
                <span>500</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Total Estimate Card */}
      {canProceed && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-primary/10 p-3">
                <Calculator className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-muted-foreground">
                  Estimado Total del Evento
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <p className="text-3xl font-bold">
                    S/ {totalEstimate.toLocaleString("es-PE", { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {guests} invitados × S/ {(isCustom ? customBudget : selectedRange || 0).toFixed(2)} por persona
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
              <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-blue-600 dark:text-blue-400">
                Este es un estimado basado en tu presupuesto. El precio final puede variar según los servicios y personalización que elijas.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-end">
        <Button
          size="lg"
          onClick={onNext}
          disabled={!canProceed || guests < 1}
        >
          Continuar
        </Button>
      </div>
    </div>
  )
}
