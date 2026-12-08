import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Dashboard({ title }) {
  const { user, logout } = useAuth();
  return (
    <main className="page">
      <div className="card">
        <div className="topbar">
          <div>
            <p className="muted small">Signed in as {user?.name} ({user?.role})</p>
            <h1>{title}</h1>
          </div>
          <button className="btn secondary" onClick={logout}>Logout</button>
        </div>
        <p>Welcome to the {title.toLowerCase()}.</p>
        <div className="links">
          <Link to="/">Home</Link>
          <Link to="/notifications">Notifications</Link>
          <Link to="/jobs">Browse Jobs</Link>
          {user?.role === "student" && <Link to="/student/profile">My Profile & Resume</Link>}
          {user?.role === "student" && <Link to="/student/applications">My Applications</Link>}
          {user?.role === "recruiter" && <Link to="/recruiter/jobs">Post & Manage Jobs</Link>}
          {user?.role === "admin" && <Link to="/admin">Admin Panel</Link>}
        </div>
      </div>
    </main>
  );
}
