import { getActiveTypeEvents, getTypeEvents } from "@/services/type-events/typeEventsService";
import { useState, useEffect } from "react";

export const useTypeEvent = (
  establishmentId?: string,
  refreshKey?: number 
) => {
  const [typeEvent, setTypeEvent] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!establishmentId) return;
    setIsLoading(true);
    getTypeEvents(establishmentId)
      .then((data) => setTypeEvent(data.data))
      .catch((err) => setError(err.message || "Error al cargar los tipos de eventos"))
      .finally(() => setIsLoading(false));
  }, [establishmentId, refreshKey]); 

  return { typeEvent, isLoading, error };
};


export const useActiveTypeEvent = (
    establishmentId?: string,
  refreshKey?: number 
) => {
  const [activeEvents, setActiveEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!establishmentId) return;
    setIsLoading(true);
    getActiveTypeEvents(establishmentId)
      .then((data) => setActiveEvents(data.data))
      .catch((err) => setError(err.message || "Error al cargar los tipos de eventos activos"))
      .finally(() => setIsLoading(false));
  }, [establishmentId, refreshKey]); 

  return { activeEvents, isLoading, error };
};