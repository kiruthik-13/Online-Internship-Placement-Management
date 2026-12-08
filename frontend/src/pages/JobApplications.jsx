import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/client";

const STATUSES = ["Applied","Under Review","Shortlisted","Interview Scheduled","Selected","Rejected"];

export default function JobApplications() {
  const { jobId } = useParams();
  const [data, setData] = useState({ applications: [], job: null });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get(`/applications/job/${jobId}`)
      .then((res) => setData({ applications: res.data.applications || [], job: res.data.job }))
      .catch((e) => setErr(e.response?.data?.message || "Failed to load applications"))
      .finally(() => setLoading(false));
  };
  useEffect(load, [jobId]);

  const update = async (id, status) => {
    try {
      await api.patch(`/applications/${id}/status`, { status });
      load();
    } catch (e) { alert(e.response?.data?.message || "Update failed"); }
  };

  return (
    <main className="page">
      <div className="card" style={{ maxWidth: 960 }}>
        <div className="topbar">
          <div>
            <h1>Applicants</h1>
            <p className="muted">{data.job ? `${data.job.title} · ${data.job.companyName}` : ""}</p>
          </div>
          <Link className="btn secondary" to="/recruiter/jobs">Back to Jobs</Link>
        </div>
        {err && <div className="alert">{err}</div>}
        {loading ? <p className="muted">Loading...</p> : data.applications.length === 0 ? (
          <p className="muted">No applications yet.</p>
        ) : (
          <div className="list">
            {data.applications.map((a) => (
              <div key={a._id} className="list-item">
                <div className="list-main">
                  <h3 className="item-title">{a.student?.name || "Student"}</h3>
                  <p className="muted small">{a.student?.email}</p>
                  <p className="muted small">Applied: {new Date(a.createdAt).toLocaleDateString()} · Status: <strong>{a.status}</strong></p>
                  {a.coverNote && <p className="small"><strong>Note:</strong> {a.coverNote}</p>}
                  {a.resumeUrl && <p><a href={a.resumeUrl} target="_blank" rel="noreferrer">View Resume</a></p>}
                </div>
                <div className="list-side" style={{ minWidth: 220 }}>
                  <select value={a.status} onChange={(e)=>update(a._id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
