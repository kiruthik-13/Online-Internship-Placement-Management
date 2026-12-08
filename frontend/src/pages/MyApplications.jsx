import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";

const statusColor = (s) => {
  if (s === "Selected") return "tag green";
  if (s === "Rejected" || s === "Withdrawn") return "tag red";
  if (s === "Shortlisted" || s === "Interview Scheduled") return "tag";
  return "tag gray";
};

export default function MyApplications() {
  const [apps, setApps] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get("/applications/my")
      .then((res) => setApps(res.data.applications || []))
      .catch((e) => setErr(e.response?.data?.message || "Failed to load applications"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const withdraw = async (id) => {
    if (!confirm("Withdraw this application?")) return;
    try {
      await api.patch(`/applications/${id}/withdraw`);
      load();
    } catch (e) { alert(e.response?.data?.message || "Withdraw failed"); }
  };

  return (
    <main className="page">
      <div className="card" style={{ maxWidth: 900 }}>
        <div className="topbar">
          <div>
            <h1>My Applications</h1>
            <p className="muted">Track your application status.</p>
          </div>
          <Link className="btn secondary" to="/student">Dashboard</Link>
        </div>
        {err && <div className="alert">{err}</div>}
        {loading ? <p className="muted">Loading...</p> : apps.length === 0 ? (
          <p className="muted">No applications yet. <Link to="/jobs">Browse jobs</Link></p>
        ) : (
          <div className="list">
            {apps.map((a) => (
              <div key={a._id} className="list-item">
                <div className="list-main">
                  <h3 className="item-title">{a.job?.title || "Job removed"}</h3>
                  <p className="muted small">{a.job?.companyName} · {a.job?.type} · {a.job?.location || "N/A"}</p>
                  <div className="tags"><span className={statusColor(a.status)}>{a.status}</span></div>
                  <p className="muted small">Applied: {new Date(a.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="list-side">
                  {a.job?._id && <Link className="btn secondary" to={`/jobs/${a.job._id}`}>View Job</Link>}
                  {!["Selected","Rejected","Withdrawn"].includes(a.status) && (
                    <button className="btn danger" onClick={() => withdraw(a._id)}>Withdraw</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
