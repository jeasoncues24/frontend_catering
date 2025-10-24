import { getProviders, getProvidersActives } from "@/services/providers/providerService";
import { useState, useEffect } from "react";

export const useProviders = (
  establishmentId?: string,
  refreshKey?: number 
) => {
  const [providers, setProviders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!establishmentId) return;
    setIsLoading(true);
    getProviders(establishmentId)
      .then((data) => setProviders(data.data))
      .catch((err) => setError(err.message || "Error al cargar los proveedores"))
      .finally(() => setIsLoading(false));
  }, [establishmentId, refreshKey]); 

  return { providers, isLoading, error };
};


export const useProvidersActives = (
  establishmentId?: string
) => {
  const [providersActives, setProvidersActives] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!establishmentId) return;
    setIsLoading(true);
    getProvidersActives(establishmentId)
      .then((data) => setProvidersActives(data.data))
      .catch((err) => setError(err.message || "Error al cargar los proveedores activos"))
      .finally(() => setIsLoading(false));
  }, [establishmentId]); 

  return { providersActives, isLoading, error };
};