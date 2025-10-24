import { fetchWithAuth } from "@/lib/fetchWithAuth";
import cookies from "js-cookie";

export interface MenuTypeDTO {
  name: string;
  price: number;
  establishmentId: string;
}

export interface MenuType extends MenuTypeDTO {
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


export const menuTypesService = {
    getByEstablishment: async (establishmentId: string): Promise<MenuType[]> => {
        const endpoint = getEndpoint();
        const token = getToken();
        const response = await fetchWithAuth(`${endpoint}/menu/type-menu/${establishmentId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });


    if (!response.ok) {
      throw new Error('Error al obtener los tipos de menú');
    }

    
    const result: ApiResponse<MenuType[]> = await response.json();
    return result.data || [];

  },

  // Crear un nuevo tipo de menú
  create: async (data: MenuTypeDTO): Promise<MenuType> => {
    const endpoint = getEndpoint();
    const token = getToken();
    const response = await fetchWithAuth(`${endpoint}/menu/type-menu`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Error al crear el tipo de menú');
    }

    
    const result: ApiResponse<MenuType> = await response.json();
    return result.data;
  },

  // Actualizar un tipo de menú
  update: async (id: string, data: Partial<MenuTypeDTO>): Promise<MenuType> => {
    const endpoint = getEndpoint();
    const token = getToken();
    const response = await fetchWithAuth(`${endpoint}/menu/type-menu/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Error al actualizar el tipo de menú');
    }

    const result: ApiResponse<MenuType> = await response.json();
    return result.data;
  },

  delete: async (id: string): Promise<void> => {
    const endpoint = getEndpoint();
    const token = getToken();
    const response = await fetchWithAuth(`${endpoint}/menu/type-menu/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Error al eliminar el tipo de menú');
    }
  },
};