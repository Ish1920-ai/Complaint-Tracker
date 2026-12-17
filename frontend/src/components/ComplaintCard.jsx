import { Link } from "react-router";
function ComplaintCard ({id, title, status, description, createdAt, category, amount}) {
    return (
        <div className = "card">
            <h3><Link to={`/complaints/${id}`}>{title}</Link></h3>
            <span>{status}</span>
            <span> | {category}</span>
            <p>{description}</p>
            <p>Amount : {amount}</p>
            <small>Raised on : {new Date(createdAt).toLocaleDateString("en-IN")}</small>
        </div>
    );
}
export default ComplaintCard;