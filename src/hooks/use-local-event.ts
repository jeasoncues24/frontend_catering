import { getLocales, getLocalesActives } from "@/services/locales/localService";
import { useState, useEffect } from "react";

export const useLocales = (
  establishmentId?: string,
  refreshKey?: number 
) => {
  const [local, setLocal] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!establishmentId) return;
    setIsLoading(true);
    getLocales(establishmentId)
      .then((data) => setLocal(data.data))
      .catch((err) => setError(err.message || "Error al cargar los locales"))
      .finally(() => setIsLoading(false));
  }, [establishmentId, refreshKey]); 

  return { local, isLoading, error };
};

export const useLocalesActives = (
  establishmentId?: string,
  refreshKey?: number 
) => {
  const [activesLocales, setActivesLocales] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!establishmentId) return;
    setIsLoading(true);
    getLocalesActives(establishmentId)
      .then((data) => setActivesLocales(data.data))
      .catch((err) => setError(err.message || "Error al cargar los locales activos"))
      .finally(() => setIsLoading(false));
  }, [establishmentId, refreshKey]); 

  return { activesLocales, isLoading, error };
};