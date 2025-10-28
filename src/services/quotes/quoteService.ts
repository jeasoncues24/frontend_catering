import { fetchWithAuth } from "@/lib/fetchWithAuth"
import cookies from "js-cookie"
import { Quote, QuoteFormData } from "@/types/quote"

const getEndpoint = () =>
  process.env.NODE_ENV === "production"
    ? process.env.NEXT_PUBLIC_ENDPOINT_API_PROD
    : process.env.NEXT_PUBLIC_ENDPOINT_API_DEV

const getToken = () => {
  const token = cookies.get("authtoken")
  if (!token) throw new Error("Token de autenticación no disponible.")
  return token
}

export const getQuotes = async (establishmentId: string) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const url = new URL(`${endpoint}/cotizacion/${establishmentId}`)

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

export const getQuoteById = async (quoteId: string) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const url = new URL(`${endpoint}/cotizacion/detail/${quoteId}`)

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

export const createQuote = async (data: Partial<Quote>) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const response = await fetchWithAuth(`${endpoint}/cotizacion`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`)
  }

  return await response.json()
}

export const updateQuote = async (quoteId: string, data: Partial<Quote>) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const response = await fetchWithAuth(`${endpoint}/quotes/${quoteId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`)
  }

  return await response.json()
}

export const deleteQuote = async (quoteId: string) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const response = await fetchWithAuth(`${endpoint}/quotes/${quoteId}`, {
    method: "DELETE",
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

export const convertQuoteToSale = async (quoteId: string) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const response = await fetchWithAuth(`${endpoint}/cotizacion/${quoteId}/convert`, {
    method: "POST",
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

export const updateQuoteStatus = async (quoteId: string, status: number) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const response = await fetchWithAuth(`${endpoint}/cotizacion/${quoteId}/status`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`)
  }

  return await response.json()
}
