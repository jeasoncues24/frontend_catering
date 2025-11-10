// services/logisticsService.ts
import { fetchWithAuth } from "@/lib/fetchWithAuth";
import cookies from "js-cookie";

const getEndpoint = () =>
  process.env.NODE_ENV === "production"
    ? process.env.NEXT_PUBLIC_ENDPOINT_API_PROD
    : process.env.NEXT_PUBLIC_ENDPOINT_API_DEV;

const getToken = () => {
  const token = cookies.get("authtoken");
  if (!token) throw new Error("Token de autenticación no disponible.");
  return token;
};

// =========================
// Inventario por evento
// =========================
export const getEventInventory = async (agendaId: string) => {
  const endpoint = getEndpoint();
  const token = getToken();
  const url = `${endpoint}/logistics/event/${agendaId}`;

  const response = await fetchWithAuth(url, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  return data.data;
};

// =========================
// Actualizar cantidad asignada
// =========================
export const updateProductInventory = async (
  inventoryId: string,
  quantityAssigned: number,
  warehouseId?: string,
  notes?: string
) => {
  const endpoint = getEndpoint();
  const token = getToken();
  const url = `${endpoint}/logistics/inventory/${inventoryId}`;

  const body: any = { quantity_assigned: quantityAssigned };
  if (warehouseId) body.warehouse_id = warehouseId;
  if (notes) body.notes = notes;

  const response = await fetchWithAuth(url, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  return data.data;
};

// =========================
// Productos disponibles en almacenes
// =========================
export const getAvailableProducts = async (establishmentId: string) => {
  const endpoint = getEndpoint();
  const token = getToken();
  const url = `${endpoint}/logistics/products/${establishmentId}`;

  const response = await fetchWithAuth(url, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  return data.data;
};

// =========================
// Asignar producto a evento
// =========================
export const assignProductToEvent = async (
  agendaId: string,
  productId: string,
  quantity: number,
  warehouseId?: string
) => {
  const endpoint = getEndpoint();
  const token = getToken();
  const url = `${endpoint}/logistics/assign`;

  const body: any = { agendaId, productId, quantity };
  if (warehouseId) body.warehouseId = warehouseId;

  const response = await fetchWithAuth(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  return data.data;
};

// =========================
// Stats de logística
// =========================
export const getLogisticsStats = async (establishmentId: string) => {
  const endpoint = getEndpoint();
  const token = getToken();
  const url = `${endpoint}/logistics/stats/${establishmentId}`;

  const response = await fetchWithAuth(url, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  return data.data;
};

// =========================
// Detalle de evento (header)
// =========================
export const getEventDetails = async (agendaId: string) => {
  const endpoint = getEndpoint();
  const token = getToken();
  const url = `${endpoint}/logistics/${agendaId}`;

  const response = await fetchWithAuth(url, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  return data.data;
};

// =========================
// Servicios: disponibilidad
// =========================
export type AvailabilityItem = {
  date: string;                 // ISO o 'YYYY-MM-DD'
  available: boolean;           // true si el servicio/capacidad está disponible
  capacity?: number;            // capacidad total del recurso
  booked?: number;              // ya reservado
  notes?: string;
};

export const getServiceAvailability = async (
  agendaId: string,
  serviceId: string
): Promise<AvailabilityItem[]> => {
  const endpoint = getEndpoint();
  const token = getToken();
  const url = `${endpoint}/logistics/services/${serviceId}/availability?agendaId=${encodeURIComponent(
    agendaId
  )}`;

  const response = await fetchWithAuth(url, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  return (data.data ?? []) as AvailabilityItem[];
};

// =========================
// Servicios: proveedores externos
// =========================
export type Supplier = {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  score?: number;               // rating opcional
  price_from?: number;          // precio base opcional
  lead_time_days?: number;      // tiempo de respuesta/entrega
};

export const getServiceSuppliers = async (
  serviceId: string,
  serviceName: string
): Promise<Supplier[]> => {
  const endpoint = getEndpoint();
  const token = getToken();
  const url = `${endpoint}/logistics/services/${serviceId}/suppliers?name=${encodeURIComponent(
    serviceName
  )}`;

  const response = await fetchWithAuth(url, {
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  return (data.data ?? []) as Supplier[];
};


async function opPost(
  agendaId: string,
  action: string,
  body?: any // por si en el futuro necesitas payloads (ej. notas)
) {
  const endpoint = getEndpoint();
  const token = getToken();

  // ✅ Ruta propuesta:
  let url = `${endpoint}/logistics/operation/${agendaId}/${action}`;

  // ❗Si tu backend usa otra convención, cambia por esta:
  // let url = `${endpoint}/logistics/operation/${action}/${agendaId}`;

  const resp = await fetchWithAuth(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!resp.ok) {
    const errorText = await resp.text();
    throw new Error(`Error ${resp.status}: ${resp.statusText} - ${errorText}`);
  }

  const data = await resp.json();
  return data.data; // mantenemos tu convención
}

/**
 * 1) PLANNED -> PICKING
 * Crea/abre la operación para el evento.
 */
export async function startOperation(agendaId: string) {
  return opPost(agendaId, "start");
}

/**
 * 2) PICKING (generar/editar guía de salida)
 * Debe crear un GuidesWarehouse (type_guide=2) y devolver su id si aplica.
 */
export async function createDispatchGuide(
  agendaId: string,
  payload: {
    establishmentId: string;
    userId: string;
    providerId: string;
    items: Array<{
      productId: string;
      warehouseId: string;
      quantity: number;
      cost?: number;
    }>;
    notes?: string;
  }
) {
  return opPost(agendaId, "dispatch-guide", payload);
}
/**
 * 3) Confirmar que lo preparado salió (si manejas un “confirm loaded” explícito).
 * Puedes mover el estado a LOADED o simplemente marcar la guía como emitida.
 */
export async function confirmLoaded(agendaId: string) {
  return opPost(agendaId, "confirm-loaded");
}

/**
 * 4) IN_EVENT
 * Marcar que el evento está en curso (tracking).
 */
export async function markInEvent(agendaId: string) {
  return opPost(agendaId, "in-event");
}

/**
 * 5) RETURNING (crear guía de retorno)
 * Crea GuidesWarehouse (type_guide=1) para la devolución.
 */
export async function createReturnGuide(
  agendaId: string,
  payload: {
    establishmentId: string;
    userId: string;
    providerId: string;
    items: Array<{
      productId: string;
      warehouseId: string;
      quantity: number;
      cost?: number;
    }>;
    notes?: string;
  }
) {
  return opPost(agendaId, "return-guide", payload);
}

/**
 * 6) RECONCILE/CLOSED
 * Conciliación (salió vs volvió) y cierre de la operación.
 */
export async function reconcileAndClose(agendaId: string) {
  return opPost(agendaId, "reconcile-close");
}