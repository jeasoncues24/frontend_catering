// components/operation/EventOperation.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Package,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Search,
  Clock,
  MapPin,
  Info,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ProductStockCard } from "@/components/operation/ProductStockCard";
import ServiceAvailabilityDialog from "./ServiceAvailabilityDialog";
import SupplierSearchDialog from "./SupplierSearchDialog";
import OperationTimeline from "./OperationTimeline";
import {
  confirmLoaded,
  createDispatchGuide,
  createReturnGuide,
  markInEvent,
  reconcileAndClose,
  startOperation,
} from "@/services/logistic/logisticsService";
import type { OperationStatus } from "@/types/operation";
import { customToast } from "../ui/custom-toast";
import DispatchGuideModal from "./DispatchGuideModal";
import ReturnGuideModal from "./ReturnGuideModal";

/* IMPORTAR MODALES NECESARIOS */
// IMPORTANTE: Debes crear estos componentes. Aquí los simulamos.
// import DispatchGuideModal from "./DispatchGuideModal"; 
// import ReturnGuideModal from "./ReturnGuideModal"; 


/* ===== Tipos ===== */
// ... (Tipos omitidos por brevedad, pero mantenidos en tu archivo original) ...

interface BackendCategory { id?: string; name?: string; }
interface BackendProduct { id?: string; name?: string; image?: string; category?: BackendCategory; }
interface BackendService { id?: string; name?: string; image?: string; category?: BackendCategory; }

interface SaleProduct {
  id: string;
  product_id: string;
  description?: string;
  quantity: number | string;
  product?: BackendProduct;
}
interface SaleService {
  id: string;
  service_id: string;
  description?: string;
  quantity: number | string;
  service?: BackendService;
}
interface SaleMenu {
  id: string;
  description?: string;
  quantity: number | string;
  buildYourMenu?: {
    id: string;
    product_id?: string;
    structureMenuId?: string;
    type_component_menu_id?: string;
    product?: BackendProduct;
  };
}

interface InventoryProductFromAPI {
  id: string;
  type: "product";
  product_id: string;
  name: string;
  category: string;
  image?: string | null;
  quantity_required: number;
  quantity_available: number;
  quantity_assigned_to_event?: number;
  warehouses?: { id: string; name: string; qty: number }[];
  status: "ok" | "low" | "none";
  notes?: string | null;
}

interface InventoryServiceFromAPI {
  id: string;
  type: "service";
  service_id: string;
  name: string;
  category: string;
  image?: string | null;
  quantity_required: number;
  quantity_available: number;
  quantity_assigned_to_event?: number;
  warehouses?: { id: string; name: string; qty: number }[];
  status: "ok" | "low" | "none";
  notes?: string | null;
}

interface InventoryMenuFromAPI {
  id: string;
  type: "menu";
  description: string;
  quantity_required: number;
  quantity_available: number;
  quantity_assigned_to_event?: number;
  warehouses?: { id: string; name: string; qty: number }[];
  status: "ok" | "low" | "none";
  buildYourMenu?: {
    id: string;
    product_id?: string | null;
    type_component_menu_id?: string | null;
    structureMenuId?: string | null;
    product_name?: string | null;
    category?: string | null;
  };
}

interface AgendaDataFromBackend {
  id: string;
  sale_id: string;
  event_date: string;
  event_time_start: string;
  event_time_end: string;
  event_type: string;
  location: string;
  guests_count: number;
  notes: string;
  status: number;
  sale?: {
    id: string;
    saleProduct?: SaleProduct[];
    saleProducts?: SaleProduct[];
    saleService?: SaleService[];
    saleServices?: SaleService[];
    saleMenu?: SaleMenu[];
    saleMenus?: SaleMenu[];
    client?: { name: string; phone?: string };
    cotizacion?: { local_event?: string; quantity_person?: number };
  };
  inventory?: {
    products?: InventoryProductFromAPI[];
    services?: InventoryServiceFromAPI[];
    menus?: InventoryMenuFromAPI[];
  };
}

interface EventOperationProps {
  agendaId: string;
  agendaData?: AgendaDataFromBackend;
  eventData?: {
    title: string;
    date: string;
    time: string;
    location: string;
    guests: number;
    status: string;
    client: string;
    phone: string;
  };
  companyId: string;
  establishmentId: string;
}
/* ===== Fin Tipos ===== */


