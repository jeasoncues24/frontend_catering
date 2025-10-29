import { getCustomers } from "@/services/customer/customerService";
import { useEffect, useState } from "react"


export const useCustomer = (establishmentId: string, refreshKey: number) => {
    const [customer, setCustomer] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const fetchCustomer = async () => {
    if (!establishmentId) {
        setIsLoading(false)
        return
    }

    setIsLoading(true)
    setError(null)

    try {
        const response = await getCustomers(establishmentId)
        setCustomer(response.data || [])
    } catch (err: any) {
        setError(err.message || "Error al cargar los clientes.")
        setCustomer([])
    } finally {
        setIsLoading(false)
    }
    }

    useEffect(() => {
        fetchCustomer()
    }, [establishmentId, refreshKey])

    return { customer, isLoading, error, refresh: fetchCustomer }
}