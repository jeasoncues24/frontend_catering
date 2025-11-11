"use client"

import { useBranchStore } from "@/store/branchStore"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import cookies from "js-cookie"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Search,
  Calendar,
  Users,
  DollarSign,
  Utensils,
  MoreHorizontal,
  FileText,
  RotateCcw,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Navigation,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { useLogisticEvents } from "@/hooks/use-logistics"

// ===== Tipos =====

type LogisticEvent = {
  id: string
  name: string
  client: string
  email?: string
  date: string | Date
  time: string
  status: number
  pax: number
  total: number
  paid: number
  pending: number
}

type UseLogisticEventsResult = {
  events: LogisticEvent[]
  loading: boolean
  error: string | null
  refetch: () => void
}

type StatusConfig = {
  label: string
  color: string
  icon: LucideIcon
}

type MetricCardProps = {
  label: string
  value: string | number
  subtext?: string
  icon: LucideIcon
}

interface LogisticPageParams {
  id: string
}

// ===== Helpers =====

const getStatusConfig = (status: number): StatusConfig => {
  const configs: Record<number, StatusConfig> = {
    1: {
      label: "Confirmado",
      color: "bg-green-50 text-green-700 border-green-200",
      icon: CheckCircle2,
    },
    2: {
      label: "Pendiente",
      color: "bg-amber-50 text-amber-700 border-amber-200",
      icon: AlertCircle,
    },
    4: {
      label: "Completada",
      color: "bg-blue-50 text-blue-700 border-blue-200",
      icon: CheckCircle2,
    },
    3: {
      label: "Cancelado",
      color: "bg-red-50 text-red-700 border-red-200",
      icon: AlertCircle,
    },
  }

  return configs[status] || configs[2]
}

const MetricCard = ({ label, value, subtext, icon: Icon }: MetricCardProps) => (
  <Card className="p-4 bg-white hover:shadow-sm transition-shadow">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <p className="text-sm text-slate-600 font-medium">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
        {subtext && <p className="text-xs text-slate-500 mt-1">{subtext}</p>}
      </div>
      <Icon className="w-5 h-5 text-slate-400 mt-1" />
    </div>
  </Card>
)

