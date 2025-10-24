import { getProducts } from "@/services/products/productService";
import { useState, useEffect } from "react";

export const useProducts = (
    companyId?: string,
    establishmentId?: string,
    refreshKey?: number
) => {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!companyId) return;
        setIsLoading(true);
        getProducts(establishmentId)
            .then(res => setProducts(res.data))
            .catch((err) => setError(err.message || "Error al cargar los productos"))
            .finally(() => setIsLoading(false));

    }, [companyId, establishmentId, refreshKey]);

    return { products, isLoading, error };
};
