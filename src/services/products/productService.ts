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


export const getProducts = async ( establishment_id?: string ) => {
    const endpoint = getEndpoint();
    const token = getToken();

    const url = new URL(`${endpoint}/products/${establishment_id}`);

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

export const getLinkedProductsByService = async (serviceId: string) => {
    const endpoint = getEndpoint();
    const token = getToken();

    const url = new URL(`${endpoint}/services/linked/${serviceId}`); 
    console.log(url)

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

export const deleteProductServiceLink = async (productId: string, serviceId: string) => {
    const endpoint = getEndpoint();
    const token = getToken();

    // Usamos un query string para enviar ambos IDs al backend para que elimine el vínculo
    const url = `${endpoint}/services/delete/unlink?productId=${productId}&serviceId=${serviceId}`; 

    const response = await fetchWithAuth(url, {
        method: "DELETE",
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Error ${response.status}: ${response.statusText} - ${errorText}`);
    }

    return true; 
}

export const createProductService = async (formData: FormData) => {
    const endpoint = getEndpoint();
    const token = getToken();
    const response = await fetch(`${endpoint}/products`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`
        },
        body: formData
    });
    if (!response.ok) throw new Error(await response.text());
    return await response.json();
}