import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, FileText, MapPin, CalendarDays } from "lucide-react";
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

  const activeCount = apps.filter((a) => !["Selected", "Rejected", "Withdrawn"].includes(a.status)).length;

  return (
    <div className="page">
      <Link to="/student" className="back-link"><ArrowLeft size={16} /> Back to dashboard</Link>

      <div className="page-header">
        <span className="eyebrow">Student account</span>
        <h1>My applications</h1>
        <p className="muted">
          {apps.length === 0
            ? "Track every role you apply for in one place."
            : `${apps.length} application${apps.length === 1 ? "" : "s"} · ${activeCount} in progress`}
        </p>
      </div>

      {err && <div className="alert">{err}</div>}

      {loading ? (
        <p className="muted">Loading applications...</p>
      ) : apps.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><FileText size={22} /></div>
          <h3>No applications yet</h3>
          <p>Browse open opportunities and apply to get started.</p>
          <Link className="btn" to="/jobs">Browse jobs</Link>
        </div>
      ) : (
        <div className="list">
          {apps.map((a) => (
            <div key={a._id} className="list-item">
              <div className="list-main">
                <div className="item-head">
                  <h3 className="item-title">{a.job?.title || "Job removed"}</h3>
                  <span className={statusColor(a.status)}>{a.status}</span>
                </div>
                <p className="muted small inline-meta" style={{ marginTop: 4 }}>
                  <span><MapPin size={13} /> {a.job?.companyName || "Company N/A"}</span>
                  <span className="cap">{a.job?.type || "-"}</span>
                  {a.job?.location && <span>{a.job.location}</span>}
                </p>
                <p className="muted small" style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
                  <CalendarDays size={13} /> Applied on {new Date(a.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="list-side">
                {a.job?._id && <Link className="btn secondary sm" to={`/jobs/${a.job._id}`}>View job</Link>}
                {!["Selected", "Rejected", "Withdrawn"].includes(a.status) && (
                  <button className="btn danger sm" onClick={() => withdraw(a._id)}>Withdraw</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
