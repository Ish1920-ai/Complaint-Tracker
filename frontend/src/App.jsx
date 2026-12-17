import { Routes, Route, Link, Navigate } from "react-router";
import ComplaintsPage from "./components/ComplaintsPage";
import ComplaintDetailPage from "./pages/ComplaintDetailPage";
import NewComplaintPage from "./pages/NewComplaintPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";
function App() {
  return (
    <div>
      <h1>Complaint Tracker</h1>
      <nav>
        <Link to="/list">List</Link> | <Link to="/new">New Complaint</Link> | <Link to="/login">Login</Link> | <Link to="/register">Register</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Navigate to="/list" replace />} />
        <Route path="/list" element={<ComplaintsPage />} />
        <Route path="/complaints/:id" element={<ComplaintDetailPage />} />
        <Route path="/new" element={<NewComplaintPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />}/>
        <Route path="/*" element={<NotFoundPage />} />
      </Routes>
      </div>
  );
}
export default App;