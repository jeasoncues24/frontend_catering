import { fetchWithAuth } from "@/lib/fetchWithAuth"
import cookies from "js-cookie"

const getEndpoint = () =>
  process.env.NODE_ENV === "production"
    ? process.env.NEXT_PUBLIC_ENDPOINT_API_PROD
    : process.env.NEXT_PUBLIC_ENDPOINT_API_DEV

const getToken = () => {
  const token = cookies.get("authtoken")
  if (!token) throw new Error("Token de autenticación no disponible.")
  return token
}

export const getAgendaEvents = async (establishmentId: string) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const url = new URL(`${endpoint}/cotizacion/agenda/${establishmentId}`)

  const response = await fetchWithAuth(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`)
  }

  return await response.json()
}


export const getAgendaEventsByMonth = async (establishmentId: string, year: number, 
  month: number) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const url = new URL(`${endpoint}/cotizacion/agenda/${establishmentId}/month?year=${year}&month=${month}`)

  const response = await fetchWithAuth(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`)
  }

  return await response.json()
}


export const getAgendaEventById = async (eventId: string) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const url = new URL(`${endpoint}/cotizacion/agenda/event/${eventId}`)

  const response = await fetchWithAuth(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`)
  }

  return await response.json()
}



export const updateAgendaEventStatus = async (
  eventId: string, 
  status: number, 
  notes?: string
) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const url = new URL(`${endpoint}/cotizacion/agenda/event/${eventId}/status`)

  const response = await fetchWithAuth(url.toString(), {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status, notes })
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`)
  }

  return await response.json()
}
