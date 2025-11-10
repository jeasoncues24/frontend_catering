import { listElectronicVouchers } from "@/services/voucher-electronic/voucherElectronicService";
import { useState, useEffect } from "react";

export const useElectronicVoucher = (
    establishmentId?: string,
    refreshKey?: number
) => {
    const [electronicVoucher, setElectronicVoucher] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if ( !establishmentId ) return;
        setIsLoading(true);
        listElectronicVouchers(establishmentId)
            .then(res => setElectronicVoucher(res.data))
            .catch(( err ) => setError(err.message || "Error al cargar los comprobantes electronicos"))
            .finally(() => setIsLoading(false));

    }, [establishmentId, refreshKey]);

    return { electronicVoucher, isLoading, error };
};
