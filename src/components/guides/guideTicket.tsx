"use client"

import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Printer, X } from "lucide-react"

interface Guide {
  id: string
  date_guide: string
  type_guide: number
  number_guide: string
  provider: {
    name: string
  }
  createdAt: string
}

interface GuideTicketProps {
  guide: Guide | null
  isOpen: boolean
  onClose: () => void
}

export function GuideTicket({ guide, isOpen, onClose }: GuideTicketProps) {
  const ticketRef = useRef<HTMLDivElement>(null)

  const handlePrint = () => {
    if (ticketRef.current) {
      const printWindow = window.open('', '', 'height=600,width=400')
      if (printWindow) {
        printWindow.document.write('<html><head><title>Guía de Remisión</title>')
        printWindow.document.write('<style>')
        printWindow.document.write(`
          body { 
            font-family: 'Courier New', monospace; 
            padding: 20px;
            margin: 0;
          }
          .ticket { 
            max-width: 300px; 
            margin: 0 auto;
          }
          .header { 
            text-align: center; 
            border-bottom: 2px dashed #000;
            padding-bottom: 10px;
            margin-bottom: 10px;
          }
          .title { 
            font-size: 18px; 
            font-weight: bold;
            margin: 5px 0;
          }
          .subtitle { 
            font-size: 12px;
            margin: 3px 0;
          }
          .section { 
            margin: 15px 0;
          }
          .row { 
            display: flex; 
            justify-content: space-between;
            margin: 5px 0;
            font-size: 13px;
          }
          .label { 
            font-weight: bold;
          }
          .footer { 
            text-align: center;
            border-top: 2px dashed #000;
            padding-top: 10px;
            margin-top: 20px;
            font-size: 11px;
          }
          .type-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
            margin: 10px 0;
          }
          .type-ingreso {
            background-color: #dcfce7;
            color: #16a34a;
          }
          .type-salida {
            background-color: #fee2e2;
            color: #dc2626;
          }
        `)
        printWindow.document.write('</style></head><body>')
        printWindow.document.write(ticketRef.current.innerHTML)
        printWindow.document.write('</body></html>')
        printWindow.document.close()
        
        setTimeout(() => {
          printWindow.print()
          printWindow.close()
        }, 250)
      }
    }
  }

  if (!guide) return null

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Vista Previa del Ticket</DialogTitle>
        </DialogHeader>

        <div ref={ticketRef} className="ticket">
          <div className="header">
            <div className="title">GUÍA DE REMISIÓN</div>
            <div className="subtitle">Sistema de Almacén</div>
          </div>

          <div className="section">
            <div className={`type-badge ${guide.type_guide === 1 ? 'type-ingreso' : 'type-salida'}`}>
              {guide.type_guide === 1 ? '📥 INGRESO' : '📤 SALIDA'}
            </div>
          </div>

          <div className="section">
            <div className="row">
              <span className="label">Número:</span>
              <span>{guide.number_guide}</span>
            </div>
            <div className="row">
              <span className="label">Fecha Guía:</span>
              <span>{formatDate(guide.date_guide)}</span>
            </div>
            <div className="row">
              <span className="label">Fecha Emisión:</span>
              <span>{formatDateTime(guide.createdAt)}</span>
            </div>
          </div>

          <div className="section">
            <div className="row">
              <span className="label">Proveedor:</span>
            </div>
            <div className="row">
              <span>{guide.provider.name}</span>
            </div>
          </div>

          <div className="section">
            <div className="row">
              <span className="label">ID Guía:</span>
            </div>
            <div className="row" style={{ fontSize: '10px', wordBreak: 'break-all' }}>
              <span>{guide.id}</span>
            </div>
          </div>

          <div className="footer">
            <p>Documento generado electrónicamente</p>
            <p>{new Date().toLocaleString('es-PE')}</p>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={onClose}>
            <X className="h-4 w-4 mr-2" />
            Cerrar
          </Button>
          <Button onClick={handlePrint} className="bg-black hover:bg-gray-800">
            <Printer className="h-4 w-4 mr-2" />
            Imprimir
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}