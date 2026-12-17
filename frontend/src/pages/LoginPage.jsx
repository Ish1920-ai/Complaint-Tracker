import { useState } from "react";
import { useNavigate } from "react-router";
import { apiPost } from "../api/complaints";
function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const data = await apiPost("/auth/login", { email, password });
            localStorage.setItem("token", data.token);
            navigate("/list", { replace : true });
        } catch(err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }
    return (
        <form onSubmit={handleSubmit}>
            <h2>Login</h2>
            <input type = "email" placeholder = "Email" value = {email} onChange = {e => setEmail(e.target.value)} />
            <input type = "password" placeholder = "Password" value = {password} onChange = {e => setPassword(e.target.value)} />
            < button type = "submit" disabled = {loading}>{loading ? "Logging in..." : "Login"}</button>
            {error && <p className = "error">{error}</p>}
        </form>
    );
}
export default LoginPage;