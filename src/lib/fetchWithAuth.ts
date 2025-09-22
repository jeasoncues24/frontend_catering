import Cookies from "js-cookie";
import { checkAndRefreshToken } from "./authUtils";

export async function fetchWithAuth(input: RequestInfo, init: RequestInit = {}) {
    const isValid = await checkAndRefreshToken();
    if (!isValid) {
        throw new Error("Token expirado o inválido");
    }

    const token = Cookies.get('authtoken');

    const headers = {
        ...init.headers,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
    };

    return fetch(input, {
        ...init,
        headers,
    });
}
