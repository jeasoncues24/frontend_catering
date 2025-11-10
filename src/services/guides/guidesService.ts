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

interface CreateGuidePayload {
    establishmentId: string;
    userId: string;
    date_guide: string;
    type_guide: number;
    number_guide: string;
    provider_id: string;
}

export const getGuidesByEstablishment = async (establishmentId: string) => {
    const endpoint = getEndpoint();
    const token = getToken();

    const url = `${endpoint}/warehouse/guides/${establishmentId}`;

    const response = await fetchWithAuth(url, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
    }

    return await response.json();
};

export const createGuide = async (data: CreateGuidePayload) => {
    const endpoint = getEndpoint();
    const token = getToken();

    const url = `${endpoint}/warehouse/add-guides`;

    const response = await fetchWithAuth(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
    }

    return await response.json();
};


export const getGuideDetails = async ( guideId: string ) => {
    const endpoint = getEndpoint();
    const token = getToken();

    const url = `${endpoint}/warehouse/guide/${guideId}`;

    const response = await fetchWithAuth(url, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
    }

    return await response.json();
}

export const saveGuideDetails = async (guideId: string, details: any[]) => {
    const endpoint = getEndpoint();
    const token = getToken();

    const url = `${endpoint}/warehouse/add-detail/${guideId}`;

    const response = await fetchWithAuth(url, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(details)
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error al guardar los detalles');
    }
    
    return response.json();
}