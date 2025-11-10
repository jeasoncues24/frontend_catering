"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CirclePlus, Download, MoreHorizontal, Search, X, Plus, Minus, FileText, ShoppingCart } from "lucide-react"
import { useEffect, useState, useRef } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useSales } from "@/hooks/use-sales"
import { usePayments } from "@/hooks/use-payments"
import { useParams, useRouter } from "next/navigation"
import { useBranchStore } from "@/store/branchStore"
import Cookies from "js-cookie"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { customToast } from "@/components/ui/custom-toast"
import { paymentSale } from "@/services/sales/saleService"
import { useHistoryPayments } from "@/hooks/use-history-payments"
import { useProducts } from "@/hooks/use-products"
import { SaleTicket } from "@/components/SaleTicket"
import { ElectronicVoucherModal } from "./_components/ElectronicVoucher"
// import { addItemsToSale } from "@/services/sales/saleService"

export default function SalesPage() {
  const params = useParams()
  const router = useRouter()
  const companyId = params.id as string
  const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined);
  const { selectedBranch } = useBranchStore();
  const ticketRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const user = Cookies.get('user');
    if (user) {
      if (selectedBranch) {
        setEstablishmentId(selectedBranch)
      }
    }
  }, [selectedBranch]);

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSale, setSelectedSale] = useState<any>(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showComprobanteElectronicoModal, setShowComprobanteElectronicoModal] = useState(false)
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [showAddItemsModal, setShowAddItemsModal] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState("Todos")
  const [cartItems, setCartItems] = useState<any[]>([])
  const [searchItems, setSearchItems] = useState("")
  const [refreshKey, setRefreshKey] = useState(0)
  const [activeTab, setActiveTab] = useState("todas")
  
  // Payment modal state
  const [paymentAmount, setPaymentAmount] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("")
  const [paymentNotes, setPaymentNotes] = useState("")
  
  const { sales, isLoading, error } = useSales(establishmentId!, refreshKey);
  const { payments, isLoading: isLoadingPayments } = usePayments(establishmentId!, refreshKey);
  const { products, isLoading: isLoadingProducts } = useProducts('',establishmentId!, refreshKey)
  
  const { historyPayments, isLoading: isLoadingHistory } = useHistoryPayments(
    selectedSale?.id || "", 
    refreshKey
  )

  // Filtrar ventas por búsqueda
  const filteredSales = sales.filter((sale) =>
    sale.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.client.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Filtrar ventas por estado según tab activo
  const getFilteredSalesByTab = () => {
    let filtered = filteredSales
    
    switch (activeTab) {
      case "pendiente":
        filtered = filtered.filter(sale => sale.status === 1)
        break
      case "completada":
        filtered = filtered.filter(sale => sale.status === 2)
        break
      case "cancelada":
        filtered = filtered.filter(sale => sale.status === 3)
        break
      default:
        break
    }
    
    return filtered
  }

  const displayedSales = getFilteredSalesByTab()

  const getStatusColor = (status: number) => {
    switch (status) {
      case 1:
        return "bg-yellow-100 text-yellow-600"
      case 2:
        return "bg-green-100 text-green-600"
      case 3:
        return "bg-red-100 text-red-600"
      default:
        return "bg-gray-100 text-gray-600"
    }
  }

  const getStatusText = (status: number) => {
    switch (status) {
      case 1: 
        return "Pendiente"
      case 2:
        return "Completada"
      case 3:
        return "Cancelada"
      default:
        return "Desconocido"
    }
  }

  const formatDate = (isoDate: string | Date) => {
    let date: Date
    
    if (typeof isoDate === 'string') {
      const dateOnly = isoDate.split('T')[0] 
      const [y, m, d] = dateOnly.split('-').map(Number)
      date = new Date(y, m - 1, d) 
    } else {
      date = isoDate
    }
    
    return date.toLocaleDateString("es-PE", {
      day: "numeric",
      month: "long",
      year: "numeric"
    })
  }

  const calculatePaid = (sale: any) => {
    return sale.anticipo || 0
  }

  const calculateIGV = (sale: any) => {
    return sale.total * 0.10
  }



  const calculatePending = (sale: any) => {
    return sale.saldo_pendiente ?? sale.total
  }

  const handleRegisterPayment = async () => {
    if (!selectedSale || !paymentAmount) return
    
    try {
      await paymentSale(selectedSale.id, paymentAmount, paymentMethod, paymentNotes);
      setPaymentAmount("")
      setPaymentMethod("")
      setPaymentNotes("")
      setShowPaymentModal(false)
      setSelectedSale(null)
      
      setRefreshKey(prev => prev + 1)
      
      customToast.success({
        title: "Pago registrado exitosamente",
        description: "El pago se ha registrado correctamente"
      })
    } catch (error: any) {
      customToast.error({
        title: "Error",
        description: `${error}`
      })
    }
  }

  const handleCancelSale = async (sale: any) => {
    if (!confirm('¿Estás seguro de cancelar esta venta?')) return
    
    try {
      console.log('Cancelando venta:', sale.id)
      
      setRefreshKey(prev => prev + 1)
      
      customToast.success({
        title: "Venta cancelada exitosamente",
        description: "La venta ha sido cancelada correctamente"
      })
    } catch (error) {
      customToast.error({
        title: "Error",
        description: "Ocurrió un error, vuelve a intentarlo"
      })
    }
  }

  const handlePrint = (sale: any) => {
    setSelectedSale(sale)
    
    // Esperar a que el componente se renderice
    setTimeout(() => {
      window.print()
    }, 100)
  }

  const handleWhatsApp = (sale: any) => {
    const message = `Hola ${sale.client.name}, te compartimos el detalle de tu venta #${sale.id}. Total: S/ ${sale.total.toLocaleString()}`
    const phone = sale.client.phone?.replace(/\D/g, '') 
    const url = `https://wa.me/+51${phone}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  const handleExport = () => {
    const csvContent = [
      ['ID Venta', 'Cliente', 'Fecha', 'Total', 'Pagado', 'Pendiente', 'Estado'].join(','),
      ...displayedSales.map(sale => [
        sale.id,
        sale.client.name,
        formatDate(sale.createdAt),
        sale.total,
        calculatePaid(sale),
        calculatePending(sale),
        getStatusText(sale.status)
      ].join(','))
    ].join('\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ventas_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  // Funciones para el carrito de items
  const addToCart = (product: any) => {
    const existingItem = cartItems.find((item) => item.id === product.id)
    if (existingItem) {
      setCartItems(cartItems.map((item) => 
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ))
    } else {
      setCartItems([...cartItems, { ...product, quantity: 1 }])
    }
  }

  const removeFromCart = (productId: string) => {
    setCartItems(cartItems.filter((item) => item.id !== productId))
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId)
    } else {
      setCartItems(cartItems.map((item) => 
        item.id === productId ? { ...item, quantity } : item
      ))
    }
  }

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const handleAddItemsToSale = async () => {
    if (!selectedSale || cartItems.length === 0) return
    
    try {
      const items = cartItems.map(item => ({
        product_id: item.id,
        quantity: item.quantity,
        unit_price: item.price
      }))
      
      // await addItemsToSale(selectedSale.id, items)
      
      setCartItems([])
      setShowAddItemsModal(false)
      setSelectedSale(null)
      setRefreshKey(prev => prev + 1)
      
      customToast.success({
        title: "Items agregados exitosamente",
        description: "Los items se han agregado a la venta"
      })
    } catch (error: any) {
      customToast.error({
        title: "Error",
        description: `${error}`
      })
    }
  }

  // Filtrar productos por búsqueda y categoría
  // const filteredProducts = products.filter((product) => {
  //   const matchesSearch = product.name.toLowerCase().includes(searchItems.toLowerCase())
  //   const matchesCategory = selectedCategory === "Todos" || product.category === selectedCategory
  //   return matchesSearch && matchesCategory
  // })

  // Obtener categorías únicas
  // const categories = ["Todos", ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))]

  return (
    <>
      {/* Ticket para impresión */}
      {selectedSale && (
        <SaleTicket 
          ref={ticketRef}
          sale={selectedSale} 
          historyPayments={historyPayments}
        />
      )}

      <div className="flex justify-between items-start mb-6 px-6 pt-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Ventas</h1>
          <p className="text-gray-600">Gestiona tus ventas y cotizaciones aceptadas</p>
        </div>
        <div className="flex space-x-3">
          <Button 
            variant="outline" 
            className="flex items-center space-x-2 h-12 px-6 bg-transparent"
            onClick={handleExport}
          >
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </Button>
          <Button 
            className="flex items-center gap-2 bg-black text-white font-bold rounded-lg h-12 px-6 text-base hover:bg-gray-800"
            onClick={() => router.push(`/${companyId}/sales/new`)}
            disabled
          >
            <CirclePlus className="w-5 h-5" />
            <span>Nueva venta</span>
          </Button>
        </div>
      </div>

      <div className="max-w-full p-6 bg-white">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="max-w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="todas">Todas ({sales.length})</TabsTrigger>
            <TabsTrigger value="pendiente">
              Pendientes ({sales.filter(s => s.status === 1).length})
            </TabsTrigger>
            <TabsTrigger value="completada">
              Completadas ({sales.filter(s => s.status === 2).length})
            </TabsTrigger>
            <TabsTrigger value="cancelada">
              Canceladas ({sales.filter(s => s.status === 3).length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-6">
            <div className="flex justify-end items-center mb-6">
              <div className="relative w-72">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar por ID o cliente"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full h-12 pl-10 pr-10 py-2 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600 border-0"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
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
              ) : displayedSales.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No hay ventas</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {searchTerm
                        ? "No se encontraron ventas con ese criterio"
                        : `No hay ventas ${activeTab !== 'todas' ? getStatusText(
                            activeTab === 'pendiente' ? 1 : activeTab === 'completada' ? 2 : 3
                          ).toLowerCase() + 's' : ''}`}
                    </p>
                    {!searchTerm && activeTab === 'todas' && (
                      <Button onClick={() => router.push(`/${companyId}/sales/new`)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Crear venta
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-black font-semibold">ID Venta</TableHead>
                      <TableHead className="text-black font-semibold">Cliente</TableHead>
                      <TableHead className="text-black font-semibold">Fecha</TableHead>
                      <TableHead className="text-black font-semibold">Total</TableHead>
                      <TableHead className="text-black font-semibold">Pagado</TableHead>
                      <TableHead className="text-black font-semibold">Pendiente</TableHead>
                      <TableHead className="text-black font-semibold">Estado</TableHead>
                      <TableHead className="text-black font-semibold">Opciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {displayedSales.map((sale) => (
                      <TableRow key={sale.id} className="hover:bg-gray-50">
                        <TableCell className="px-4 py-4 font-medium text-gray-900">
                          {sale.id.slice(0, 8)}...
                        </TableCell>
                        <TableCell className="px-4 py-4 text-gray-700">
                          <div>
                            <div className="font-medium">{sale.client.name}</div>
                            <div className="text-sm text-gray-500">{sale.client.email}</div>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-4 text-gray-700">
                          {formatDate(sale.createdAt)}
                        </TableCell>
                        <TableCell className="px-4 py-4 font-semibold text-gray-900">
                          S/ {sale.total.toLocaleString()}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-green-600 font-semibold">
                          S/ {calculatePaid(sale).toLocaleString()}
                        </TableCell>
                        <TableCell className="px-4 py-4 text-orange-600 font-semibold">
                          S/ {calculatePending(sale).toLocaleString()}
                        </TableCell>
                        <TableCell className="px-4 py-4">
                          <Badge className={getStatusColor(sale.status)}>
                            {getStatusText(sale.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {sale.status === 2 && (
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedSale(sale)
                                    setShowComprobanteElectronicoModal(true)
                                  }}
                                  disabled={sale.status === 3}
                                >
                                  Generar comprobante electronico
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={() => setSelectedSale(sale)}>
                                Ver detalles
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedSale(sale)
                                  setShowPaymentModal(true)
                                }}
                                disabled={sale.status === 3}
                              >
                                Registrar pago
                              </DropdownMenuItem>
                             
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedSale(sale)
                                  setShowScheduleModal(true)
                                }}
                              >
                                Cronograma de pagos
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handlePrint(sale)}>
                                Imprimir
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleWhatsApp(sale)}>
                                Enviar por WhatsApp
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedSale(sale)
                                  setShowAddItemsModal(true)
                                  setCartItems([])
                                }}
                                disabled={sale.status === 3}
                              >
                                Agregar items
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => handleCancelSale(sale)}
                                disabled={sale.status === 2 || sale.status === 3}
                              >
                                Cancelar venta
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Modal de detalles de venta */}
        {selectedSale && !showPaymentModal && !showScheduleModal && !showAddItemsModal && !showComprobanteElectronicoModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle>Detalles de Venta</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setSelectedSale(null)}>
                  <X className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">ID Venta</p>
                    <p className="font-semibold text-gray-900">{selectedSale.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Estado</p>
                    <Badge className={getStatusColor(selectedSale.status)}>
                      {getStatusText(selectedSale.status)}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Cliente</p>
                    <p className="font-semibold text-gray-900">{selectedSale.client.name}</p>
                    <p className="text-sm text-gray-500">{selectedSale.client.email}</p>
                    <p className="text-sm text-gray-500">{selectedSale.client.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Fecha</p>
                    <p className="font-semibold text-gray-900">{formatDate(selectedSale.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Subtotal</p>
                    <p className="font-semibold text-gray-900">S/ {selectedSale.sub_total.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Descuento</p>
                    <p className="font-semibold text-gray-900">S/ {selectedSale.discount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Impuestos</p>
                    <p className="font-semibold text-gray-900">S/ {selectedSale.tax_total.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total</p>
                    <p className="font-bold text-lg text-gray-900">S/ {selectedSale.total.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Pagado</p>
                    <p className="font-semibold text-green-600">S/ {calculatePaid(selectedSale).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Pendiente</p>
                    <p className="font-semibold text-orange-600">S/ {calculatePending(selectedSale).toLocaleString()}</p>
                  </div>
                </div>

                {selectedSale.notes && (
                  <div className="border-t pt-4">
                    <p className="text-sm text-gray-600 mb-1">Notas</p>
                    <p className="text-gray-900">{selectedSale.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Modal de registro de pago */}
        {showPaymentModal && selectedSale && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle>Registrar Pago</CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    setShowPaymentModal(false)
                    setPaymentAmount("")
                    setPaymentMethod("")
                    setPaymentNotes("")
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-2">Venta: {selectedSale.id.slice(0, 8)}...</p>
                  <p className="text-sm text-gray-600 mb-2">Cliente: {selectedSale.client.name}</p>
                  <p className="font-semibold text-lg">Pendiente: S/ {calculatePending(selectedSale).toLocaleString()}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="amount">Monto a pagar</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="0.00"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    max={calculatePending(selectedSale)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="method">Método de pago</Label>
                  <select
                    id="method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="">Seleccionar método</option>
                    {isLoadingPayments ? (
                      <option value="" disabled>Cargando métodos...</option>
                    ) : payments.length === 0 ? (
                      <option value="" disabled>No hay métodos disponibles</option>
                    ) : (
                      payments.map((payment) => (
                        <option key={payment.id} value={payment.id}>
                          {payment.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Referencia (opcional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Agregar referencia sobre el pago..."
                    value={paymentNotes}
                    onChange={(e) => setPaymentNotes(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => {
                      setShowPaymentModal(false)
                      setPaymentAmount("")
                      setPaymentMethod("")
                      setPaymentNotes("")
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button 
                    className="flex-1 bg-black text-white hover:bg-gray-800"
                    onClick={handleRegisterPayment}
                    disabled={!paymentAmount || parseFloat(paymentAmount) <= 0 || !paymentMethod}
                  >
                    Registrar Pago
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}




        {/* Modal de cronograma de pagos */}
        {showScheduleModal && selectedSale && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <div>
                  <CardTitle>Historial de Pagos</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    Venta: {selectedSale.id.slice(0, 8)}... - Cliente: {selectedSale.client.name}
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowScheduleModal(false)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent className="overflow-y-auto flex-1">
                <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Total Venta</p>
                    <p className="text-lg font-bold text-gray-900">
                      S/ {selectedSale.total.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Pagado</p>
                    <p className="text-lg font-bold text-green-600">
                      S/ {calculatePaid(selectedSale).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Saldo Pendiente</p>
                    <p className="text-lg font-bold text-orange-600">
                      S/ {calculatePending(selectedSale).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">
                    Historial de Pagos ({historyPayments.length})
                  </h3>
                  
                  {isLoadingHistory ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-20 w-full" />
                      ))}
                    </div>
                  ) : historyPayments.length === 0 ? (
                    <div className="text-center py-8 border rounded-lg">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600">No hay pagos registrados</p>
                      <p className="text-sm text-gray-500 mt-1">
                        Los pagos aparecerán aquí una vez que sean registrados
                      </p>
                    </div>
                  ) : (
                    <div className="border rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-black font-semibold">Fecha</TableHead>
                            <TableHead className="text-black font-semibold">Monto</TableHead>
                            <TableHead className="text-black font-semibold">Referencia</TableHead>
                            <TableHead className="text-black font-semibold">Estado</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {historyPayments
                            .sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime())
                            .map((payment) => (
                              <TableRow key={payment.id}>
                                <TableCell className="text-gray-700">
                                  {formatDate(payment.payment_date)}
                                </TableCell>
                                <TableCell className="font-semibold text-green-600">
                                  S/ {parseFloat(payment.amount).toLocaleString()}
                                </TableCell>
                                <TableCell className="text-gray-700">
                                  {payment.reference || '-'}
                                </TableCell>
                                <TableCell>
                                  <Badge className={payment.status === 1 ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600"}>
                                    {payment.status === 1 ? "Completado" : "Pendiente"}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Modal de agregar items */}
        {showAddItemsModal && selectedSale && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b">
                <div>
                  <CardTitle>Agregar Items a la Venta</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    Venta: {selectedSale.id.slice(0, 8)}... - Cliente: {selectedSale.client.name}
                  </p>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    setShowAddItemsModal(false)
                    setCartItems([])
                  }}
                >
                  <X className="w-4 h-4" />
                </Button>
              </CardHeader>
              
              <div className="flex flex-1 overflow-hidden">
                {/* Panel de productos */}
                <div className="flex-1 p-6 overflow-y-auto border-r">
                  <div className="space-y-4 mb-6">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="Buscar productos..."
                        value={searchItems}
                        onChange={(e) => setSearchItems(e.target.value)}
                        className="w-full h-12 pl-10 pr-4 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600 border-0"
                      />
                    </div>
                    
                    {/* <div className="flex gap-2 flex-wrap">
                      {categories.map((category) => (
                        <Button
                          key={category}
                          variant={selectedCategory === category ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSelectedCategory(category)}
                          className={selectedCategory === category ? "bg-black text-white" : ""}
                        >
                          {category}
                        </Button>
                      ))}
                    </div> */}
                  </div>

                  {/* {isLoadingProducts ? (
                    <div className="grid grid-cols-2 gap-4">
                      {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-32 w-full" />
                      ))}
                    </div>
                  ) : filteredProducts.length === 0 ? (
                    <div className="text-center py-12">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600">No hay productos disponibles</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4">
                      {filteredProducts.map((product) => (
                        <Card 
                          key={product.id} 
                          className="cursor-pointer hover:shadow-lg transition-shadow"
                          onClick={() => addToCart(product)}
                        >
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex-1">
                                <h4 className="font-semibold text-gray-900 mb-1">{product.name}</h4>
                                <p className="text-sm text-gray-500">{product.category}</p>
                              </div>
                              <Plus className="w-5 h-5 text-blue-600" />
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-lg font-bold text-gray-900">
                                S/ {product.price.toLocaleString()}
                              </span>
                              <span className="text-sm text-gray-500">
                                Stock: {product.stock || 0}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )} */}
                </div>

                {/* Panel del carrito */}
                <div className="w-96 p-6 bg-gray-50 flex flex-col">
                  <div className="flex items-center gap-2 mb-4">
                    <ShoppingCart className="w-5 h-5" />
                    <h3 className="font-semibold text-lg">Carrito ({cartItems.length})</h3>
                  </div>

                  <div className="flex-1 overflow-y-auto mb-4">
                    {cartItems.length === 0 ? (
                      <div className="text-center py-12">
                        <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-gray-600 text-sm">No hay items en el carrito</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {cartItems.map((item) => (
                          <Card key={item.id}>
                            <CardContent className="p-3">
                              <div className="flex justify-between items-start mb-2">
                                <div className="flex-1">
                                  <h5 className="font-medium text-sm">{item.name}</h5>
                                  <p className="text-xs text-gray-500">S/ {item.price.toLocaleString()}</p>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeFromCart(item.id)}
                                  className="h-6 w-6 p-0"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Minus className="w-3 h-3" />
                                </Button>
                                <span className="flex-1 text-center font-medium">{item.quantity}</span>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Plus className="w-3 h-3" />
                                </Button>
                              </div>
                              <div className="mt-2 text-right">
                                <span className="font-semibold">
                                  S/ {(item.price * item.quantity).toLocaleString()}
                                </span>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="border-t pt-4 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold">Total:</span>
                      <span className="text-2xl font-bold text-gray-900">
                        S/ {cartTotal.toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      <Button
                        className="w-full bg-black text-white hover:bg-gray-800"
                        onClick={handleAddItemsToSale}
                        disabled={cartItems.length === 0}
                      >
                        Agregar {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
                      </Button>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          setShowAddItemsModal(false)
                          setCartItems([])
                        }}
                      >
                        Cancelar
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}


        <ElectronicVoucherModal
          selectedSale={selectedSale}
          showModal={showComprobanteElectronicoModal}
          onClose={() => {
            setShowComprobanteElectronicoModal(false)
            setSelectedSale(null)
          }}
          onSuccess={() => {
            setRefreshKey(prev => prev + 1)
          }}
        />
      </div>
    </>
  )
}