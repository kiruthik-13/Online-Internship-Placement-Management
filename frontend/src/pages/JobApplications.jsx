import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, FileText, Mail } from "lucide-react";
import api from "../api/client";

const STATUSES = ["Applied","Under Review","Shortlisted","Interview Scheduled","Selected","Rejected"];

const statusClass = (s) => {
  if (s === "Selected") return "tag green";
  if (s === "Rejected" || s === "Withdrawn") return "tag red";
  if (s === "Shortlisted" || s === "Interview Scheduled") return "tag";
  return "tag gray";
};

const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";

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
    <div className="page">
      <Link to="/recruiter/jobs" className="back-link"><ArrowLeft size={16} /> Back to my jobs</Link>

      <div className="page-header">
        <span className="eyebrow">Recruiter account</span>
        <h1>Applicants</h1>
        <p className="muted">
          {data.job ? `${data.job.title} · ${data.job.companyName}` : "Review and update candidate statuses."}
        </p>
      </div>

      {err && <div className="alert">{err}</div>}

      {loading ? (
        <p className="muted">Loading applicants...</p>
      ) : data.applications.length === 0 ? (
        <div className="empty-state">
          <h3>No applications yet</h3>
          <p>Students who apply to this role will appear here.</p>
        </div>
      ) : (
        <>
          <p className="muted small" style={{ marginBottom: 12 }}>
            {data.applications.length} applicant{data.applications.length === 1 ? "" : "s"}
          </p>
          <div className="list">
            {data.applications.map((a) => (
              <div key={a._id} className="list-item applicant-row">
                <div className="applicant-main">
                  <div className="avatar">{initials(a.student?.name)}</div>
                  <div className="list-main">
                    <div className="item-head">
                      <h3 className="item-title">{a.student?.name || "Student"}</h3>
                      <span className={statusClass(a.status)}>{a.status}</span>
                    </div>
                    <p className="muted small" style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                      <Mail size={13} /> {a.student?.email}
                    </p>
                    <p className="muted small" style={{ marginTop: 4 }}>
                      Applied on {new Date(a.createdAt).toLocaleDateString()}
                    </p>
                    {a.coverNote && (
                      <p className="small" style={{ marginTop: 8 }}>
                        <strong>Cover note:</strong> {a.coverNote}
                      </p>
                    )}
                    {a.resumeUrl && (
                      <a className="resume-link" href={a.resumeUrl} target="_blank" rel="noreferrer">
                        <FileText size={15} /> View resume
                      </a>
                    )}
                  </div>
                </div>
                <div className="list-side applicant-actions">
                  <label className="status-select">
                    Status
                    <select value={a.status} onChange={(e) => update(a._id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
