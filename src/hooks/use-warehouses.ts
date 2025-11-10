import { getWarehousesByEstablishment } from "@/services/warehouses/warehouseService";
import { useState, useEffect } from "react";

interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number;
  used: number;
  products: number;
  status: number;
  createdAt: string;
  updatedAt: string;
}

export const useWarehouses = (establishmentId?: string, refreshKey?: number) => {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!establishmentId) return;

    const fetchWarehouses = async () => {
      setIsLoading(true);
      try {
        // TODO: Reemplazar con tu servicio real
        const res = await getWarehousesByEstablishment(establishmentId);
        
        setWarehouses(res.data);
        setError(null);
      } catch (err: any) {
        setError(err.message || "Error al cargar almacenes");
        setWarehouses([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWarehouses();
  }, [establishmentId, refreshKey]);

  return { warehouses, isLoading, error };
};