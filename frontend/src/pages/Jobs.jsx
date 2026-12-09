import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, Clock } from "lucide-react";
import api from "../api/client";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [mode, setMode] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const load = async () => {
    setLoading(true); setErr("");
    try {
      const params = {};
      if (q) params.q = q;
      if (type) params.type = type;
      if (mode) params.mode = mode;
      const res = await api.get("/jobs", { params });
      setJobs(res.data.jobs || []);
    } catch (e) {
      setErr(e.response?.data?.message || "Failed to load jobs");
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []); // initial

  const onSearch = (e) => { e.preventDefault(); load(); };

  return (
    <div className="page">
      <div className="page-header">
        <span className="eyebrow">Opportunities</span>
        <h1>Jobs & Internships</h1>
        <p className="muted">Find roles that match your skills and interests.</p>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <form onSubmit={onSearch} className="filters" style={{ margin: 0 }}>
          <input placeholder="Search by title, company, or skill..." value={q} onChange={(e)=>setQ(e.target.value)} />
          <select value={type} onChange={(e)=>setType(e.target.value)}>
            <option value="">All types</option>
            <option value="internship">Internship</option>
            <option value="job">Job</option>
          </select>
          <select value={mode} onChange={(e)=>setMode(e.target.value)}>
            <option value="">All modes</option>
            <option value="onsite">Onsite</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
          </select>
          <button className="btn" type="submit"><Search size={16} /> Search</button>
        </form>
      </div>

      {err && <div className="alert">{err}</div>}
      {loading ? <p className="muted">Loading opportunities...</p> : jobs.length === 0 ? (
        <div className="empty-state">
          <h3 style={{ margin: "0 0 6px", color: "var(--text)" }}>No opportunities found</h3>
          <p style={{ margin: 0 }}>Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="list">
          {jobs.map((j) => (
            <div key={j._id} className="list-item">
              <div className="list-main">
                <h3 className="item-title">{j.title}</h3>
                <p className="muted small" style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 4 }}>
                  <span>{j.companyName}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><MapPin size={13} /> {j.location || "Location not specified"}</span>
                  <span style={{ textTransform: "capitalize" }}>{j.mode}</span>
                </p>
                <div className="tags">
                  <span className="tag">{j.type}</span>
                  {(j.skillsRequired || []).slice(0,4).map((s) => <span key={s} className="tag gray">{s}</span>)}
                </div>
              </div>
              <div className="list-side">
                <p className="muted small" style={{ display: "flex", alignItems: "center", gap: 4 }}><Clock size={13} /> Deadline {new Date(j.deadline).toLocaleDateString()}</p>
                <Link className="btn secondary sm" to={`/jobs/${j._id}`}>View details</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
