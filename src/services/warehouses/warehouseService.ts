import { Warehouse } from "@/interfaces/warehouse.interface";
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



export const getWarehousesByEstablishment = async (establishment_id?: string) => {
    const endpoint = getEndpoint();
    const token = getToken();

    const url = new URL(`${endpoint}/warehouse/${establishment_id}`);

    const response = await fetchWithAuth(url.toString(), {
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
}


export const createWarehouse = async (data: Warehouse, establishmentId: string) => {
    const endpoint = getEndpoint();
    const token = getToken();

    const url = `${endpoint}/warehouse`;

    const body = {
        establishmentId,
        name: data.name,
        ubication: data.ubication,
        status: data.status
    };

    const response = await fetchWithAuth(url, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
    }

    return await response.json();
};