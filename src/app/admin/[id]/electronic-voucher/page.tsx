"use client"

import { useState, useEffect } from "react"
import cookies from "js-cookie"
import { useBranchStore } from "@/store/branchStore"
import { Button } from "@/components/ui/button"
import {
  Download,
  Loader2,
  Plus,
  RefreshCcw,
  Search,
  FileText,
  FileCode2,
  FileArchive,
} from "lucide-react"
import { useElectronicVoucher } from "@/hooks/use-voucher-electronic"
import { Skeleton } from "@/components/ui/skeleton"
import Image from "next/image"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

// ---- Tipado de comprobantes electrónicos ----
type ElectronicVoucher = {
  id: string

  // Identificación
  full_number?: string | null
  series?: string | null
  number?: number | string | null
  serie?: string | null
  correlativo?: number | string | null

  // Tipo de comprobante
  voucher_type?: string | null
  tipo_de_comprobante?: number | string | null

  // Cliente
  client_name?: string | null
  cliente_denominacion?: string | null
  sale?: {
    client?: {
      name?: string | null
    } | null
  } | null

  // Totales
  total?: number | string | null
  importe_total?: number | string | null
  monto_total?: number | string | null

  // Estado SUNAT / backend
  status?: number | null // 2 aceptado, 3 rechazado, 4 anulado (según backend)
  sunatCode?: string | null
  sunatDescription?: string | null

  // Fechas
  issue_date?: string | null
  issueDate?: string | null
  fecha_de_emision?: string | null

  // URLs archivos
  pdf_url?: string | null
  xml_url?: string | null
  cdr_url?: string | null
}

type SunatStatusVariant = "success" | "destructive" | "outline" | "secondary"

type SunatStatus = {
  label: string
  variant: SunatStatusVariant
}

