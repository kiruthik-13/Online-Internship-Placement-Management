import { Link } from "react-router-dom";
import { Briefcase, FileText, UserCircle, Bell, LayoutDashboard } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Dashboard({ title }) {
  const { user } = useAuth();

  const actions = [
    { to: "/jobs", icon: Briefcase, label: "Browse jobs", desc: "Explore open internships and job opportunities.", show: true },
    { to: "/student/profile", icon: UserCircle, label: "My profile & resume", desc: "Keep your details and resume up to date.", show: user?.role === "student" },
    { to: "/student/applications", icon: FileText, label: "My applications", desc: "Track the status of roles you applied for.", show: user?.role === "student" },
    { to: "/recruiter/jobs", icon: LayoutDashboard, label: "Post & manage jobs", desc: "Create openings and review applicants.", show: user?.role === "recruiter" },
    { to: "/admin", icon: LayoutDashboard, label: "Admin panel", desc: "Manage users, jobs, and placement reports.", show: user?.role === "admin" },
    { to: "/notifications", icon: Bell, label: "Notifications", desc: "See updates about your applications and activity.", show: true },
  ].filter((a) => a.show);

  return (
    <div className="page">
      <div className="welcome-banner">
        <div>
          <p className="muted small" style={{ marginBottom: 6, textTransform: "capitalize" }}>{user?.role} account</p>
          <h1>Welcome back, {user?.name?.split(" ")[0] || "there"}.</h1>
          <p>Here&apos;s what you can do from your {title.toLowerCase()}.</p>
        </div>
        <Link to="/jobs" className="btn secondary">Browse jobs</Link>
      </div>

      <div className="action-grid">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <Link key={a.to} to={a.to} className="action-card">
              <div className="action-icon"><Icon size={20} /></div>
              <div>
                <h3>{a.label}</h3>
                <p>{a.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
