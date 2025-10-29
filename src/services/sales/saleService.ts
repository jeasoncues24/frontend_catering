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

export const getSales = async (establishmentId: string) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const url = new URL(`${endpoint}/sales/${establishmentId}`)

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

export const historyPaymentSale = async (saleId: string) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const url = new URL(`${endpoint}/sales/history-payments/${saleId}`)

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


export const paymentSale = async (saleId: string, paymentAmount: any, paymentMethod: string, notes: string) => {
  const endpoint = getEndpoint()
  const token = getToken()

  const url = new URL(`${endpoint}/sales/payments`)

  const data = {
    saleId: saleId,
    amount: paymentAmount,
    method: paymentMethod,
    notes: notes
  }

  console.log(data);

  const response = await fetchWithAuth(url.toString(), {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data)
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`${errorText}`)
  }

  return await response.json()
}