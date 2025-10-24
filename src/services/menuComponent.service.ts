import { fetchWithAuth } from "@/lib/fetchWithAuth";
import cookies from "js-cookie";

export interface BuildYourMenuDTO {
  type_component_menu_id: string;
  structureMenuId: string;
  product_id: string;
  establishmentId: string;
  status: number;
}

export interface BuildYourMenu extends BuildYourMenuDTO {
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


export const buildYourMenuService = {
    getByEstablishment: async (establishmentId: string): Promise<BuildYourMenu[]> => {
        const endpoint = getEndpoint();
        const token = getToken();
        const response = await fetchWithAuth(`${endpoint}/menu/build-your-menu/${establishmentId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });


    if (!response.ok) {
      throw new Error('Error al obtener los componentes  de menú');
    }

    
    const result: ApiResponse<BuildYourMenu[]> = await response.json();
    return result.data || [];

  },

  create: async (data: BuildYourMenuDTO): Promise<BuildYourMenu> => {
    const endpoint = getEndpoint();
    const token = getToken();
    const response = await fetchWithAuth(`${endpoint}/menu/build-your-menu`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Error al crear el componente de menú');
    }

    
    const result: ApiResponse<BuildYourMenu> = await response.json();
    return result.data;
  },

  update: async (id: string, data: Partial<BuildYourMenuDTO>): Promise<BuildYourMenu> => {
    const endpoint = getEndpoint();
    const token = getToken();
    const response = await fetchWithAuth(`${endpoint}/menu/build-your-menu/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Error al actualizar el componente de menú');
    }

    const result: ApiResponse<BuildYourMenu> = await response.json();
    return result.data;
  },

  delete: async (id: string): Promise<void> => {
    const endpoint = getEndpoint();
    const token = getToken();
    const response = await fetchWithAuth(`${endpoint}/menu/build-your-menu/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Error al eliminar el componente de menú');
    }
  },
};