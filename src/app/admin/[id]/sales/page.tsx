"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CirclePlus, Download, MoreHorizontal, Printer, Search, Send, X, ShoppingCart, Plus, Minus, FileText } from "lucide-react"
import { useEffect, useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useSales } from "@/hooks/use-sales"
import { useParams, useRouter } from "next/navigation"
import { useBranchStore } from "@/store/branchStore"
import Cookies from "js-cookie"
import { Skeleton } from "@/components/ui/skeleton"


export default function SalesPage() {
  const params = useParams()
  const router = useRouter()
  const companyId = params.id as string
  const [establishmentId, setEstablishmentId] = useState<string | undefined>(undefined);
  const { selectedBranch } = useBranchStore();

  useEffect(() => {

    const user = Cookies.get('user');
    if ( user ) {
        if ( selectedBranch ) {
            setEstablishmentId(selectedBranch)
        }
    }

  }, [selectedBranch]);

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSale, setSelectedSale] = useState<any>(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [showAddItemsModal, setShowAddItemsModal] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState("Todos")
  const [cartItems, setCartItems] = useState<any[]>([])
  const [searchItems, setSearchItems] = useState("")
  const [refreshKey, setRefreshKey] = useState(0)
  const { sales, isLoading, error } = useSales(establishmentId!, refreshKey);

  const filteredSales = sales.filter(
    (sale) =>
      // sale.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.id.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completada":
        return "bg-green-100 text-green-600"
      case "pendiente":
        return "bg-yellow-100 text-yellow-600"
      case "cancelada":
        return "bg-red-100 text-red-600"
      default:
        return "bg-gray-100 text-gray-600"
    }
  }

  const addToCart = (product: any) => {
    const existingItem = cartItems.find((item) => item.id === product.id)
    if (existingItem) {
      setCartItems(cartItems.map((item) => (item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)))
    } else {
      setCartItems([...cartItems, { ...product, quantity: 1 }])
    }
  }

  const removeFromCart = (productId: number) => {
    setCartItems(cartItems.filter((item) => item.id !== productId))
  }

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId)
    } else {
      setCartItems(cartItems.map((item) => (item.id === productId ? { ...item, quantity } : item)))
    }
  }

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  // const filteredProducts = mockProducts[selectedCategory as keyof typeof mockProducts].filter((p) =>
  //   p.name.toLowerCase().includes(searchItems.toLowerCase()),
  // )

  return (
    <>
      <div className="flex justify-between items-start mb-6 px-6 pt-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Ventas</h1>
          <p className="text-gray-600">Gestiona tus ventas y cotizaciones aceptadas</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="outline" className="flex items-center space-x-2 h-12 px-6 bg-transparent">
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </Button>
          <Button className="flex items-center gap-2 bg-black text-white font-bold rounded-lg h-12 px-6 text-base hover:bg-gray-800">
            <CirclePlus className="w-5 h-5" />
            <span>Nueva venta</span>
          </Button>
        </div>
      </div>

      <div className="max-w-full p-6 bg-white">
        <Tabs defaultValue="todas" className="max-w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="todas">Todas</TabsTrigger>
            <TabsTrigger value="pendiente">Pendientes</TabsTrigger>
            <TabsTrigger value="completada">Completadas</TabsTrigger>
            <TabsTrigger value="cancelada">Canceladas</TabsTrigger>
          </TabsList>

          <TabsContent value="todas" className="space-y-6">
            <div className="flex justify-end items-center mb-6">
              <div className="relative w-72">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Buscar venta"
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
                  ) : filteredSales.length === 0 ? (
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center py-16">
                        <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No hay ventas</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          {searchTerm
                            ? "No se encontraron ventas con ese criterio"
                            : "Comienza creando tu primera venta"}
                        </p>
                        {!searchTerm && (
                          <Button>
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
                              <TableHead className="text-black font-semibold">Tipo</TableHead>
                              <TableHead className="text-black font-semibold">Estado</TableHead>
                              <TableHead className="text-black font-semibold">Acciones</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            <div className="space-y-3">
                              {filteredSales.map((sale) => (
                                <TableRow key={sale.id} className="bg-gray-50 rounded-xl shadow-sm my-2">
                                  <TableCell className="px-4 py-4 font-semibold text-gray-900">{sale.id}</TableCell>
                                  <TableCell className="px-4 py-4 text-gray-700">
                                    {/* {sale.client} */}
                                  </TableCell>
                                  <TableCell className="px-4 py-4 text-gray-700">
                                    {/* {sale.date} */}
                                  </TableCell>
                                  <TableCell className="px-4 py-4 font-semibold text-gray-900">
                                    S/ {sale.total.toLocaleString()}
                                  </TableCell>
                                  <TableCell className="px-4 py-4 text-green-600 font-semibold">
                                    {/* S/ {sale.paid.toLocaleString()} */}
                                  </TableCell>
                                  <TableCell className="px-4 py-4 text-orange-600 font-semibold">
                                    {/* S/ {sale.remaining.toLocaleString()} */}
                                  </TableCell>
                                  <TableCell className="px-4 py-4">
                                    {/* <Badge
                                      className={
                                        sale.type === "boleta" ? "bg-blue-100 text-blue-600" : "bg-purple-100 text-purple-600"
                                      }
                                    >
                                      {sale.type === "boleta" ? "Boleta" : "Factura"}
                                    </Badge> */}
                                  </TableCell>
                                  <TableCell className="px-4 py-4">
                                    {/* <Badge className={getStatusColor(sale.status)}>
                                      {sale.status.charAt(0).toUpperCase() + sale.status.slice(1)}
                                    </Badge> */}
                                  </TableCell>
                                  <TableCell>
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="sm">
                                          <MoreHorizontal className="w-4 h-4" />
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end">
                                        <DropdownMenuItem onClick={() => setSelectedSale(sale)}>Ver detalles</DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => {
                                            setSelectedSale(sale)
                                            setShowPaymentModal(true)
                                          }}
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
                                        <DropdownMenuItem>
                                          <Printer className="w-4 h-4 mr-2" />
                                          Imprimir
                                        </DropdownMenuItem>
                                        <DropdownMenuItem>
                                          <Send className="w-4 h-4 mr-2" />
                                          Enviar por WhatsApp
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => {
                                            setSelectedSale(sale)
                                            setShowAddItemsModal(true)
                                            setCartItems([])
                                          }}
                                        >
                                          Agregar items
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="text-red-600">Cancelar venta</DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </div>
                      </TableBody>
                    </Table>
                  )}
            </div>
          </TabsContent>

          <TabsContent value="pendiente">
            <div className="text-center py-12">
              <p className="text-gray-600">Ventas pendientes de pago</p>
            </div>
          </TabsContent>

          <TabsContent value="completada">
            <div className="text-center py-12">
              <p className="text-gray-600">Ventas completadas</p>
            </div>
          </TabsContent>

          <TabsContent value="cancelada">
            <div className="text-center py-12">
              <p className="text-gray-600">Ventas canceladas</p>
            </div>
          </TabsContent>
        </Tabs>

        {selectedSale && !showAddItemsModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle>Detalles de Venta - {selectedSale.id}</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setSelectedSale(null)}>
                  ✕
                </Button>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Cliente</p>
                    <p className="font-semibold text-gray-900">{selectedSale.client}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Fecha</p>
                    <p className="font-semibold text-gray-900">{selectedSale.date}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total</p>
                    <p className="font-semibold text-gray-900">S/ {selectedSale.total.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Pagado</p>
                    <p className="font-semibold text-green-600">S/ {selectedSale.paid.toLocaleString()}</p>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Items ({selectedSale.items})</h4>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>• Decoración local - S/ 5,000</p>
                    <p>• Catering completo - S/ 8,000</p>
                    <p>• Fotografía profesional - S/ 2,000</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button className="flex-1 bg-black text-white hover:bg-gray-800">Registrar pago</Button>
                  <Button variant="outline" className="flex-1 bg-transparent">
                    Imprimir
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {showAddItemsModal && selectedSale && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="w-full max-w-6xl bg-white rounded-lg shadow-xl max-h-[90vh] overflow-hidden flex flex-col">
              {/* Header */}
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 flex justify-between items-center border-b">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Agregar Items a Venta</h2>
                  <p className="text-sm text-gray-600">
                    Venta: {selectedSale.id} - {selectedSale.client}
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
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="flex flex-1 overflow-hidden">
                {/* Products Section */}
                <div className="flex-1 flex flex-col overflow-hidden">
                  {/* Search */}
                  <div className="p-4 border-b">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="Busca un producto..."
                        value={searchItems}
                        onChange={(e) => setSearchItems(e.target.value)}
                        className="w-full h-10 pl-10 pr-4 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600 border-0"
                      />
                    </div>
                  </div>

                  {/* Categories */}
                  {/* <div className="px-4 py-3 border-b flex gap-2 overflow-x-auto">
                    {Object.keys(mockProducts).map((category) => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-2 rounded-full whitespace-nowrap font-medium transition-colors ${
                          selectedCategory === category
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div> */}

                  {/* Products Grid */}
                  <div className="flex-1 overflow-y-auto p-4">
                    {/* <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {filteredProducts.map((product) => (
                        <div
                          key={product.id}
                          className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow cursor-pointer"
                        >
                          <div className="text-4xl mb-2">{product.image}</div>
                          <h3 className="font-semibold text-gray-900 text-sm mb-1">{product.name}</h3>
                          <p className="text-xs text-gray-600 mb-3">{product.category}</p>
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-gray-900">S/ {product.price}</span>
                            <Button
                              size="sm"
                              className="bg-blue-600 hover:bg-blue-700 text-white"
                              onClick={() => addToCart(product)}
                            >
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div> */}
                  </div>
                </div>

                {/* Cart Sidebar */}
                <div className="w-80 bg-slate-50 border-l flex flex-col">
                  {/* Cart Header */}
                  <div className="p-4 border-b bg-white">
                    <div className="flex items-center gap-2 mb-2">
                      <ShoppingCart className="w-5 h-5 text-blue-600" />
                      <h3 className="font-bold text-gray-900">Resumen</h3>
                    </div>
                    <p className="text-xs text-gray-600">{cartItems.length} items agregados</p>
                  </div>

                  {/* Cart Items */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {cartItems.length === 0 ? (
                      <div className="text-center py-8">
                        <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">No hay items seleccionados</p>
                      </div>
                    ) : (
                      cartItems.map((item) => (
                        <div key={item.id} className="bg-white rounded-lg p-3 border border-gray-200">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-semibold text-gray-900 text-sm">{item.name}</p>
                              <p className="text-xs text-gray-600">S/ {item.price}</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFromCart(item.id)}
                              className="text-red-600 hover:text-red-700"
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
                            <span className="flex-1 text-center font-semibold text-sm">{item.quantity}</span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="h-8 w-8 p-0"
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                          <div className="mt-2 pt-2 border-t text-right">
                            <p className="font-bold text-gray-900 text-sm">
                              S/ {(item.price * item.quantity).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Cart Footer */}
                  <div className="p-4 border-t bg-white space-y-3">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Subtotal</span>
                        <span className="font-semibold text-gray-900">S/ {cartTotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">IGV (18%)</span>
                        <span className="font-semibold text-gray-900">
                          S/ {Math.round(cartTotal * 0.18).toLocaleString()}
                        </span>
                      </div>
                      <div className="border-t pt-2 flex justify-between">
                        <span className="font-bold text-gray-900">Total</span>
                        <span className="font-bold text-blue-600 text-lg">
                          S/ {Math.round(cartTotal * 1.18).toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1 bg-transparent"
                        onClick={() => {
                          setShowAddItemsModal(false)
                          setCartItems([])
                        }}
                      >
                        Cancelar
                      </Button>
                      <Button
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                        disabled={cartItems.length === 0}
                      >
                        Agregar a Venta
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
