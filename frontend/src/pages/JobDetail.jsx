import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Clock,
  BriefcaseBusiness,
  CalendarDays,
  IndianRupee,
  GraduationCap,
  CheckCircle2,
} from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [coverNote, setCoverNote] = useState("");

  useEffect(() => {
    api.get(`/jobs/${id}`)
      .then((res) => setJob(res.data.job))
      .catch((e) => setErr(e.response?.data?.message || "Failed to load job"))
      .finally(() => setLoading(false));
  }, [id]);

  const apply = async () => {
    setErr(""); setMsg(""); setApplying(true);
    try {
      await api.post("/applications", { jobId: id, coverNote });
      setMsg("Application submitted successfully.");
      setCoverNote("");
    } catch (e) {
      setErr(e.response?.data?.message || "Failed to apply");
    } finally { setApplying(false); }
  };

  if (loading) {
    return <div className="page"><p className="muted">Loading job...</p></div>;
  }

  if (!job) {
    return (
      <div className="page page-narrow">
        <div className="card">
          <div className="alert">{err || "Job not found"}</div>
          <Link className="btn secondary" to="/jobs"><ArrowLeft size={16} /> Back to jobs</Link>
        </div>
      </div>
    );
  }

  const statusClass = job.status === "open" ? "tag green" : "tag red";
  const isStudent = user?.role === "student";
  const canApply = isStudent && job.status === "open";

  return (
    <div className="page">
      <Link to="/jobs" className="back-link"><ArrowLeft size={16} /> Back to jobs</Link>

      <div className="page-header">
        <span className="eyebrow">{job.companyName}</span>
        <h1>{job.title}</h1>
        <div className="inline-meta">
          <span><MapPin size={15} /> {job.location || "Location not specified"}</span>
          <span><BriefcaseBusiness size={15} /> <span className="cap">{job.type}</span></span>
          <span><Clock size={15} /> <span className="cap">{job.mode}</span></span>
          <span className={statusClass}>{job.status}</span>
        </div>
      </div>

      {err && <div className="alert">{err}</div>}
      {msg && <div className="notice">{msg}</div>}

      <div className="detail-layout">
        <div className="stack">
          <div className="card">
            <h2 className="h2">About this role</h2>
            <p className="prewrap muted">{job.description}</p>
            {(job.skillsRequired || []).length > 0 && (
              <>
                <hr className="divider" />
                <h3 className="subhead">Skills required</h3>
                <div className="tags" style={{ marginTop: 0 }}>
                  {(job.skillsRequired || []).map((s) => <span key={s} className="tag gray">{s}</span>)}
                </div>
              </>
            )}
          </div>

          <div className="card">
            <h2 className="h2">Eligibility</h2>
            <div className="meta-grid">
              <div className="meta-item">
                <span className="meta-label"><GraduationCap size={15} /> Minimum CGPA</span>
                <span className="meta-value">{job.eligibility?.minCgpa || "Any"}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Departments</span>
                <span className="meta-value">{(job.eligibility?.departments || []).join(", ") || "Any"}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Graduation year</span>
                <span className="meta-value">{job.eligibility?.graduationYear || "Any"}</span>
              </div>
            </div>
          </div>

          {isStudent && (
            <div className="card">
              <h2 className="h2">Apply for this role</h2>
              {canApply ? (
                <>
                  <p className="muted small">Your saved resume (from your profile) will be attached.</p>
                  <label>Cover note (optional)
                    <textarea
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      rows={4}
                      placeholder="Tell the recruiter why you're a good fit..."
                    />
                  </label>
                  <div style={{ marginTop: 12 }}>
                    <button className="btn" onClick={apply} disabled={applying}>
                      {applying ? "Submitting..." : "Apply now"}
                    </button>
                  </div>
                </>
              ) : (
                <p className="muted" style={{ margin: 0 }}>
                  Applications are closed for this role.
                </p>
              )}
            </div>
          )}
        </div>

        <aside className="stack">
          <div className="card detail-side">
            <h2 className="h2">Summary</h2>
            <div className="meta-list">
              <div className="meta-row">
                <span><IndianRupee size={15} /> Stipend / Salary</span>
                <strong>{job.salaryOrStipend || "Not specified"}</strong>
              </div>
              <div className="meta-row">
                <span><CalendarDays size={15} /> Deadline</span>
                <strong>{new Date(job.deadline).toLocaleDateString()}</strong>
              </div>
              <div className="meta-row">
                <span><BriefcaseBusiness size={15} /> Type</span>
                <strong className="cap">{job.type}</strong>
              </div>
              <div className="meta-row">
                <span><Clock size={15} /> Mode</span>
                <strong className="cap">{job.mode}</strong>
              </div>
            </div>
            {isStudent && job.status === "open" && (
              <>
                <hr className="divider" />
                <p className="muted small" style={{ display: "flex", gap: 8, alignItems: "flex-start", margin: 0 }}>
                  <CheckCircle2 size={16} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                  A resume from your profile is attached automatically when you apply.
                </p>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
