// hooks/use-logistics.ts
import { useState, useEffect } from 'react';

const API_BASE_URL = process.env.NEXT_PUBLIC_ENDPOINT_API_DEV || 'http://localhost:4000/api';

interface LogisticEvent {
  id: string;
  name: string;
  client: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  pax: number;
  status: number;
  operation_status: string;
  total: number;
  paid: number;
  pending: number;
  location: string;
  event_type: string;
  manager: string;
  managerEmail: string;
}

/**
 * Hook para obtener todos los eventos de logística
 */
export const useLogisticEvents = (establishmentId: string | undefined) => {
  const [events, setEvents] = useState<LogisticEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = async () => {
    if (!establishmentId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/logistics/events/${establishmentId}`, {
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.message || 'Error al obtener eventos');
      }

      setEvents(result.data);
    } catch (err: any) {
      setError(err.message);
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (establishmentId) {
      fetchEvents();
    }
  }, [establishmentId]);

  return { events, loading, error, refetch: fetchEvents };
};

/**
 * Hook para obtener detalles de un evento específico
 */
export const useEventDetails = (agendaId: string | undefined) => {
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEvent = async () => {
    if (!agendaId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/logistics/${agendaId}`);
      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.message || 'Error al obtener evento');
      }

      setEvent(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (agendaId) {
      fetchEvent();
    }
  }, [agendaId]);

  return { event, loading, error, refetch: fetchEvent };
};

/**
 * Hook para gestionar el estado de operación
 */
export const useOperationStatus = (agendaId: string | undefined) => {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async () => {
    if (!agendaId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/logistics/operation/${agendaId}/status`);
      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.message || 'Error al obtener estado');
      }

      setStatus(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startOperation = async () => {
    if (!agendaId) return;

    try {
      const response = await fetch(`${API_BASE_URL}/logistics/operation/${agendaId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.message);
      }

      await fetchStatus();
      return result.data;
    } catch (err: any) {
      throw err;
    }
  };

  useEffect(() => {
    if (agendaId) {
      fetchStatus();
    }
  }, [agendaId]);

  return { status, loading, error, refetch: fetchStatus, startOperation };
};