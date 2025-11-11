import { fetchWithAuth } from "@/lib/fetchWithAuth";
import cookies from "js-cookie";

const getEndpoint = () =>
    process.env.NODE_ENV === 'production'
        ? process.env.NEXT_PUBLIC_ENDPOINT_API_PROD
        : process.env.NEXT_PUBLIC_ENDPOINT_API_DEV;

const getToken = () => {
    const token = cookies.get('authtoken');
    if (!token) throw new Error("Token de autenticación no disponible.");
    return token;
};

// ============ INTERFACES ============

interface SummaryParams {
    establishmentId: string;
    from?: string;
    to?: string;
    tz?: string;
}

interface KPI {
    label: string;
    value: string;
    change: string;
    icon: string;
    color: string;
}

interface PerformanceData {
    hour: string;
    ventas: number;
}

interface MonthlyData {
    month: string;
    eventos: number;
    ingresos: number;
}

interface StockData {
    name: string;
    value: number;
}

interface DashboardSummaryResponse {
    status: boolean;
    range: {
        from: string;
        to: string;
        prevFrom: string;
        prevTo: string;
        tz: string;
    };
    kpis: {
        totalVentas: {
            label: string;
            value: string;
            change: string;
        };
        allKpiData: KPI[];
    };
    charts: {
        performanceData: PerformanceData[];
        monthlyChartData: MonthlyData[];
        stockData: StockData[];
    };
}

interface KPIsResponse {
    status: boolean;
    kpis: {
        totalVentas: {
            label: string;
            value: string;
            change: string;
        };
        allKpiData: KPI[];
    };
}

interface ChartsResponse {
    status: boolean;
    charts: {
        performanceData: PerformanceData[];
        monthlyChartData: MonthlyData[];
        stockData: StockData[];
    };
}

// ============ SERVICE CLASS ============

class DashboardService {
    /**
     * Obtiene el resumen completo del dashboard
     * @param params - Parámetros de búsqueda
     * @returns Datos completos del dashboard
     */
    async getSummary(params: SummaryParams): Promise<DashboardSummaryResponse> {
        const endpoint = getEndpoint();
        const token = getToken();

        // Construir query params
        const queryParams = new URLSearchParams({
            establishmentId: params.establishmentId,
            ...(params.from && { from: params.from }),
            ...(params.to && { to: params.to }),
            tz: params.tz || 'America/Lima'
        });

        const url = `${endpoint}/dashboard/summary?${queryParams.toString()}`;

        try {
            const response = await fetchWithAuth(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
            }

            const data = await response.json();

            if (!data.status) {
                throw new Error(data.message || 'Error al obtener resumen del dashboard');
            }

            return data;
        } catch (error: any) {
            console.error('Error en getSummary:', error);
            throw new Error(
                error?.message || 
                'Error al cargar datos del dashboard'
            );
        }
    }

    /**
     * Obtiene solo los KPIs (más rápido)
     * @param params - Parámetros de búsqueda
     * @returns Solo KPIs
     */
    async getKPIs(params: SummaryParams): Promise<KPIsResponse> {
        const endpoint = getEndpoint();
        const token = getToken();

        const queryParams = new URLSearchParams({
            establishmentId: params.establishmentId,
            ...(params.from && { from: params.from }),
            ...(params.to && { to: params.to })
        });

        const url = `${endpoint}/dashboard/kpis?${queryParams.toString()}`;

        try {
            const response = await fetchWithAuth(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
            }

            const data = await response.json();

            if (!data.status) {
                throw new Error(data.message || 'Error al obtener KPIs');
            }

            return data;
        } catch (error: any) {
            console.error('Error en getKPIs:', error);
            throw new Error(
                error?.message || 
                'Error al cargar KPIs'
            );
        }
    }

    /**
     * Obtiene solo los gráficos (más rápido)
     * @param params - Parámetros de búsqueda
     * @returns Solo datos de gráficos
     */
    async getCharts(params: SummaryParams): Promise<ChartsResponse> {
        const endpoint = getEndpoint();
        const token = getToken();

        const queryParams = new URLSearchParams({
            establishmentId: params.establishmentId,
            ...(params.from && { from: params.from }),
            ...(params.to && { to: params.to })
        });

        const url = `${endpoint}/dashboard/charts?${queryParams.toString()}`;

        try {
            const response = await fetchWithAuth(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
            }

            const data = await response.json();

            if (!data.status) {
                throw new Error(data.message || 'Error al obtener gráficos');
            }

            return data;
        } catch (error: any) {
            console.error('Error en getCharts:', error);
            throw new Error(
                error?.message || 
                'Error al cargar gráficos'
            );
        }
    }
}

// Exportar instancia única
export const dashboardService = new DashboardService();

// Exportar también los tipos para uso en otros archivos
export type {
    SummaryParams,
    KPI,
    PerformanceData,
    MonthlyData,
    StockData,
    DashboardSummaryResponse,
    KPIsResponse,
    ChartsResponse
};