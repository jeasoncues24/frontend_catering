import { getPackages } from "@/services/packages/packageProvider"
import { useEffect, useState } from "react"

export const usePackage = ( 
    establishmentId: string,
    refreskKey: number
) => {
    const [ packages, setPackages ] = useState<any[]>([])
    const [ loading, setLoading ] = useState(false)
    const [ error, setError ] = useState<string | null>(null)

    const fetchPackages = async () => {
        setLoading(true)
        setError(null)
        try {
            const data = await getPackages(establishmentId)
            setPackages(data.data || [])
        }
        catch (err: any) {
            setError(err.message)
            setPackages([])
        }
        finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchPackages()
    }, [establishmentId, refreskKey])

    return { packages, loading, error, refresh: fetchPackages }
}