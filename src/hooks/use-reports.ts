// hooks/use-reports.ts
import { useState, useEffect } from 'react';

const API_BASE_URL = process.env.NEXT_PUBLIC_ENDPOINT_API_DEV || 'http://localhost:4000/api';

/**
 * Hook para reporte de stock
 */
export const useStockReport = (establishmentId: string | undefined) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!establishmentId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/reports/stock/${establishmentId}`);
      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.message || 'Error al cargar reporte');
      }

      setData(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (establishmentId) {
      fetchData();
    }
  }, [establishmentId]);

  return { data, loading, error, refetch: fetchData };
};

/**
 * Hook para reporte de eventos
 */
export const useEventsReport = (
  establishmentId: string | undefined,
  startDate?: string,
  endDate?: string
) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!establishmentId) return;

    setLoading(true);
    setError(null);

    try {
      let url = `${API_BASE_URL}/reports/events/${establishmentId}`;
      
      if (startDate && endDate) {
        url += `?startDate=${startDate}&endDate=${endDate}`;
      }

      const response = await fetch(url);
      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.message || 'Error al cargar reporte');
      }

      setData(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (establishmentId) {
      fetchData();
    }
  }, [establishmentId, startDate, endDate]);

  return { data, loading, error, refetch: fetchData };
};

/**
 * Hook para top eventos
 */
export const useTopEvents = (establishmentId: string | undefined) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!establishmentId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/reports/top-events/${establishmentId}`);
      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.message || 'Error al cargar reporte');
      }

      setData(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (establishmentId) {
      fetchData();
    }
  }, [establishmentId]);

  return { data, loading, error, refetch: fetchData };
};

/**
 * Hook para top servicios
 */
export const useTopServices = (establishmentId: string | undefined) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!establishmentId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/reports/top-services/${establishmentId}`);
      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.message || 'Error al cargar reporte');
      }

      setData(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (establishmentId) {
      fetchData();
    }
  }, [establishmentId]);

  return { data, loading, error, refetch: fetchData };
};

/**
 * Hook para top clientes
 */
export const useTopClients = (establishmentId: string | undefined) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!establishmentId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/reports/top-clients/${establishmentId}`);
      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.message || 'Error al cargar reporte');
      }

      setData(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (establishmentId) {
      fetchData();
    }
  }, [establishmentId]);

  return { data, loading, error, refetch: fetchData };
};

/**
 * Hook para resumen general
 */
export const useReportsSummary = (establishmentId: string | undefined) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!establishmentId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/reports/summary/${establishmentId}`);
      const result = await response.json();

      if (!response.ok || !result.status) {
        throw new Error(result.message || 'Error al cargar resumen');
      }

      setData(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (establishmentId) {
      fetchData();
    }
  }, [establishmentId]);

  return { data, loading, error, refetch: fetchData };
};