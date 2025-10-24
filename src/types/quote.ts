export interface Quote {
  id: string
  quoteNumber: string
  clientName: string
  clientEmail?: string
  clientPhone?: string
  status: number;
  eventType: string
  budgetPerPerson: number
  numberOfGuests: number
  totalEstimate: number
  packageId?: string
  packageData?: any
  customizations: QuoteCustomizations
  menu: QuoteMenu
  notes?: string
  createdAt: string
  updatedAt: string
  expiresAt?: string
  establishmentId: string
  eventDate?: string
  eventDateType?: "fija" | "tentativa"
  eventTimeOfDay?: "dia" | "noche"
  location?: any
  payments?: PaymentSchedule
}

export type QuoteStatus =
  | "draft"           // Borrador inicial
  | "sent"            // Enviada al cliente
  | "viewed"          // Cliente la ha visto
  | "negotiating"     // En negociación
  | "accepted"        // Aceptada por cliente
  | "rejected"        // Rechazada
  | "expired"         // Expirada
  | "converted"       // Convertida a venta

export interface QuoteCustomizations {
  selectedLocation?: any
  selectedServices?: any[]
  selectedProducts?: any[]
  selectedGifts?: any[]
  additionalRequests?: string
}

export interface QuoteMenu {
  starters: MenuItem[]
  mainCourses: MenuItem[]
  desserts: MenuItem[]
  beverages: MenuItem[]
}

export interface MenuItem {
  id: string
  name: string
  category: string
  price?: number
}

export interface PaymentSchedule {
  totalPackage: number
  locationPrice: number
  totalWithLocation: number
  payments: {
    number: number
    name: string
    percentage: number
    amount: number
    description: string
  }[]
}

export interface QuoteFormData {
  packageData: any
  budgetPerPerson: number
  numberOfGuests: number
  eventType: string
  selectedPackageId?: string
  eventDate?: string
  eventDateType?: "fija" | "tentativa"
  eventTimeOfDay?: "dia" | "noche"
  customizations: QuoteCustomizations
  menu: any
  clientName: string
  clientEmail?: string
  clientPhone?: string
  notes?: string
}

export const BUDGET_RANGES = [
  { label: "S/ 150 - S/ 200", min: 150, max: 200, value: 175 },
  { label: "S/ 250 - S/ 300", min: 250, max: 300, value: 275 },
  { label: "Más de S/ 350", min: 350, max: 500, value: 400 },
  { label: "Personalizado", min: 0, max: 0, value: 0 },
]

export const EVENT_TYPES = [
  { value: "matrimonio", label: "Matrimonio" },
  { value: "bautizo", label: "Bautizo" },
  { value: "cumpleaños", label: "Cumpleaños" },
  { value: "aniversario", label: "Aniversario" },
  { value: "corporativo", label: "Evento Corporativo" },
  { value: "graduacion", label: "Graduación" },
  { value: "otro", label: "Otro" },
]

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, { label: string; color: string }> = {
  draft: { label: "Borrador", color: "bg-gray-500" },
  sent: { label: "Enviada", color: "bg-blue-500" },
  viewed: { label: "Vista", color: "bg-cyan-500" },
  negotiating: { label: "Negociando", color: "bg-yellow-500" },
  accepted: { label: "Aceptada", color: "bg-green-500" },
  rejected: { label: "Rechazada", color: "bg-red-500" },
  expired: { label: "Expirada", color: "bg-gray-400" },
  converted: { label: "Convertida", color: "bg-purple-500" },
}
