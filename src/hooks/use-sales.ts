import { getSales } from "@/services/sales/saleService";
import { useEffect, useState } from "react"


export const useSales = (establishmentId: string, refreshKey: number) => {
    const [sales, setSales] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchSales = async () => {
    if (!establishmentId) {
        setIsLoading(false)
        return
    }

    setIsLoading(true)
    setError(null)

    try {
        const response = await getSales(establishmentId)
        setSales(response.data || [])
    } catch (err: any) {
        setError(err.message || "Error al cargar las ventas")
        setSales([])
    } finally {
        setIsLoading(false)
    }
    }

    useEffect(() => {
        fetchSales()
    }, [establishmentId, refreshKey])

    return { sales, isLoading, error, refresh: fetchSales }
}