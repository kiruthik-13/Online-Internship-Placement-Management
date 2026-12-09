import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  Building2,
  Briefcase,
  DoorOpen,
  FileText,
  CheckCircle2,
} from "lucide-react";
import api from "../api/client";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [s, u, j] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/users"),
        api.get("/admin/jobs"),
      ]);
      setStats(s.data);
      setUsers(u.data.users || []);
      setJobs(j.data.jobs || []);
    } catch (e) { setErr(e.response?.data?.message || "Failed to load admin data"); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const toggleJob = async (id) => {
    try { await api.patch(`/admin/jobs/${id}/toggle-status`); load(); }
    catch (e) { alert(e.response?.data?.message || "Action failed"); }
  };

  const statCards = stats ? [
    { label: "Students", value: stats.stats.students, icon: Users },
    { label: "Recruiters", value: stats.stats.recruiters, icon: Building2 },
    { label: "Jobs", value: stats.stats.jobs, icon: Briefcase },
    { label: "Open jobs", value: stats.stats.openJobs, icon: DoorOpen },
    { label: "Applications", value: stats.stats.applications, icon: FileText },
    { label: "Selected", value: stats.stats.selected, icon: CheckCircle2 },
  ] : [];

  return (
    <div className="page">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to home</Link>

      <div className="page-header">
        <span className="eyebrow">Admin account</span>
        <h1>Admin dashboard</h1>
        <p className="muted">Manage users, job postings, and placement activity.</p>
      </div>

      {err && <div className="alert">{err}</div>}

      {loading && <p className="muted">Loading dashboard...</p>}

      {stats && (
        <div className="stats">
          {statCards.map(({ label, value, icon: Icon }) => (
            <div key={label} className="stat">
              <div className="stat-top">
                <span className="stat-value">{value}</span>
                <span className="stat-icon"><Icon size={18} /></span>
              </div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="stack">
        <div className="card">
          <div className="section-head">
            <div>
              <h2 className="h2" style={{ marginBottom: 2 }}>Users</h2>
              <p className="muted small" style={{ margin: 0 }}>{users.length} registered user{users.length === 1 ? "" : "s"}</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className="tag gray cap">{u.role}</span></td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="section-head">
            <div>
              <h2 className="h2" style={{ marginBottom: 2 }}>Job postings</h2>
              <p className="muted small" style={{ margin: 0 }}>{jobs.length} posting{jobs.length === 1 ? "" : "s"}</p>
            </div>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Title</th><th>Company</th><th>Recruiter</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j._id}>
                    <td>{j.title}</td>
                    <td>{j.companyName}</td>
                    <td>{j.recruiter?.name || "-"}</td>
                    <td><span className={j.status === "open" ? "tag green" : "tag red"}>{j.status}</span></td>
                    <td>
                      <button className="btn secondary sm" onClick={() => toggleJob(j._id)}>
                        {j.status === "open" ? "Close" : "Reopen"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {stats?.recentApplications?.length > 0 && (
          <div className="card">
            <div className="section-head">
              <div>
                <h2 className="h2" style={{ marginBottom: 2 }}>Recent applications</h2>
                <p className="muted small" style={{ margin: 0 }}>Latest activity across all roles.</p>
              </div>
            </div>
            <div className="list">
              {stats.recentApplications.map((a) => (
                <div key={a._id} className="list-item">
                  <div className="list-main">
                    <h3 className="item-title">{a.student?.name || "Student"} applied to {a.job?.title || "a role"}</h3>
                    <p className="muted small" style={{ margin: 0 }}>{a.job?.companyName || "Company"} · {new Date(a.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="list-side">
                    <span className="tag gray">{a.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
