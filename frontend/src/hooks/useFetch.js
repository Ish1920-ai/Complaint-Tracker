import { useState, useEffect } from "react";
import { apiGet } from "../api/complaints";
export function useFetch(url) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    useEffect(() => {
        let ignore = false;
        async function load() {
            setLoading(true);
            setError("");
            try {
                const result = await apiGet(url);
                if (!ignore) setData(result);
            } catch(err) {
                if (!ignore) setError(err.message);
            } finally {
                if (!ignore) setLoading(false);
            }
        }
        load();
        return () => { ignore = true; };
    }, [url]);
    return { data, loading, error };
} 