import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [err, setErr] = useState("");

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
  };
  useEffect(() => { load(); }, []);

  const toggleJob = async (id) => {
    try { await api.patch(`/admin/jobs/${id}/toggle-status`); load(); }
    catch (e) { alert(e.response?.data?.message || "Action failed"); }
  };

  return (
    <main className="page">
      <div className="card" style={{ maxWidth: 1100 }}>
        <div className="topbar">
          <div>
            <h1>Admin Dashboard</h1>
            <p className="muted">Manage users, jobs, and placement stats.</p>
          </div>
          <Link className="btn secondary" to="/">Home</Link>
        </div>
        {err && <div className="alert">{err}</div>}

        {stats && (
          <div className="stats">
            {[
              ["Students", stats.stats.students],
              ["Recruiters", stats.stats.recruiters],
              ["Jobs", stats.stats.jobs],
              ["Open Jobs", stats.stats.openJobs],
              ["Applications", stats.stats.applications],
              ["Selected", stats.stats.selected],
            ].map(([label, value]) => (
              <div key={label} className="stat">
                <div className="stat-value">{value}</div>
                <div className="muted small">{label}</div>
              </div>
            ))}
          </div>
        )}

        <h2 className="h2" style={{ marginTop: 18 }}>Users</h2>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{new Date(u.createdAt).toLocaleDateString()}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="h2" style={{ marginTop: 18 }}>Job Postings</h2>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Title</th><th>Company</th><th>Recruiter</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {jobs.map((j) => (
                <tr key={j._id}>
                  <td>{j.title}</td><td>{j.companyName}</td><td>{j.recruiter?.name || "-"}</td><td>{j.status}</td>
                  <td><button className="btn secondary" onClick={() => toggleJob(j._id)}>{j.status === "open" ? "Close" : "Reopen"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {stats?.recentApplications?.length > 0 && (
          <>
            <h2 className="h2" style={{ marginTop: 18 }}>Recent Applications</h2>
            <ul className="muted">
              {stats.recentApplications.map((a) => (
                <li key={a._id}>{a.student?.name} applied to {a.job?.title} ({a.job?.companyName}) — <strong>{a.status}</strong></li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}
