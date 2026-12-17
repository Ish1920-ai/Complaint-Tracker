import { useParams, Link } from "react-router";
import { useFetch } from "../hooks/useFetch";
function ComplaintDetailPage() {
    const { id } = useParams();
    const { data, loading, error } = useFetch(`/complaints/${id}`);
    if (loading) return <p>Loading...</p>
    if (error) return <p className="error">{error}</p>
    return (
        <div className="card">
            <h2>{data.title}</h2>
            <span>{data.status}</span>
            <p>{data.description}</p>
            <p>{data.category}</p>
            <p>{data.amount}</p>
            {data.transactions?.length > 0 && (
                <>
                    <h3>Transactions</h3>
                    <ul>
                        {data.transactions.map(t => (
                            <li key={t.txn_id}>
                                {t.txn_id} | {t.amount} | {t.method} | {t.type} | {t.status}
                            </li>
                        ))}
                    </ul>
                </>
            )}
            <small>Raised on: {new Date(data.created_at).toLocaleDateString("en-IN")}</small>
            <p><Link to="/list">Back to List</Link></p>
        </div>
    )
}
export default ComplaintDetailPage;