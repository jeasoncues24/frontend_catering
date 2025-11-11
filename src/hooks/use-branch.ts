import { useState, useEffect } from "react";
import { getBranchDetails, getBranchForCompany } from "@/services/branches/branchService";
import { Branch } from "@/interfaces/branch.interface";

export const useBranches = (companyId: string, refreshKey?: number) => {
    const [branches, setBranches] = useState<Branch[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!companyId) return;
        setIsLoading(true);
        getBranchForCompany(companyId)
            .then((data) => {
                if (data && data.branchCompany && Array.isArray(data.branchCompany)) {
                    const mappedBranches = data.branchCompany.map((branch: Branch) => ({
                        id: branch.id,
                        name: branch.name,
                        // address: branch.ubication,
                        // phone: branch.phone || '',
                        // email: branch.email || '',
                        city: branch.city || 0,
                        province: branch.province || 0, 
                        district: branch.district || 0,
                        token: branch.token || '',
                        correlativo_factura: branch.correlativo_factura || 0,
                        correlativo_boleta: branch.correlativo_boleta || 0, 
                        serie_factura: branch.serie_factura || '', 
                        serie_boleta: branch.serie_boleta || '',
                        company_id: branch.company_id || '',
                        created_at: branch.created_at || '',
                        updated_at: branch.updated_at || '',
                    }));
                    setBranches(mappedBranches);
                    setError(null);
                } else {
                    console.log("No se encontraron sucursales en la respuesta");
                    setError("No se encontraron sucursales.");
                }
            })
            .catch((err) => {
                console.error("Error en fetchBranches:", err);
                setError(err.message || "Error al obtener las sucursales.");
            })
            .finally(() => setIsLoading(false));
    }, [companyId, refreshKey]);
    


    return { branches, isLoading, error };
};

export const useInformationBranchId = (branchId: string, refreshKey?: number) => {
    const [branches, setBranches] = useState<any>();
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!branchId) return;
        setIsLoading(true);
        getBranchDetails(branchId)
            .then((data) => {
                if (data) {
                    setBranches(data);
                    setError(null);
                } else {
                    setError("No se encontro la sucursal.");
                }
            })
            .catch((err) => {
                setError(err.message || "Error al obtener la informacion de la sucursal.");
            })
            .finally(() => setIsLoading(false));
    }, [branchId, refreshKey]);
    


    return { branches, isLoading, error };
};

