import { useState } from "react";
import { useNavigate } from "react-router";
import { apiPost } from "../api/complaints";
function NewComplaintPage() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [category, setCategory] = useState("Card");
    const [amount, setAmount] = useState("");
    const navigate = useNavigate();
    async function handleSubmit(e) {
        e.preventDefault();
        if (title.trim().length < 5) {
            setError ("Title must be at least 5 characters");
            return;
        }
        if (description.trim().length < 10) {
            setError ("Description must be at least 10 characters");
            return;
        }
        if (!(Number(amount) > 0)) {
            setError("Amount must be more than 0");
            return;
        }
        setError("");
        setLoading(true);
        try {
            const created = await apiPost("/complaints", {title, description, category, amount: Number(amount)});
            navigate(`/complaints/${created.id}`);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }
    return (
        <form onSubmit = {handleSubmit}>
            <h2>New complaint</h2>
            <input placeholder = "Title" value = {title} onChange = {e => setTitle(e.target.value)} />
            <textarea placeholder = "Description" value = {description} onChange = {e => setDescription(e.target.value)} />
            <select value = {category} onChange = {e => setCategory(e.target.value)}>
                <option>Card</option>
                <option>Payment</option>
                <option>Refund</option>
                <option>Billing</option>
            </select>
            <input type = "number" placeholder = "Amount" value = {amount} onChange = {e => setAmount(e.target.value)} />
            <button type = "submit" disabled = {loading}>{loading ? "Saving..." : "Create"}</button>
            {error && <p className = "error">{error}</p>}
        </form>
    );
}
export default NewComplaintPage;