import { fetchWithAuth } from "@/lib/fetchWithAuth";
import cookies from "js-cookie";

const getEndpoint = () =>
  process.env.NODE_ENV === "production"
    ? process.env.NEXT_PUBLIC_ENDPOINT_API_PROD
    : process.env.NEXT_PUBLIC_ENDPOINT_API_DEV;

const getToken = () => {
  const token = cookies.get("authtoken");
  if (!token) throw new Error("Token de autenticación no disponible.");
  return token;
};

export const getProviders = async (establishmentId?: string) => {
  const endpoint = getEndpoint();
  const token = getToken();

  const url = new URL(`${endpoint}/provider/${establishmentId}`);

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
};

export const getProvidersActives = async (establishmentId?: string) => {
  const endpoint = getEndpoint();
  const token = getToken();

  const url = new URL(`${endpoint}/provider/${establishmentId}/active`);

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
};


export const createProvider = async (data: any) => {
  const endpoint = getEndpoint();
  const token = getToken();
  const response = await fetchWithAuth(`${endpoint}/provider`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });
  if (!response.ok) throw new Error(await response.text());
  return await response.json();
};