export default function ElectronicVoucherPage() {
  const { selectedBranch } = useBranchStore()
  const [establishmentId, setEstablishmentId] = useState<string | undefined>(
    undefined,
  )
  const [searchTerm, setSearchTerm] = useState("")

  const { electronicVoucher = [], isLoading } =
    useElectronicVoucher(establishmentId) as {
      electronicVoucher: ElectronicVoucher[]
      isLoading: boolean
    }

  useEffect(() => {
    const user = cookies.get("user")
    if (user && selectedBranch) {
      setEstablishmentId(selectedBranch)
    }
  }, [selectedBranch])

  const formatDate = (isoDate: string | Date | null | undefined): string => {
    if (!isoDate) return "-"

    let date: Date

    if (typeof isoDate === "string") {
      const dateOnly = isoDate.split("T")[0]
      const [y, m, d] = dateOnly.split("-").map(Number)
      if (!y || !m || !d) return isoDate
      date = new Date(y, m - 1, d)
    } else {
      date = isoDate
    }

    if (Number.isNaN(date.getTime())) return "-"

    return date.toLocaleDateString("es-PE", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  }

  const getVoucherNumber = (voucher: ElectronicVoucher): string => {
    if (voucher.full_number) return voucher.full_number

    if (voucher.series && voucher.number != null) {
      return `${voucher.series}-${String(voucher.number).padStart(8, "0")}`
    }

    if (voucher.serie && voucher.correlativo != null) {
      return `${voucher.serie}-${String(voucher.correlativo).padStart(8, "0")}`
    }

    return "-"
  }

  const getVoucherType = (voucher: ElectronicVoucher): string => {
    if (voucher.voucher_type === "factura" || voucher.tipo_de_comprobante === 1)
      return "Factura"
    if (voucher.voucher_type === "boleta" || voucher.tipo_de_comprobante === 2)
      return "Boleta"

    return voucher.voucher_type ?? "-"
  }

  const getClientName = (voucher: ElectronicVoucher): string => {
    return (
      voucher.client_name ||
      voucher.cliente_denominacion ||
      voucher.sale?.client?.name ||
      "-"
    )
  }

  const getTotal = (voucher: ElectronicVoucher): string => {
    const t =
      voucher.total ?? voucher.importe_total ?? voucher.monto_total ?? null
    if (t == null) return "-"

    const num =
      typeof t === "string"
        ? Number.parseFloat(t)
        : typeof t === "number"
          ? t
          : Number(t)

    if (Number.isNaN(num)) return "-"

    return `S/ ${num.toFixed(2)}`
  }

  const getSunatStatus = (voucher: ElectronicVoucher): SunatStatus => {
    if (voucher.status === 2 || voucher.sunatCode === "0") {
      return { label: "Aceptado", variant: "success" }
    }

    if (voucher.status === 3) {
      return { label: "Rechazado", variant: "destructive" }
    }

    if (voucher.status === 4) {
      return { label: "Anulado", variant: "outline" }
    }

    return {
      label: voucher.sunatDescription || "Pendiente",
      variant: "secondary",
    }
  }

  const handleDownload = (url?: string | null) => {
    if (!url) return
    window.open(url, "_blank")
  }

  const handleExport = () => {
    // Aquí puedes agregar la lógica real (CSV/Excel)
    // Por ahora solo dejamos el placeholder
    console.log("Exportando reporte de comprobantes electrónicos...")
  }

  const handleRefresh = () => {
    // Si tu hook tiene refetch, úsalo aquí. Por ahora forzamos actualización leve.
    setEstablishmentId((prev) => (prev ? `${prev}` : prev))
  }

  const filteredVouchers = (electronicVoucher || []).filter(
    (voucher: ElectronicVoucher) =>
      getVoucherNumber(voucher)
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
  )

  const renderStatusBadge = (voucher: ElectronicVoucher) => {
    const status = getSunatStatus(voucher)
    const base =
      "px-2 py-1 text-xs rounded-full border inline-flex items-center justify-center"

    switch (status.variant) {
      case "success":
        return (
          <span
            className={`${base} border-emerald-500 text-emerald-600 bg-emerald-50`}
          >
            {status.label}
          </span>
        )
      case "destructive":
        return (
          <span className={`${base} border-red-500 text-red-600 bg-red-50`}>
            {status.label}
          </span>
        )
      case "outline":
        return (
          <span className={`${base} border-gray-400 text-gray-700 bg-gray-50`}>
            {status.label}
          </span>
        )
      default:
        return (
          <span
            className={`${base} border-slate-300 text-slate-600 bg-slate-50`}
          >
            {status.label}
          </span>
        )
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-full">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">
              Comprobantes electrónicos
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Visualiza los comprobantes generados y aceptados por SUNAT.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="h-10 gap-2"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCcw className="h-4 w-4" />
              )}
              <span className="text-sm">Actualizar</span>
            </Button>
            <Button className="h-10 gap-2" onClick={handleExport}>
              <Download className="h-4 w-4" />
              <span className="text-sm">Exportar</span>
            </Button>
          </div>
        </div>

        {/* Buscador */}
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar por número de comprobante"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 rounded-md border border-transparent bg-muted pl-9 pr-8 text-sm text-foreground placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/60"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Contenido */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-lg border bg-white px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="h-8 w-8 rounded-md" />
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-8 w-32" />
              </div>
            ))}
          </div>
        ) : filteredVouchers.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center py-10">
            <Image
              src="/images/empty.png"
              alt="Sin comprobantes"
              height={180}
              width={180}
            />
            <h3 className="mt-6 text-lg font-semibold text-foreground">
              {searchTerm
                ? "No se encontraron comprobantes electrónicos"
                : "Todavía no tienes comprobantes electrónicos"}
            </h3>
            <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
              {searchTerm
                ? "Intenta buscar por otro número de comprobante o limpia el filtro."
                : "Genera tu primer comprobante desde el módulo de ventas para verlo aquí."}
            </p>
            {!searchTerm && (
              <Button className="mt-4 h-10 gap-2">
                <Plus className="h-4 w-4" />
                Crear mi primer comprobante
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-hidden bg-white">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-medium text-muted-foreground">
                    Comprobante
                  </TableHead>
                  <TableHead className="font-medium text-muted-foreground">
                    Cliente
                  </TableHead>
                  <TableHead className="font-medium text-muted-foreground">
                    Tipo
                  </TableHead>
                  <TableHead className="font-medium text-muted-foreground">
                    Fecha emisión
                  </TableHead>
                  <TableHead className="font-medium text-muted-foreground">
                    Total
                  </TableHead>
                  <TableHead className="font-medium text-muted-foreground">
                    Estado SUNAT
                  </TableHead>
                  <TableHead className="text-right font-medium text-muted-foreground">
                    Archivos
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVouchers.map((voucher) => (
                  <TableRow
                    key={voucher.id}
                    className="border-b last:border-0 transition-colors hover:bg-muted/30"
                  >
                    <TableCell className="text-sm font-medium text-foreground">
                      {getVoucherNumber(voucher)}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {getClientName(voucher)}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {getVoucherType(voucher)}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(
                        voucher.issue_date ||
                          voucher.issueDate ||
                          voucher.fecha_de_emision,
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-foreground">
                      {getTotal(voucher)}
                    </TableCell>
                    <TableCell className="text-xs">
                      {renderStatusBadge(voucher)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleDownload(voucher.pdf_url)}
                          disabled={!voucher.pdf_url}
                          title="Descargar PDF"
                        >
                          <FileText className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleDownload(voucher.xml_url)}
                          disabled={!voucher.xml_url}
                          title="Descargar XML"
                        >
                          <FileCode2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleDownload(voucher.cdr_url)}
                          disabled={!voucher.cdr_url}
                          title="Descargar CDR"
                        >
                          <FileArchive className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  )
}
