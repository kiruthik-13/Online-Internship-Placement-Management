import { Link } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user, logout } = useAuth();
  return (
    <main className="page">
      <div className="card">
        <div className="brand"><Briefcase size={28} /><span>Internship & Placement Portal</span></div>
        <h1>Find internships. Hire talent.</h1>
        <p className="muted">A single platform for students, recruiters, and placement officers.</p>
        {!user ? (
          <div className="actions">
            <Link className="btn" to="/login">Login</Link>
            <Link className="btn secondary" to="/register">Register</Link>
          </div>
        ) : (
          <div className="actions">
            <Link className="btn" to={user.role === "admin" ? "/admin" : user.role === "recruiter" ? "/recruiter" : "/student"}>Go to dashboard</Link>
            <button className="btn secondary" onClick={logout}>Logout</button>
          </div>
        )}
      </div>
    </main>
  );
}
