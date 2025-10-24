import { fetchWithAuth } from "@/lib/fetchWithAuth";
import cookies from "js-cookie";

export interface StructureMenuDTO {
  name: string;
  order: number;
  status: number;
  establishmentId: string;
}

export interface StructureMenu extends StructureMenuDTO {
  id: string;
}

interface ApiResponse<T> {
  status: boolean;
  data: T;
}


const getEndpoint = () =>
  process.env.NODE_ENV === "production"
    ? process.env.NEXT_PUBLIC_ENDPOINT_API_PROD
    : process.env.NEXT_PUBLIC_ENDPOINT_API_DEV;

const getToken = () => {
  const token = cookies.get("authtoken");
  if (!token) throw new Error("Token de autenticación no disponible.");
  return token;
};


export const structureMenuService = {
    getByEstablishment: async (establishmentId: string): Promise<StructureMenu[]> => {
        const endpoint = getEndpoint();
        const token = getToken();
        const response = await fetchWithAuth(`${endpoint}/menu/structure-menu/${establishmentId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });


    if (!response.ok) {
      throw new Error('Error al obtener las estructuras  de menú');
    }

    
    const result: ApiResponse<StructureMenu[]> = await response.json();
    return result.data || [];

  },

  create: async (data: StructureMenuDTO): Promise<StructureMenu> => {
    const endpoint = getEndpoint();
    const token = getToken();
    const response = await fetchWithAuth(`${endpoint}/menu/structure-menu`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Error al crear la estructura de menú');
    }

    
    const result: ApiResponse<StructureMenu> = await response.json();
    return result.data;
  },

  update: async (id: string, data: Partial<StructureMenuDTO>): Promise<StructureMenu> => {
    const endpoint = getEndpoint();
    const token = getToken();
    const response = await fetchWithAuth(`${endpoint}/menu/structure-menu/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Error al actualizar la estructura de menú');
    }

    const result: ApiResponse<StructureMenu> = await response.json();
    return result.data;
  },

  delete: async (id: string): Promise<void> => {
    const endpoint = getEndpoint();
    const token = getToken();
    const response = await fetchWithAuth(`${endpoint}/menu/structure-menu/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Error al eliminar la estructura de menú');
    }
  },
};