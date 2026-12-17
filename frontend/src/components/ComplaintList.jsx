import ComplaintCard from "./ComplaintCard.jsx";
function ComplaintList({complaints}) {
    if (complaints.length === 0) {
        return <p>No complaints</p>
    }
    return (
        <div className = "complaint-list">
            {complaints.map (c => (
                <ComplaintCard 
                    key = {c.id}
                    title = {c.title}
                    status = {c.status}
                    description = {c.description}
                    createdAt = {c.created_at}
                    id = {c.id}
                    category = {c.category}
                    amount = {c.amount}
                />
            ))}
        </div>
    );
}
export default ComplaintList;