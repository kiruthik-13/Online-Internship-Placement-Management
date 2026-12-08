import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
    <main className="page">
      <div className="card" style={{ maxWidth: 900 }}>
        <div className="topbar">
          <div>
            <h1>Jobs & Internships</h1>
            <p className="muted">Browse and filter open opportunities.</p>
          </div>
          <Link className="btn secondary" to="/student">Dashboard</Link>
        </div>

        <form onSubmit={onSearch} className="filters">
          <input placeholder="Search title, company, skill..." value={q} onChange={(e)=>setQ(e.target.value)} />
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
          <button className="btn" type="submit">Search</button>
        </form>

        {err && <div className="alert">{err}</div>}
        {loading ? <p className="muted">Loading...</p> : jobs.length === 0 ? (
          <p className="muted">No opportunities found.</p>
        ) : (
          <div className="list">
            {jobs.map((j) => (
              <div key={j._id} className="list-item">
                <div className="list-main">
                  <h3 className="item-title">{j.title}</h3>
                  <p className="muted small">{j.companyName} · {j.location || "Location N/A"} · {j.mode}</p>
                  <div className="tags">
                    <span className="tag">{j.type}</span>
                    {(j.skillsRequired || []).slice(0,4).map((s) => <span key={s} className="tag gray">{s}</span>)}
                  </div>
                </div>
                <div className="list-side">
                  <p className="muted small">Deadline: {new Date(j.deadline).toLocaleDateString()}</p>
                  <Link className="btn secondary" to={`/jobs/${j._id}`}>View</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