const EventOperation = ({ 
  agendaId, 
  agendaData, 
  eventData, 
  companyId, 
  establishmentId 
}: EventOperationProps) => {
  const router = useRouter();

  const [qProducts, setQProducts] = useState("");
  const [qServices, setQServices] = useState("");
  const [qMenu, setQMenu] = useState("");
  const [refreshkey, setRefreshKey] = useState(0);

  // --- NUEVOS ESTADOS PARA MODALES DE GUÍAS ---
  const [showDispatchGuideModal, setShowDispatchGuideModal] = useState(false);
  const [showReturnGuideModal, setShowReturnGuideModal] = useState(false);

  const [hasDispatchGuide, setHasDispatchGuide] = useState(false);
  const [hasReturnGuide, setHasReturnGuide] = useState(false);


  // ------------------------------------------

  // Preferir inventario enriquecido del backend
  const apiProducts = (agendaData?.inventory?.products ?? []) as InventoryProductFromAPI[];
  const apiServices = (agendaData?.inventory?.services ?? []) as InventoryServiceFromAPI[];
  const apiMenus = (agendaData?.inventory?.menus ?? []) as InventoryMenuFromAPI[];

  // Fallback si backend aún no manda inventory
  const sale = agendaData?.sale;
  const rawProducts = (sale?.saleProduct ?? sale?.saleProducts ?? []) as SaleProduct[];
  const rawServices = (sale?.saleService ?? sale?.saleServices ?? []) as SaleService[];
  const rawMenus = (sale?.saleMenu ?? sale?.saleMenus ?? []) as SaleMenu[];

  // Cabecera formateada
  const display = useMemo(() => {
    if (eventData) return eventData;

    if (!agendaData) {
      return {
        title: "Evento sin título",
        date: "Sin fecha",
        time: "Sin horario",
        location: "Sin ubicación",
        guests: 0,
        status: "pending" as const,
        client: "Sin cliente",
        phone: "Sin teléfono",
      };
    }

    const date = new Date(agendaData.event_date);
    const dateStr = isNaN(date.getTime())
      ? agendaData.event_date
      : date.toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "2-digit" });

    return {
      title: agendaData.event_type,
      date: dateStr,
      time: `${agendaData.event_time_start} - ${agendaData.event_time_end || ""}`.trim(),
      location: agendaData.location,
      guests: agendaData.guests_count,
      status: agendaData.status === 1 ? ("confirmed" as const) : ("pending" as const),
      client: agendaData.sale?.client?.name || "Cliente no especificado",
      phone: agendaData.sale?.client?.phone || "Sin teléfono",
    };
  }, [agendaData, eventData]);

  console.log(agendaData)

  // Fallback builders
  const fallbackProducts: InventoryProductFromAPI[] = useMemo(() => {
    return rawProducts.map((p) => {
      const required = Number(p.quantity) || 0;
      const available = Number((p.product as any)?.stock ?? 0);
      const status: "ok" | "low" | "none" =
        available === 0 ? "none" : available < required ? "low" : "ok";
      return {
        id: p.id,
        type: "product",
        product_id: p.product_id,
        name: p.product?.name || p.description || "Producto sin nombre",
        category: p.product?.category?.name || "Sin categoría",
        image: p.product?.image,
        quantity_required: required,
        quantity_available: available,
        quantity_assigned_to_event: 0,
        warehouses: [],
        status,
        notes: p.description ?? null,
      };
    });
  }, [rawProducts]);

  const fallbackServices: InventoryServiceFromAPI[] = useMemo(() => {
    return rawServices.map((s) => ({
      id: s.id,
      type: "service",
      service_id: s.service_id,
      name: s.service?.name || s.description || "Servicio sin nombre",
      category: s.service?.category?.name || "Sin categoría",
      image: s.service?.image,
      quantity_required: Number(s.quantity) || 0,
      quantity_available: 0,
      quantity_assigned_to_event: 0,
      warehouses: [],
      status: "none",
      notes: s.description ?? null,
    }));
  }, [rawServices]);

  const fallbackMenus: InventoryMenuFromAPI[] = useMemo(() => {
    return rawMenus.map((m) => ({
      id: m.id,
      type: "menu",
      description: m.description || "Ítem de menú",
      quantity_required: Number(m.quantity) || 0,
      quantity_available: 0,
      quantity_assigned_to_event: 0,
      warehouses: [],
      status: "none",
      buildYourMenu: m.buildYourMenu
        ? {
            id: m.buildYourMenu.id,
            product_id: m.buildYourMenu.product_id ?? null,
            type_component_menu_id: m.buildYourMenu.type_component_menu_id ?? null,
            structureMenuId: m.buildYourMenu.structureMenuId ?? null,
            product_name: (m.buildYourMenu as any)?.product?.name ?? null,
            category: (m.buildYourMenu as any)?.product?.category?.name ?? null,
          }
        : undefined,
    }));
  }, [rawMenus]);

  // Fuente final
  const products = apiProducts.length ? apiProducts : fallbackProducts;
  const services = apiServices.length ? apiServices : fallbackServices;
  const menus = apiMenus.length ? apiMenus : fallbackMenus;

  const stats = useMemo(
    () => ({
      products: products.length,
      services: services.length,
      menus: menus.length,
    }),
    [products, services, menus]
  );

  // Filtros
  const filteredProducts = useMemo(() => {
    const q = qProducts.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        (p.name ?? "").toLowerCase().includes(q) ||
        (p.category ?? "").toLowerCase().includes(q)
    );
  }, [products, qProducts]);

  const filteredServices = useMemo(() => {
    const q = qServices.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        (s.name ?? "").toLowerCase().includes(q) ||
        (s.category ?? "").toLowerCase().includes(q)
    );
  }, [services, qServices]);

  const filteredMenus = useMemo(() => {
    const q = qMenu.trim().toLowerCase();
    if (!q) return menus;
    return menus.filter(
      (m) =>
        (m.description ?? "").toLowerCase().includes(q) ||
        (m.buildYourMenu?.product_name ?? "").toLowerCase().includes(q) ||
        (m.buildYourMenu?.category ?? "").toLowerCase().includes(q)
    );
  }, [menus, qMenu]);

  // Helpers
  const warehousesToText = (ws?: { id: string; name: string; qty: number }[]) =>
    (ws?.length ?? 0) > 0
      ? ws!.map((w) => `${w.name} (${w.qty})`).join(", ")
      : "Sin almacén";

  // Modales (servicios)
  const [showAvailability, setShowAvailability] = useState(false);
  const [showSuppliers, setShowSuppliers] = useState(false);
  const [currentService, setCurrentService] = useState<{
    id: string;
    name: string;
    quantityNeeded: number;
    date?: string;
    time?: string;
  } | null>(null);

  const openAvailability = (svc: any) => {
    setCurrentService({
      id: svc.service_id ?? svc.id,
      name: svc.name,
      quantityNeeded: svc.quantity_required ?? 1,
      date: display.date,
      time: display.time,
    });
    setShowAvailability(true);
  };

  const openSuppliers = (svc: any) => {
    setCurrentService({
      id: svc.service_id ?? svc.id,
      name: svc.name,
      quantityNeeded: svc.quantity_required ?? 1,
    });
    setShowSuppliers(true);
  };

  const formatDateISO = (isoDate: string | Date) => {
    let date: Date
    
    if (typeof isoDate === 'string') {
      // Si viene como "2025-11-01T00:00:00.000Z", extraer solo la fecha
      const dateOnly = isoDate.split('T')[0] // "2025-11-01"
      const [y, m, d] = dateOnly.split('-').map(Number)
      date = new Date(y, m - 1, d) // Crear fecha local
    } else {
      date = isoDate
    }
    
    return date.toLocaleDateString("es-PE", {
      day: "numeric",
      month: "long",
      year: "numeric"
    })
  }

  // Timeline / estado
  const [opStatus, setOpStatus] = useState<OperationStatus>(
    (agendaData as any)?.operation_status ?? "PLANNED"
  );

  async function doAndRefresh(fn: () => Promise<any>, next?: OperationStatus) {
    customToast.loading({ title: "Procesando operación...", description: "Por favor, espera." });
    try {
        await fn();
        if (next) setOpStatus(next);
        customToast.success({ title: "Operación exitosa", description: "El estado ha sido actualizado." });
    } catch (error: any) {
        console.error("Error en doAndRefresh:", error);
        customToast.error({ title: "Error en la operación", description: error.message || "Ocurrió un error inesperado." });
    } finally {
        // En un escenario real, aquí podrías forzar una recarga de datos de la agenda.
        setRefreshKey(prev => prev + 1); 
    }
  }

  useEffect(() => {
    async function fetchOperationStatus() {
      try {
        const endpoint = process.env.NEXT_PUBLIC_ENDPOINT_API_DEV || 'http://localhost:4000/api/v1';

        const response = await fetch(
          `${endpoint}/logistics/operation/${agendaId}/status`,
          {
            headers: { "Content-Type": "application/json" },
          }
        );
        const data = await response.json();
        if (data.status && data.data.operation_status) {
          setOpStatus(data.data.operation_status);
        }
      } catch (error) {
        console.error("Error fetching operation status:", error);
      }
    }
    
    // Solo si el estado inicial es el fallback, intentamos obtener el real.
    if ((agendaData as any)?.op_status === "PLANNED" || opStatus === "PLANNED") {
        fetchOperationStatus();
    }
    
  }, [agendaId]);

  useEffect(() => {
    async function checkExistingGuides() {
      try {
        const endpoint = process.env.NEXT_PUBLIC_ENDPOINT_API_DEV || 'http://localhost:4000/api/v1';
        
        // Consultar guías existentes
        const response = await fetch(`${endpoint}/logistics/guides/${agendaId}`);
        const data = await response.json();
        
        if (data.status && data.data) {
          setHasDispatchGuide(!!data.data.dispatch_guide);
          setHasReturnGuide(!!data.data.return_guide);
        }
      } catch (error) {
        console.error("Error checking guides:", error);
      }
    }
    
    if (opStatus === "PICKING" || opStatus === "IN_EVENT") {
      checkExistingGuides();
    }
  }, [agendaId, opStatus]);

  const handleReserveColaboradores = async (reservations: { 
    colaboradorId: string; 
    agendaId: string; 
    serviceId: string 
  }[]) => {
    try {
      const endpoint = process.env.NEXT_PUBLIC_ENDPOINT_API_DEV || 'http://localhost:4000/api/v1';
      const fullEndpoint = `${endpoint}/logistics/add-colaborador-event`;

      const response = await fetch(fullEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reservations), 
      });

      const result = await response.json();

      if (response.ok && result.status) {
        customToast.success({
          title: "Asignación exitosa",
          description: `${result.data.count} colaboradores han sido asignados al servicio.`
        });
        setRefreshKey((prev) => prev + 1); 
      } else {
        customToast.error({
          title: "Error de asignación",
          description: result.message || "Ocurrió un error al intentar asignar los colaboradores."
        });
      }
    } catch (error) {
      console.error("Error consumiendo el endpoint:", error);
      customToast.error({
        title: "Error de conexión",
        description: "No se pudo conectar con el servidor para realizar la asignación."
      });
    }
  };

  // --- NUEVOS HANDLERS PARA GUÍAS ---
  
  // Handler que abre el modal de Guía de Despacho
  const handleOpenDispatchGuideModal =  async () => {
    setShowDispatchGuideModal(true);
  };

  // Handler que se llama desde el modal al CONFIRMAR la Guía de Despacho
  // Nota: `dispatchPayload` debe ser del tipo que requiere `createDispatchGuide`
  // const handleCreateDispatch = async (dispatchPayload: any) => {
  //   // Cerrar el modal (opcional, si se hace dentro del modal)
  //   setShowDispatchGuideModal(false); 
    
  //   // Llamar a doAndRefresh con los dos argumentos requeridos por createDispatchGuide
  //   await doAndRefresh(
  //     () => createDispatchGuide(agendaId, dispatchPayload),
  //     "LOADED" // O el estado correcto después de crear la guía y cargar
  //   );
  // };

  // Handler que abre el modal de Guía de Retorno
  const handleOpenReturnGuideModal = async () => {
    setShowReturnGuideModal(true);
  };

  // Handler que se llama desde el modal al CONFIRMAR la Guía de Retorno
  // Nota: `returnPayload` debe ser del tipo que requiere `createReturnGuide`
  // const handleCreateReturn = async (returnPayload: any) => {
  //   // Cerrar el modal (opcional, si se hace dentro del modal)
  //   setShowReturnGuideModal(false); 
    
  //   // Llamar a doAndRefresh con los dos argumentos requeridos por createReturnGuide
  //   await doAndRefresh(
  //     () => createReturnGuide(agendaId, returnPayload),
  //     "RECONCILE" // O el estado correcto después de crear la guía de retorno
  //   );
  // };
 
  const handleCreateDispatch = async (dispatchPayload: any) => {
    setShowDispatchGuideModal(false); 
    
    await doAndRefresh(
      () => createDispatchGuide(agendaId, dispatchPayload),
      "LOADED" 
    );
    
    setHasDispatchGuide(true); // MARCAR QUE YA EXISTE
  };

  // Después de crear guía de retorno:
  const handleCreateReturn = async (returnPayload: any) => {
    setShowReturnGuideModal(false); 
    
    await doAndRefresh(
      () => createReturnGuide(agendaId, returnPayload),
      "RECONCILE"
    );
    
    setHasReturnGuide(true); // MARCAR QUE YA EXISTE
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Topbar compacto */}
      <div className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto w-full max-w-full px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Button>
            <div className="hidden md:block h-4 w-px bg-border" />
            <p className="text-sm text-muted-foreground">
              {formatDateISO(display.date)} · {display.time} · {display.location}
            </p>
          </div>
          
        </div>
      </div>

      {/* Banner de alerta SOLO en estado PLANNED */}
      {opStatus === "PLANNED" && (
        <div className="border-b border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
          <div className="mx-auto max-w-full px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="rounded-full bg-amber-100 p-2 shrink-0">
                  <AlertCircle className="h-5 w-5 text-amber-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-amber-900">
                    Operación lista para iniciar
                  </p>
                  <p className="text-xs text-amber-700 mt-0.5">
                    Revisa el plan de producción y verifica recursos. Inicia desde el timeline cuando estés listo.
                  </p>
                </div>
              </div>
              <Button 
                variant="default"
                size="sm"
                className="bg-amber-600 hover:bg-amber-700 shrink-0 h-12"
                onClick={() => doAndRefresh(() => startOperation(agendaId), "PICKING")}
              >
                Iniciar operacion ahora
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Contenido */}
      <div className="mx-auto max-w-full px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Columna principal */}
        <div className="lg:col-span-8 space-y-6">
          {/* Hero Card */}
          <Card className="border-border/40">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-2xl">EVENTO {display.title}</CardTitle>
                  <CardDescription className="mt-1">
                    Cliente: {display.client} • {display.phone || "Sin teléfono"}
                    <Button className="mx-4 border border-black hover:bg-black hover:text-white" variant="outline" >
                      Lista invitados
                    </Button>
                  </CardDescription>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl border bg-card px-3 py-2">
                    <p className="text-[11px] text-muted-foreground">Productos</p>
                    <p className="text-lg font-semibold leading-tight">{stats.products}</p>
                  </div>
                  <div className="rounded-xl border bg-card px-3 py-2">
                    <p className="text-[11px] text-muted-foreground">Servicios</p>
                    <p className="text-lg font-semibold leading-tight">{stats.services}</p>
                  </div>
                  <div className="rounded-xl border bg-card px-3 py-2">
                    <p className="text-[11px] text-muted-foreground">Menú</p>
                    <p className="text-lg font-semibold leading-tight">{stats.menus}</p>
                  </div>
                </div>
              </div>
            </CardHeader>
            <Separator />
            <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <Label className="text-xs text-muted-foreground">Fecha y Hora</Label>
                <div className="mt-1 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{formatDateISO(display.date)} — {display.time}</span>
                </div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Ubicación</Label>
                <div className="mt-1 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="truncate">{display.location}</span>
                </div>
              </div>
              <div>
                <Label className="text-xs text-muted-foreground">Invitados</Label>
                <p className="mt-1">{agendaData?.guests_count ?? 0} personas</p>
              </div>
            </CardContent>
          </Card>

          {/* Tabs de inventario */}
          <Card className="border-border/40">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Plan de producción</CardTitle>
              <CardDescription>Gestiona materiales, servicios y menú del evento</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="products" className="space-y-5">
                <TabsList className="bg-muted/30">
                  <TabsTrigger value="products" className="gap-2">
                    <Package className="h-4 w-4" />
                    Productos ({filteredProducts.length})
                  </TabsTrigger>
                  <TabsTrigger value="services" className="gap-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Servicios ({filteredServices.length})
                  </TabsTrigger>
                  <TabsTrigger value="menu" className="gap-2">
                    <FileText className="h-4 w-4" />
                    Menú ({filteredMenus.length})
                  </TabsTrigger>
                </TabsList>


                {/* Productos */}
                <TabsContent value="products" className="space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <h3 className="text-base font-medium">Productos</h3>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
                      <Input
                        placeholder="Buscar productos..."
                        className="w-full h-10 pl-10 pr-10 py-2 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600 border-0"
                        value={qProducts}
                        onChange={(e) => setQProducts(e.target.value)}
                      />
                    </div>
                  </div>

                  {filteredProducts.length === 0 ? (
                    <Card className="border-dashed">
                      <CardContent className="py-10 text-center">
                        <Package className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                        <p className="text-sm text-muted-foreground">
                          No hay productos para este evento.
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {filteredProducts.map((p) => (
                        <ProductStockCard
                          key={p.id}
                          product={{
                            id: p.id,
                            name: (p as any).name,
                            category: (p as any).category,
                            quantityNeeded: (p as any).quantity_required,
                            quantityAvailable: (p as any).quantity_available,
                            unit: "unidades",
                            status: (p as any).status,
                            location: warehousesToText((p as any).warehouses),
                            productId: (p as any).product_id,
                            notes: (p as any).notes ?? "",
                          }}
                          onQuerySupplier={(prod) => {
                            if ((p as any).status !== "ok") {
                              openSuppliers({
                                id: p.id,
                                name: (p as any).name,
                                service_id: (p as any).product_id,
                                quantity_required: (p as any).quantity_required,
                              });
                            }
                          }}
                        />
                      ))}
                    </div>
                  )}
                </TabsContent>

                {/* Servicios */}
                <TabsContent value="services" className="space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <h3 className="text-base font-medium">Servicios</h3>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
                      <Input
                        placeholder="Buscar servicios..."
                        className="w-full h-10 pl-10 pr-10 py-2 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600 border-0"
                        value={qServices}
                        onChange={(e) => setQServices(e.target.value)}
                      />
                    </div>
                  </div>

                  {filteredServices.length === 0 ? (
                    <Card className="border-dashed">
                      <CardContent className="py-10 text-center">
                        <AlertTriangle className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                        <p className="text-sm text-muted-foreground">
                          No hay servicios configurados para este evento.
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-3">
                      {filteredServices.map((s) => {
                        const quantityNeeded =
                          (s as any).quantity_required ?? (s as any).quantity ?? 0;
                        return (
                          <div
                            key={s.id}
                            className="rounded-lg border bg-card px-4 py-3 flex items-center justify-between gap-4"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-medium truncate">{(s as any).name}</p>
                                <Badge variant="outline" className="text-xs shrink-0">
                                  {(s as any).category || "Sin categoría"}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                Requerido: <span className="font-medium">{quantityNeeded}</span> veces
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {opStatus === "PLANNED" && (
                                <>
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => openAvailability(s)}
                                  >
                                    Ver disponibilidad
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openSuppliers(s)}
                                  >
                                    Consultar terceros
                                  </Button>
                                </>
                              ) }
                              
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </TabsContent>

                {/* Menú */}
                <TabsContent value="menu" className="space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <h3 className="text-base font-medium">Menú</h3>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/50" />
                      <Input
                        placeholder="Buscar en el menú..."
                        className="w-full h-10 pl-10 pr-10 py-2 rounded-lg bg-gray-100 text-gray-700 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-600 border-0"
                        value={qMenu}
                        onChange={(e) => setQMenu(e.target.value)}
                      />
                    </div>
                  </div>

                  {filteredMenus.length === 0 ? (
                    <Card className="border-dashed">
                      <CardContent className="py-10 text-center">
                        <FileText className="h-10 w-10 mx-auto text-muted-foreground/50 mb-3" />
                        <p className="text-sm text-muted-foreground">
                          No hay ítems de menú en este evento.
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                      {filteredMenus.map((m) => (
                        <Card key={m.id} className="border-border/40">
                          <CardHeader className="pb-2">
                            <CardTitle className="text-base truncate">
                              {(m as any).description}
                            </CardTitle>
                            <CardDescription>
                              Cantidad: {(m as any).quantity_required}
                            </CardDescription>
                          </CardHeader>
                          {(m as any).buildYourMenu?.product_name && (
                            <CardContent className="pt-0 text-xs text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Info className="h-3.5 w-3.5" />
                                <span>
                                  {(m as any).buildYourMenu?.product_name} ·{" "}
                                  {(m as any).buildYourMenu?.category}
                                </span>
                              </div>
                            </CardContent>
                          )}
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar derecha (sticky) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="sticky top-[72px] space-y-6">
            <OperationTimeline
              agendaId={agendaId}
              status={opStatus}
              hasDispatchGuide={hasDispatchGuide} 
              hasReturnGuide={hasReturnGuide}
              onStart={() => doAndRefresh(() => startOperation(agendaId), "PICKING")}
              
              // --- CAMBIO CLAVE AQUÍ ---
              // Ahora llama a la función que abre el modal y NO a la función de servicio directamente.
              onCreateDispatch={handleOpenDispatchGuideModal}
              
              onConfirmLoaded={() => doAndRefresh(() => confirmLoaded(agendaId), "LOADED")}
              onMarkInEvent={() => doAndRefresh(() => markInEvent(agendaId), "IN_EVENT")}
              
              // --- CAMBIO CLAVE AQUÍ ---
              // Ahora llama a la función que abre el modal y NO a la función de servicio directamente.
              onCreateReturn={handleOpenReturnGuideModal}
              
              onReconcileClose={() => doAndRefresh(() => reconcileAndClose(agendaId), "CLOSED")}
            />

            <Card className="border-border/40">
              <CardHeader>
                <CardTitle className="text-base">Información del cliente</CardTitle>
                <CardDescription>Contacto y resumen</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 text-sm">
                <div>
                  <Label className="text-xs text-muted-foreground">Cliente</Label>
                  <p className="font-medium mt-1">{display.client}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Teléfono</Label>
                  <p className="mt-1">{display.phone}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Ubicación</Label>
                  <p className="mt-1">{display.location}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Invitados</Label>
                  <p className="mt-1">{agendaData?.guests_count ?? 0} personas</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Modales */}
      {currentService && (
        <ServiceAvailabilityDialog
          open={showAvailability}
          onOpenChange={setShowAvailability}
          agendaId={agendaId}
          companyId={companyId}
          establishmentId={establishmentId}
          service={currentService}
          onReserve={handleReserveColaboradores}
        />
      )}

      {currentService && (
        <SupplierSearchDialog
          open={showSuppliers}
          onOpenChange={setShowSuppliers}
          service={currentService}
          onRequestQuote={(supplierId) => {
            console.log("Solicitar cotización -> proveedor:", supplierId);
          }}
          onCreatePO={async (supplierId) => {
            console.log("Crear OC -> proveedor:", supplierId);
          }}
        />
      )}
      
      {/* --- NUEVOS MODALES PARA GUÍAS --- */}
      {/* Debes crear el componente DispatchGuideModal y pasarle el handler */}
      {/* Ejemplo SIMULADO: */}
      {showDispatchGuideModal && (
          /*
          <DispatchGuideModal
              open={showDispatchGuideModal}
              onOpenChange={setShowDispatchGuideModal}
              agendaId={agendaId}
              onConfirm={handleCreateDispatch} // Pasa el handler que llamará a createDispatchGuide
              inventoryProducts={products}
          />
          */
          <DispatchGuideModal
            open={showDispatchGuideModal}
            onOpenChange={setShowDispatchGuideModal}
            agendaId={agendaId}
            establishmentId={establishmentId}
            inventoryProducts={products}
            onConfirm={handleCreateDispatch}
          />
      )}
      
      {/* Debes crear el componente ReturnGuideModal y pasarle el handler */}
      {/* Ejemplo SIMULADO: */}
      {showReturnGuideModal && (
          /*
          <ReturnGuideModal
              open={showReturnGuideModal}
              onOpenChange={setShowReturnGuideModal}
              agendaId={agendaId}
              onConfirm={handleCreateReturn} // Pasa el handler que llamará a createReturnGuide
              inventoryProducts={products}
          />
          */
          <ReturnGuideModal
            open={showReturnGuideModal}
            onOpenChange={setShowReturnGuideModal}
            agendaId={agendaId}
            establishmentId={establishmentId}
            onConfirm={handleCreateReturn}
          />
      )}
      {/* ------------------------------------ */}

    </div>
  );
};

export default EventOperation;