const formatDate = (isoDate: string | Date): string => {
  let date: Date

  if (typeof isoDate === "string") {
    const dateOnly = isoDate.split("T")[0]
    const [y, m, d] = dateOnly.split("-").map(Number)
    date = new Date(y, m - 1, d)
  } else {
    date = isoDate
  }

  return date.toLocaleDateString("es-PE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

// ===== Page =====

export default function LogisticPage() {
  const params = useParams() as unknown as LogisticPageParams
  const router = useRouter()
  const companyId = params.id

  const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "1" | "2" | "4">("all")

  const { selectedBranch } = useBranchStore()

  const { events, loading, error, refetch } =
    useLogisticEvents(establishmentId) as UseLogisticEventsResult

  useEffect(() => {
    const user = cookies.get("user")
    if (user && selectedBranch) {
      setEstablishmentId(selectedBranch)
    }
  }, [selectedBranch])

  // Métricas
  const totalEvents = events.length
  const inProgressCount = events.filter((e) => e.status === 1).length
  const completedCount = events.filter((e) => e.status === 4).length
  const completionRate =
    totalEvents > 0 ? Math.round((completedCount / totalEvents) * 100) : 0

  const totalPax = events.reduce((sum, e) => sum + (e.pax || 0), 0)
  const totalRevenue = events.reduce((sum, e) => sum + (e.total || 0), 0)
  const totalPaid = events.reduce((sum, e) => sum + (e.paid || 0), 0)

  const upcomingEvent = events.find((e) => e.status !== 4)

  // Filtro
  const filteredEvents = events.filter((event) => {
    const term = searchTerm.toLowerCase().trim()

    const matchesSearch =
      !term ||
      event.name.toLowerCase().includes(term) ||
      event.client.toLowerCase().includes(term) ||
      event.id.toLowerCase().includes(term)

    const matchesStatus =
      statusFilter === "all" ||
      event.status.toString() === statusFilter

    return matchesSearch && matchesStatus
  })

  if (error) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            Error al cargar eventos
          </h2>
          <p className="text-slate-600 mb-4">{error}</p>
          <Button onClick={refetch}>Reintentar</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-full mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Logística de Eventos
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Gestiona el catering y seguimiento de tus eventos en proceso
          </p>
        </div>

        {/* Métricas */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Card key={i} className="p-4 bg-white animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-2/3 mb-2" />
                <div className="h-8 bg-slate-200 rounded w-1/2" />
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <MetricCard
              label="Eventos confirmados"
              value={inProgressCount}
              subtext={`de ${totalEvents} totales`}
              icon={Utensils}
            />
            <MetricCard
              label="Tasa de finalización"
              value={`${completionRate}%`}
              subtext={`${completedCount} completados`}
              icon={CheckCircle2}
            />
            <MetricCard
              label="Pax totales"
              value={totalPax.toLocaleString()}
              subtext="Personas esperadas"
              icon={Users}
            />
            <MetricCard
              label="Ingresos"
              value={`S/ ${(totalRevenue / 1000).toFixed(0)}k`}
              subtext={`Pagado: S/ ${(totalPaid / 1000).toFixed(0)}k`}
              icon={DollarSign}
            />
            <MetricCard
              label="Próximo evento"
              value={
                upcomingEvent
                  ? upcomingEvent.name.split(" ")[0]
                  : "N/A"
              }
              subtext={
                upcomingEvent
                  ? formatDate(upcomingEvent.date)
                  : "Sin eventos"
              }
              icon={Calendar}
            />
          </div>
        )}

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="Buscar por evento, cliente o ID..."
              className="pl-10 h-10 py-2 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600 border-0"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Select
            value={statusFilter}
            onValueChange={(value: "all" | "1" | "2" | "4") =>
              setStatusFilter(value)
            }
          >
            <SelectTrigger className="w-48 h-12 py-2 rounded-lg bg-gray-100 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600 border-0">
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="1">Confirmado</SelectItem>
              <SelectItem value="2">Pendiente</SelectItem>
              <SelectItem value="4">Completada</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Tabla */}
        <div>
          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                <Utensils className="h-12 w-12 mb-4 text-slate-300" />
                <p className="text-lg font-medium">
                  No hay eventos disponibles
                </p>
                <p className="text-sm">
                  Los eventos aparecerán aquí cuando se confirmen
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-slate-600 font-semibold">
                      Evento
                    </TableHead>
                    <TableHead className="text-slate-600 font-semibold">
                      Cliente
                    </TableHead>
                    <TableHead className="text-slate-600 font-semibold">
                      Fecha / Hora
                    </TableHead>
                    <TableHead className="text-slate-600 font-semibold text-center">
                      Pax
                    </TableHead>
                    <TableHead className="text-slate-600 font-semibold">
                      Estado
                    </TableHead>
                    <TableHead className="text-slate-600 font-semibold text-right">
                      Monto / Pagado
                    </TableHead>
                    <TableHead className="text-slate-600 font-semibold text-right">
                      Acciones
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEvents.map((event) => {
                    const statusConfig = getStatusConfig(event.status)
                    const StatusIcon = statusConfig.icon
                    const isPaid = event.paid === event.total

                    return (
                      <TableRow
                        key={event.id}
                        className="border-slate-200 hover:bg-slate-50"
                      >
                        <TableCell>
                          <div>
                            <p className="font-semibold text-slate-900 text-sm">
                              {event.name}
                            </p>
                            <p className="text-xs text-slate-500">{event.id}</p>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div>
                            <p className="text-sm text-slate-900">
                              {event.client}
                            </p>
                            {event.email && (
                              <p className="text-xs text-slate-500">
                                {event.email}
                              </p>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-slate-400" />
                            <div>
                              <p className="text-sm text-slate-900">
                                {formatDate(event.date)}
                              </p>
                              <p className="text-xs text-slate-500">
                                {event.time}
                              </p>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell className="text-center">
                          <Badge
                            variant="outline"
                            className="bg-slate-100 text-slate-700 border-slate-200"
                          >
                            {event.pax}
                          </Badge>
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant="outline"
                            className={statusConfig.color}
                          >
                            <StatusIcon className="w-4 h-4 mr-1" />
                            {statusConfig.label}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-right">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              S/ {event.total.toLocaleString()}
                            </p>
                            <p
                              className={`text-xs ${
                                isPaid
                                  ? "text-green-600"
                                  : "text-amber-600"
                              }`}
                            >
                              {isPaid
                                ? "Pagado"
                                : `Pendiente: S/ ${event.pending.toLocaleString()}`}
                            </p>
                          </div>
                        </TableCell>

                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-56"
                            >
                              <DropdownMenuItem
                                className="cursor-pointer gap-2"
                                onClick={() =>
                                  router.push(
                                    `/admin/${companyId}/event-quote/${event.id}`,
                                  )
                                }
                              >
                                <Navigation className="w-4 h-4" />
                                <span>Ver tracking</span>
                              </DropdownMenuItem>

                              {!isPaid && (
                                <DropdownMenuItem
                                  className="cursor-pointer gap-2"
                                  onClick={() =>
                                    router.push(
                                      `/admin/${companyId}/sales`,
                                    )
                                  }
                                >
                                  <DollarSign className="w-4 h-4" />
                                  <span>Generar pago</span>
                                </DropdownMenuItem>
                              )}

                              <DropdownMenuItem className="cursor-pointer gap-2">
                                <FileText className="w-4 h-4" />
                                <span>Ver historial de guías</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </div>

          <div className="p-4 border-t border-slate-200 text-sm text-slate-600 flex items-center justify-between">
            <span>
              Mostrando {filteredEvents.length} de {totalEvents} eventos
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={refetch}
              disabled={loading}
            >
              <RotateCcw
                className={`h-4 w-4 mr-2 ${
                  loading ? "animate-spin" : ""
                }`}
              />
              Actualizar
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
