import { Link } from "react-router";
function NotFoundPage() {
    return (
        <div>
            <h2>404: Page not found</h2>
            <p>The page you're looking for doesn't exist</p>
            <Link to = "/list">Go to the complaint list</Link>
        </div>
    )
}
export default NotFoundPage;