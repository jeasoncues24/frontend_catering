import Cookies from "js-cookie";

export async function checkAndRefreshToken() {
    const token = Cookies.get('authtoken');
    const refreshToken = Cookies.get('refreshToken');
    const expiresAt = Cookies.get('authtoken_expires'); 

    if (!token || !refreshToken || !expiresAt) return redirectToLogin();

    // 5 MIN 
    const now = new Date();
    const exp = new Date(expiresAt || 0);
    const minutesLeft = (exp.getTime() - now.getTime()) / 60000;

    if (minutesLeft < 5) {
        const endpoint = process.env.NODE_ENV === 'production'
            ? process.env.NEXT_PUBLIC_ENDPOINT_API_PROD
            : process.env.NEXT_PUBLIC_ENDPOINT_API_DEV;

        const response = await fetch(`${endpoint}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
        });

        if (response.ok) {
            const data = await response.json();

            const newExp = new Date();
            newExp.setMinutes(newExp.getMinutes() + 120);

           
            Cookies.set('authtoken', data.accessToken, { expires: newExp });
            Cookies.set('authtoken_expires', newExp.toISOString(), { expires: newExp });
            return true;
        } else {
            return redirectToLogin();
        }
    }
    return true;
}

function redirectToLogin() {
    Cookies.remove('authtoken');
    Cookies.remove('refreshToken');
    Cookies.remove('user');
    window.location.replace('/auth/login');
    return false;
}