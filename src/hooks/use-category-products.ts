import { getCategoryProducts } from "@/services/category-products/categoryProducts";
import { useState, useEffect } from "react";

export const useCategoryProducts = (
    companyId: string,
    establishmentId?: string,
    refreshKey?: number
) => {
    const [categoryProducts, setCategoryProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if ( !companyId ) return;
        setIsLoading(true);
        getCategoryProducts(establishmentId)
            .then(res => setCategoryProducts(res.data))
            .catch(( err ) => setError(err.message || "Error al cargar las categorias de productos"))
            .finally(() => setIsLoading(false));

    }, [companyId, establishmentId, refreshKey]);

    return { categoryProducts, isLoading, error };
};
