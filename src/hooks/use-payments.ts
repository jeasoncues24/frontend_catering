import { getPayments } from "@/services/payments/paymentService";
import { useEffect, useState } from "react"


export const usePayments = (establishmentId: string, refreshKey: number) => {
    const [payments, setPayments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchPayments = async () => {
    if (!establishmentId) {
        setIsLoading(false)
        return
    }

    setIsLoading(true)
    setError(null)

    try {
        const response = await getPayments(establishmentId)
        setPayments(response.data || [])
    } catch (err: any) {
        setError(err.message || "Error al cargar los medios de pago.")
        setPayments([])
    } finally {
        setIsLoading(false)
    }
    }

    useEffect(() => {
        fetchPayments()
    }, [establishmentId, refreshKey])

    return { payments, isLoading, error, refresh: fetchPayments }
}