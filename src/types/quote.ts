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
  location?: string
  payments?: PaymentSchedule
}

export type QuoteStatus =
  | 1        // Borrador inicial
  | 2           // Enviada al cliente
  | 3        // Aceptada por cliente
  | 4      // Convertida a venta

export interface QuoteCustomizations {
  selectedLocation?: string
  selectedServices?: string[]
  selectedProducts?: string[]
  selectedGifts?: string[]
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

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, { id: number, label: string; color: string }> = {
  1: { id: 1, label: "Borrador", color: "bg-gray-500" },
  2: { id: 2, label: "Enviada/Negociacion", color: "bg-blue-500" },
  3: { id: 3, label: "Aceptada", color: "bg-green-500" },
  4: { id: 4, label: "Convertida", color: "bg-purple-500" },
}
