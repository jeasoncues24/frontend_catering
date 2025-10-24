"use client"

import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { useQuotes } from "@/hooks/use-quotes"
import { Quote, QUOTE_STATUS_LABELS } from "@/types/quote"
import {
  Plus,
  Search,
  Eye,
  MoreVertical,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle2,
  Trash,
  ClipboardClock
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useBranchStore } from "@/store/branchStore"
import cookies from "js-cookie"

export default function QuotesPage() {
  const params = useParams()
  const router = useRouter()
  const companyId = params.id as string
  const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined);
  const { selectedBranch } = useBranchStore();

  useEffect(() => {

    const user = cookies.get('user');
    if ( user ) {
        if ( selectedBranch ) {
            setEstablishmentId(selectedBranch)
        }
    }

  }, [selectedBranch]);

  const [searchTerm, setSearchTerm] = useState("")
  const [refreshKey, setRefreshKey] = useState(0)

  const { quotes, isLoading, error } = useQuotes(establishmentId, refreshKey)
  console.log("Quotes:", quotes)
  // const filteredQuotes = quotes.filter((quote) => {
  //   const search = searchTerm.toLowerCase()
  //   return (
  //     quote.clientName?.toLowerCase().includes(search) ||
  //     quote.quoteNumber?.toLowerCase().includes(search) ||
  //     quote.eventType?.toLowerCase().includes(search)
  //   )
  // })
  const filteredQuotes = quotes; 


  // 1 => draft
  // 2 => sent o viewed o negotiating
  // 3 => accepted
  // 4 => converted

  const stats = {
    total: quotes.length,
    draft: quotes.filter((q) => q.status === 1).length,
    sent: quotes.filter((q) => q.status === 2).length,
    accepted: quotes.filter((q) => q.status === 3).length,
    converted: quotes.filter((q) => q.status === 4).length,
  }

  // Mapeo de estados (status numérico del backend)
  const STATUS_MAP: Record<number, { label: string; color: string }> = {
    1: { label: "Borrador", color: "bg-gray-500" },
    2: { label: "En proceso", color: "bg-blue-500" },
    3: { label: "Aceptada", color: "bg-green-500" },
    4: { label: "Venta", color: "bg-purple-600" },
  }

  const handleCreateQuote = () => {
    router.push(`/admin/${companyId}/proforma-quotes/new`)
  }

  const handleViewQuote = (quoteId: string) => {
    router.push(`/admin/${companyId}/proforma-quotes/${quoteId}`)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
    }).format(amount)
  }

  if (error) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Error</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cotizaciones</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestiona y da seguimiento a tus cotizaciones de eventos
          </p>
        </div>
        <Button onClick={handleCreateQuote} size="lg">
          <Plus className="mr-2 h-5 w-5" />
          Nueva Cotización
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">Cotizaciones totales</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Proceso</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.sent}</div>
            <p className="text-xs text-muted-foreground">Enviadas/Negociando</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aceptadas</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.accepted}</div>
            <p className="text-xs text-muted-foreground">Pendientes de conversión</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Convertidas</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.converted}</div>
            <p className="text-xs text-muted-foreground">En ventas</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por cliente, número o evento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Quotes List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredQuotes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No hay cotizaciones</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {searchTerm
                ? "No se encontraron cotizaciones con ese criterio"
                : "Comienza creando tu primera cotización"}
            </p>
            {!searchTerm && (
              <Button onClick={handleCreateQuote}>
                <Plus className="mr-2 h-4 w-4" />
                Crear Cotización
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredQuotes.map((quote) => (
            <Card
              key={quote.id}
              className={`cursor-pointer transition-all hover:shadow-md ${quote.status === 4 ? "border-purple-300 ring-1 ring-purple-200/70 bg-purple-50/30" : ""}`}
              onClick={() => handleViewQuote(quote.id)}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-3">
                    {/* Header Row */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-lg">Cliente: {quote.client.name}</h3>
                          <Badge
                            className={`${STATUS_MAP[quote.status]?.color ?? "bg-gray-500"} text-white`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {quote.status === 4 ? (
                              <span className="inline-flex items-center gap-1">
                                <TrendingUp className="h-3 w-3" /> Venta
                              </span>
                            ) : (
                              STATUS_MAP[quote.status]?.label ?? quote.status
                            )}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Cotización #{quote.id}
                        </p>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={(e) => {
                            e.stopPropagation()
                            handleViewQuote(quote.id)
                          }}>
                            <ClipboardClock className="mr-2 h-4 w-4" />
                            Seguimiento
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={(e) => {
                            e.stopPropagation()
                            handleViewQuote(quote.id)
                          }}>
                            <Eye className="mr-2 h-4 w-4" />
                            Ver detalles
                          </DropdownMenuItem>
                          {
                            quote.status === 1 && (
                              <DropdownMenuItem
                                onClick={(e) => e.stopPropagation()}
                                className="text-red-600"
                              >
                                <Trash className="mr-2 h-4 w-4 text-red-600" />
                                Eliminar
                              </DropdownMenuItem>
                            )
                          }
                          
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Info Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          Evento
                        </p>
                        <p className="text-sm font-medium mt-1 capitalize">
                          {quote.packageService.event.name}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          Invitados
                        </p>
                        <p className="text-sm font-medium mt-1">
                          {quote.quantity_person} personas
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          Total Estimado
                        </p>
                        <p className="text-sm font-semibold mt-1 text-green-600">
                          {formatCurrency(quote.total)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          Fecha
                        </p>
                        <p className="text-sm font-medium mt-1">
                          {/* {formatDate(quote.event_date)} */}
                          { quote.event_date }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
