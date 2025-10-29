import { forwardRef } from "react"

interface SaleTicketProps {
  sale: any
  historyPayments: any[]
}

export const SaleTicket = forwardRef<HTMLDivElement, SaleTicketProps>(
  ({ sale, historyPayments }, ref) => {
    const formatDate = (dateString: string | Date) => {
      const date = new Date(dateString)
      return date.toLocaleDateString('es-PE', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    const calculatePaid = () => sale.anticipo || 0
    const calculatePending = () => sale.saldo_pendiente ?? sale.total

    return (
      <div ref={ref} className="hidden print:block">
        <style>{`
          @media print {
            @page {
              size: 80mm auto;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
            }
            .print\\:block {
              display: block !important;
            }
            .hidden {
              display: none !important;
            }
          }
        `}</style>
        
        <div style={{ 
          width: '80mm', 
          padding: '10mm', 
          fontFamily: 'monospace',
          fontSize: '12px',
          lineHeight: '1.4'
        }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '15px' }}>
            <h2 style={{ margin: '0 0 5px 0', fontSize: '16px', fontWeight: 'bold' }}>
              TICKET DE VENTA
            </h2>
            <div style={{ fontSize: '10px', color: '#666' }}>
              {formatDate(sale.createdAt)}
            </div>
          </div>

          {/* Divider */}
          <div style={{ borderTop: '1px dashed #000', margin: '10px 0' }}></div>

          {/* Sale Info */}
          <div style={{ marginBottom: '10px', fontSize: '11px' }}>
            <div><strong>ID Venta:</strong> {sale.id.slice(0, 13)}</div>
            <div><strong>Estado:</strong> {
              sale.status === 1 ? 'PENDIENTE' : 
              sale.status === 2 ? 'COMPLETADA' : 
              'CANCELADA'
            }</div>
          </div>

          {/* Client Info */}
          <div style={{ marginBottom: '10px', fontSize: '11px' }}>
            <div><strong>Cliente:</strong> {sale.client.name}</div>
            {sale.client.email && <div><strong>Email:</strong> {sale.client.email}</div>}
            {sale.client.phone && <div><strong>Teléfono:</strong> {sale.client.phone}</div>}
          </div>

          {/* Divider */}
          <div style={{ borderTop: '1px dashed #000', margin: '10px 0' }}></div>

          {/* Items */}
          <div style={{ marginBottom: '10px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>DETALLE:</div>
            {sale.items && sale.items.length > 0 ? (
              sale.items.map((item: any, index: number) => (
                <div key={index} style={{ marginBottom: '8px', fontSize: '11px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{item.name || item.product?.name || 'Producto'}</span>
                    <span>S/ {(item.price || item.unit_price || 0).toLocaleString()}</span>
                  </div>
                  <div style={{ fontSize: '10px', color: '#666' }}>
                    Cant: {item.quantity} x S/ {(item.price || item.unit_price || 0).toLocaleString()}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ fontSize: '11px', color: '#666' }}>No hay items registrados</div>
            )}
          </div>

          {/* Divider */}
          <div style={{ borderTop: '1px dashed #000', margin: '10px 0' }}></div>

          {/* Totals */}
          <div style={{ marginBottom: '10px', fontSize: '11px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
              <span>Subtotal:</span>
              <span>S/ {sale.sub_total.toLocaleString()}</span>
            </div>
            {sale.discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                <span>Descuento:</span>
                <span>- S/ {sale.discount.toLocaleString()}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
              <span>Impuestos:</span>
              <span>S/ {sale.tax_total.toLocaleString()}</span>
            </div>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              fontWeight: 'bold',
              fontSize: '14px',
              marginTop: '8px',
              paddingTop: '8px',
              borderTop: '1px solid #000'
            }}>
              <span>TOTAL:</span>
              <span>S/ {sale.total.toLocaleString()}</span>
            </div>
          </div>

          {/* Payment Info */}
          <div style={{ marginTop: '15px', fontSize: '11px' }}>
            <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>PAGOS:</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px', color: '#16a34a' }}>
              <span>Pagado:</span>
              <span>S/ {calculatePaid().toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#ea580c' }}>
              <span>Pendiente:</span>
              <span>S/ {calculatePending().toLocaleString()}</span>
            </div>
          </div>

          {/* Payment History */}
          {historyPayments.length > 0 && (
            <>
              <div style={{ borderTop: '1px dashed #000', margin: '10px 0' }}></div>
              <div style={{ marginBottom: '10px', fontSize: '10px' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>HISTORIAL DE PAGOS:</div>
                {historyPayments.map((payment, index) => (
                  <div key={index} style={{ marginBottom: '5px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{formatDate(payment.payment_date)}</span>
                      <span>S/ {parseFloat(payment.amount).toLocaleString()}</span>
                    </div>
                    {payment.reference && (
                      <div style={{ fontSize: '9px', color: '#666' }}>
                        Ref: {payment.reference}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Notes */}
          {sale.notes && (
            <>
              <div style={{ borderTop: '1px dashed #000', margin: '10px 0' }}></div>
              <div style={{ fontSize: '10px', color: '#666' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '3px' }}>Notas:</div>
                <div>{sale.notes}</div>
              </div>
            </>
          )}

          {/* Footer */}
          <div style={{ borderTop: '1px dashed #000', margin: '15px 0' }}></div>
          <div style={{ textAlign: 'center', fontSize: '10px', color: '#666' }}>
            <div>¡Gracias por su compra!</div>
          </div>
        </div>
      </div>
    )
  }
)

SaleTicket.displayName = "SaleTicket"