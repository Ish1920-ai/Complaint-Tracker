import {useState} from "react";
import {useNavigate, Link} from "react-router";
import {apiPost} from "../api/complaints";
function RegisterPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    async function handleSubmit(e) {
        e.preventDefault();
        if (name.trim().length < 2) {
            setError("Name must be at least 2 characters");
            return;
        }
        if (password.length < 8) {
            setError("Password must be at least 8 characters long");
            return;
        }
        setError("");
        setLoading(true);
        try {
            await apiPost("/auth/register", {name, email, password});
            navigate("/login", {replace : true});
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }
    return (
        <form onSubmit={handleSubmit}>
            <h2>Register</h2>
            <input placeholder = "Your Name" value = {name} onChange = {e => setName(e.target.value)}/>
            <input type = "email" placeholder = "Your Email" value = {email} onChange = {e => setEmail(e.target.value)}/>
            <input type = "password" placeholder = "Password (minimum 8 characters)" value = {password} onChange = {e => setPassword(e.target.value)}/>
            <button type = "sumbit" disabled = {loading}>{loading ? "Registering..." : "Register"}</button>
            {error && <p className = "error">{error}</p>}
            <p>Already have an account?<Link to = "/login">Login</Link></p>
        </form>
    );
}
export default RegisterPage;