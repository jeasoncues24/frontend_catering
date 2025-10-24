import { useState, useEffect } from "react"
import { getQuotes, getQuoteById } from "@/services/quotes/quoteService"
import { Quote } from "@/types/quote"

export const useQuotes = (establishmentId?: string, refreshKey?: number) => {
  const [quotes, setQuotes] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchQuotes = async () => {
    if (!establishmentId) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await getQuotes(establishmentId)
      setQuotes(response.data || [])
    } catch (err: any) {
      setError(err.message || "Error al cargar las cotizaciones")
      setQuotes([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchQuotes()
  }, [establishmentId, refreshKey])

  return { quotes, isLoading, error, refresh: fetchQuotes }
}

export const useQuote = (quoteId?: string) => {
  const [quote, setQuote] = useState<any | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchQuote = async () => {
    if (!quoteId) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await getQuoteById(quoteId)
      setQuote(response.data)
    } catch (err: any) {
      setError(err.message || "Error al cargar la cotización")
      setQuote(null)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchQuote()
  }, [quoteId])

  return { quote, isLoading, error, refresh: fetchQuote }
}
