"use client"

import { useMemo, useRef, useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { History, Sparkles, CheckCircle2, FileText, Clock, Flag, PackageCheck, Truck, AlertCircle } from "lucide-react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { OP_STEPS, type OperationStatus } from "@/types/operation"

type GuideHist = {
  id: string
  type: "dispatch" | "return"
  number: string
  createdAt: string
}

type Props = {
  agendaId: string
  status: OperationStatus
  hasDispatchGuide?: boolean
  hasReturnGuide?: boolean
  onStart?: () => Promise<void>
  onCreateDispatch?: () => Promise<void>
  onConfirmLoaded?: () => Promise<void>
  onMarkInEvent?: () => Promise<void>
  onCreateReturn?: () => Promise<void>
  onReconcileClose?: () => Promise<void>
  useMock?: boolean
  mockStatus?: OperationStatus
  onGuideCreated?: (guide: GuideHist) => void
}

const STATUS_LABEL: Record<OperationStatus, string> = {
  PLANNED: "Planificado",
  PICKING: "Picking",
  LOADED: "Cargado",
  IN_EVENT: "En evento",
  RETURNING: "Retorno",
  RECONCILE: "Conciliación",
  CLOSED: "Cerrado",
}

const STATUS_COLOR: Record<OperationStatus, string> = {
  PLANNED: "bg-amber-100 text-amber-800 border-amber-200",
  PICKING: "bg-blue-100 text-blue-800 border-blue-200",
  LOADED: "bg-purple-100 text-purple-800 border-purple-200",
  IN_EVENT: "bg-green-100 text-green-800 border-green-200",
  RETURNING: "bg-orange-100 text-orange-800 border-orange-200",
  RECONCILE: "bg-indigo-100 text-indigo-800 border-indigo-200",
  CLOSED: "bg-gray-100 text-gray-800 border-gray-200",
}

export default function OperationTimeline({
  agendaId,
  status,
  hasDispatchGuide = false,
  hasReturnGuide = false,
  onStart,
  onCreateDispatch,
  onConfirmLoaded,
  onMarkInEvent,
  onCreateReturn,
  onReconcileClose,
  useMock = false,
  mockStatus = "PLANNED",
  onGuideCreated,
}: Props) {
  const [effStatus, setEffStatus] = useState<OperationStatus>(useMock ? mockStatus : status)
  const [history, setHistory] = useState<GuideHist[]>([])

  useEffect(() => {
    if (!useMock) setEffStatus(status)
  }, [useMock, status])

  const currentIdx = useMemo(
    () =>
      Math.max(
        0,
        OP_STEPS.findIndex((s) => s.key === effStatus),
      ),
    [effStatus],
  )

  const handleGuideCreated = (guide: GuideHist) => {
    setHistory((prev) => [guide, ...prev])
    onGuideCreated?.(guide)
  }

  const cta = useMemo(() => {
    switch (effStatus) {
      case "PLANNED":
        return {
          label: "Iniciar operación",
          icon: Sparkles,
          action: async () => (useMock ? setEffStatus("PICKING") : onStart?.()),
          variant: "default" as const,
          disabled: false,
        }

      case "PICKING":
        if (!hasDispatchGuide) {
          return {
            label: "Generar guía de salida",
            icon: FileText,
            action: async () => {
              await onCreateDispatch?.()
              handleGuideCreated({
                id: Date.now().toString(),
                type: "dispatch",
                number: "GS-" + Date.now().toString().slice(-6),
                createdAt: new Date().toLocaleString("es-ES"),
              })
            },
            variant: "default" as const,
            disabled: false,
            hint: "Requerido para continuar",
          }
        }
        return {
          label: "Confirmar carga completada",
          icon: PackageCheck,
          action: async () => (useMock ? setEffStatus("LOADED") : onConfirmLoaded?.()),
          variant: "default" as const,
          disabled: false,
        }

      case "LOADED":
        return {
          label: "Marcar evento en curso",
          icon: Clock,
          action: async () => (useMock ? setEffStatus("IN_EVENT") : onMarkInEvent?.()),
          variant: "default" as const,
          disabled: false,
        }

      case "IN_EVENT":
        if (!hasReturnGuide) {
          return {
            label: "Generar guía de retorno",
            icon: FileText,
            action: async () => {
              await onCreateReturn?.()
              handleGuideCreated({
                id: Date.now().toString(),
                type: "return",
                number: "GR-" + Date.now().toString().slice(-6),
                createdAt: new Date().toLocaleString("es-ES"),
              })
            },
            variant: "default" as const,
            disabled: false,
            hint: "Requerido para continuar",
          }
        }
        return {
          label: "Iniciar conciliación",
          icon: Truck,
          action: async () => (useMock ? setEffStatus("RECONCILE") : onCreateReturn?.()),
          variant: "default" as const,
          disabled: false,
        }

      case "RETURNING":
        return {
          label: "Conciliar y cerrar",
          icon: Flag,
          action: async () => (useMock ? setEffStatus("RECONCILE") : onReconcileClose?.()),
          variant: "default" as const,
          disabled: false,
        }

      case "RECONCILE":
        return {
          label: "Finalizar operación",
          icon: CheckCircle2,
          action: async () => (useMock ? setEffStatus("CLOSED") : onReconcileClose?.()),
          variant: "default" as const,
          disabled: false,
          hint: "Esto cerrará la operación",
        }

      default:
        return null
    }
  }, [
    effStatus,
    hasDispatchGuide,
    hasReturnGuide,
    useMock,
    onStart,
    onCreateDispatch,
    onConfirmLoaded,
    onMarkInEvent,
    onCreateReturn,
    onReconcileClose,
  ])

  const railRef = useRef<HTMLDivElement>(null)
  const [railHeight, setRailHeight] = useState(0)

  useEffect(() => {
    const el = railRef.current
    if (!el) return
    const obs = new ResizeObserver(() => setRailHeight(el.offsetHeight))
    obs.observe(el)
    setRailHeight(el.offsetHeight)
    return () => obs.disconnect()
  }, [])

  const totalSteps = OP_STEPS.length
  const progressRatio = effStatus === "CLOSED" ? 1 : totalSteps <= 1 ? 0 : currentIdx / (totalSteps - 1)
  const progressHeight = Math.max(0, Math.min(1, progressRatio)) * railHeight

  return (
    <Card className={cn("border-border/40 shadow-sm transition-all duration-300")}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg">Línea de tiempo</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                {/* <Button variant="ghost" size="sm" className="h-8 px-2">
                  <History className="h-4 w-4 mr-1" />
                  <span className="hidden sm:inline">Historial</span>
                </Button> */}
              </SheetTrigger>
              <SheetContent side="right" className="w-[360px] sm:w-[420px]">
                <SheetHeader>
                  <SheetTitle>Historial de guías</SheetTitle>
                </SheetHeader>
                <div className="mt-4 space-y-3">
                  {history.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="h-10 w-10 mx-auto text-muted-foreground/30 mb-2" />
                      <p className="text-sm text-muted-foreground">Sin registros aún.</p>
                    </div>
                  ) : (
                    history.map((h) => (
                      <div
                        key={h.id}
                        className="rounded-lg border bg-card p-3 text-sm hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">
                              {h.type === "dispatch" ? "Guía de salida" : "Guía de retorno"}
                              <span className="text-muted-foreground ml-2">#{h.number}</span>
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">{h.createdAt}</div>
                          </div>
                          <Badge variant="outline" className="text-[10px]">
                            {h.type === "dispatch" ? "Salida" : "Retorno"}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </SheetContent>
            </Sheet>
            <Badge variant="outline" className={cn("text-[11px] font-medium", STATUS_COLOR[effStatus])}>
              {STATUS_LABEL[effStatus]}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="relative">
          <div className="relative ml-2.5">
            <div ref={railRef} aria-hidden className="absolute left-0 top-0 bottom-0 w-px bg-border/60" />
            <div
              aria-hidden
              className="absolute left-0 w-[3px] rounded bg-primary/70 transition-all duration-500 ease-out"
              style={{ height: progressHeight, top: 0 }}
            />
          </div>

          <ol className="space-y-4">
            {OP_STEPS.map((s, i) => {
              const done = i < currentIdx || effStatus === "CLOSED"
              const active = i === currentIdx && effStatus !== "CLOSED"

              const showDispatchButton = s.key === "PICKING" && (done || active) && hasDispatchGuide
              const showReturnButton = s.key === "RETURNING" && (done || active) && hasReturnGuide

              return (
                <li key={s.key} className="relative flex items-start gap-3">
                  <div className="relative z-10 mt-0.5">
                    <div
                      className={cn(
                        "h-5 w-5 rounded-full border-2 flex items-center justify-center text-[11px] font-medium transition-all duration-300",
                        done
                          ? "bg-green-600 text-white border-green-600 shadow-sm"
                          : active
                            ? "bg-primary text-white border-primary shadow-[0_0_0_4px] shadow-primary/20 scale-110"
                            : "bg-background text-muted-foreground/70 border-border",
                      )}
                    >
                      {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <span>{i + 1}</span>}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={cn(
                          "text-sm font-medium transition-colors",
                          done && "text-muted-foreground/70",
                          active && "text-foreground font-semibold",
                        )}
                      >
                        {s.label}
                      </span>
                      {s.hint && !done && (
                        <Badge
                          variant="outline"
                          className={cn("text-[10px]", active && "border-primary/30 bg-primary/5")}
                        >
                          {s.hint}
                        </Badge>
                      )}
                      {showDispatchButton && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-6 px-2 text-[11px] bg-transparent"
                          onClick={onCreateDispatch}
                        >
                          <FileText className="h-3 w-3 mr-1" />
                          Ver guía de salida
                        </Button>
                      )}
                      {showReturnButton && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-6 px-2 text-[11px] bg-transparent"
                          onClick={onCreateReturn}
                        >
                          <FileText className="h-3 w-3 mr-1" />
                          Ver guía de retorno
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>

        {effStatus === "PICKING" && !hasDispatchGuide && (
          <div className="rounded-lg border-2 border-amber-200 bg-amber-50 p-3 text-sm">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-amber-900">Guía de salida requerida</p>
                <p className="text-xs text-amber-700 mt-1">
                  Debes generar la guía de salida antes de confirmar la carga.
                </p>
              </div>
            </div>
          </div>
        )}

        {effStatus === "IN_EVENT" && !hasReturnGuide && (
          <div className="rounded-lg border-2 border-amber-200 bg-amber-50 p-3 text-sm">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-amber-900">Guía de retorno requerida</p>
                <p className="text-xs text-amber-700 mt-1">
                  Debes generar la guía de retorno antes de iniciar la conciliación.
                </p>
              </div>
            </div>
          </div>
        )}

        {cta && (
          <div className="pt-1 space-y-2">
            <Button
              onClick={cta.action}
              variant={cta.variant}
              size="lg"
              disabled={cta.disabled}
              className={cn("w-full font-medium transition-all", cta.disabled && "opacity-50 cursor-not-allowed")}
            >
              {cta.label}
            </Button>
            {cta.hint && (
              <div className="flex items-center justify-center gap-1.5 text-amber-600">
                <AlertCircle className="h-3.5 w-3.5" />
                <p className="text-[11px] font-medium">{cta.hint}</p>
              </div>
            )}
            {!cta.hint && (
              <p className="text-[11px] text-muted-foreground text-center leading-relaxed">
                {effStatus === "PLANNED"
                  ? "Este paso dará inicio formal a la operación del evento"
                  : effStatus === "RECONCILE"
                    ? "Confirma los cambios y cierra la operación"
                    : "Continúa con el siguiente paso del flujo operativo"}
              </p>
            )}
          </div>
        )}

        {effStatus === "CLOSED" && (
          <div className="rounded-lg border-2 border-green-200 bg-green-50 text-green-800 p-4 text-sm">
            <div className="flex items-center gap-2 font-medium mb-1">
              <CheckCircle2 className="h-4 w-4" />
              Operación completada
            </div>
            <p className="text-xs text-green-700 leading-relaxed">
              Todas las etapas han sido finalizadas. Revisa las guías y conciliación en logistica.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
