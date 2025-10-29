import { historyPaymentSale } from "@/services/sales/saleService";
import { useEffect, useState } from "react"


export const useHistoryPayments = (saleId: string, refreshKey: number) => {
    const [historyPayments, setHistoryPayments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchHistoryPayments = async () => {
    if (!saleId) {
        setIsLoading(false)
        return
    }

    setIsLoading(true)
    setError(null)

    try {
        const response = await historyPaymentSale(saleId)
        setHistoryPayments(response.data || [])
    } catch (err: any) {
        setError(err.message || "Error al cargar las ventas")
        setHistoryPayments([])
    } finally {
        setIsLoading(false)
    }
    }

    useEffect(() => {
        fetchHistoryPayments()
    }, [saleId, refreshKey])

    return { historyPayments, isLoading, error, refresh: fetchHistoryPayments }
}