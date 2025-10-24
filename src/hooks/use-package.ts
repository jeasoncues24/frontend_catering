import { getInformationPackage, getInformationProformaPackage, getPackages } from "@/services/packages/packageProvider"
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


export const useInformationPackage = ( 
    id: string,
    refreskKey: number
) => {
    const [informationPackage, setInformationPackage] = useState<any | null>(null)
    const [ loading, setLoading ] = useState(false)
    const [ error, setError ] = useState<string | null>(null)

    const fetchPackages = async () => {
        setLoading(true)
        setError(null)
        try {
            const data = await getInformationPackage(id)
            setInformationPackage(data.data || [])
        }
        catch (err: any) {
            setError(err.message)
            setInformationPackage([])
        }
        finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (!id) return;
        fetchPackages()
    }, [id])

    return { informationPackage, loading, error }
}


export const useProformaPackage = ( 
    id: string,
    refreskKey: number
) => {
    const [proformaPackage, setProformaPackage] = useState<any | null>(null)
    const [ loading, setLoading ] = useState(false)
    const [ error, setError ] = useState<string | null>(null)

    const fetchPackages = async () => {
        setLoading(true)
        setError(null)
        try {
            const data = await getInformationProformaPackage(id)
            setProformaPackage(data.data || [])
        }
        catch (err: any) {
            setError(err.message)
            setProformaPackage([])
        }
        finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (!id) return;
        fetchPackages()
    }, [id])

    return { proformaPackage, loading, error }
}
