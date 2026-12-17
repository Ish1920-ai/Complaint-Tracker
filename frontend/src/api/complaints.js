const API_URL = import.meta.env.VITE_API_URL;
function getToken() {
    return localStorage.getItem("token");
}
export async function apiGet(path) {
    const res = await fetch(`${API_URL}${path}`, {
        headers: {
            Authorization: `Bearer ${getToken()}`
        }
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
        throw new Error(body?.message || `Request failed (${res.status})`);
    }
    return body.data;
}   
export async function apiPost(path, payload) {
    const res = await fetch(`${API_URL}${path}`, {
        method : "POST",
        headers : {
            "Content-type" : "application/json",
            Authorization : `Bearer ${getToken()}`
        },
        body : JSON.stringify(payload)
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
        throw new Error(body?.message || `Request failed (${res.status})`);
    }
    return body.data;
} 