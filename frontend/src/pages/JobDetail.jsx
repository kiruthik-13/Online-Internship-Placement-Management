import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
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
    } catch (e) {
      setErr(e.response?.data?.message || "Failed to apply");
    } finally { setApplying(false); }
  };

  if (loading) return <main className="page"><p>Loading...</p></main>;
  if (!job) return <main className="page"><div className="card"><div className="alert">{err || "Job not found"}</div><Link to="/jobs">Back</Link></div></main>;

  return (
    <main className="page">
      <div className="card" style={{ maxWidth: 800 }}>
        <div className="topbar">
          <div>
            <p className="muted small">{job.companyName}</p>
            <h1>{job.title}</h1>
            <p className="muted">{job.location || "Location N/A"} · {job.mode} · {job.type}</p>
          </div>
          <Link className="btn secondary" to="/jobs">Back to Jobs</Link>
        </div>
        {err && <div className="alert">{err}</div>}
        {msg && <div className="notice">{msg}</div>}
        <div className="tags" style={{ marginBottom: 12 }}>
          {(job.skillsRequired || []).map((s) => <span key={s} className="tag gray">{s}</span>)}
        </div>
        <p><strong>Stipend/Salary:</strong> {job.salaryOrStipend || "Not specified"}</p>
        <p><strong>Deadline:</strong> {new Date(job.deadline).toLocaleDateString()}</p>
        <p><strong>Status:</strong> {job.status}</p>
        <h2 className="h2" style={{ marginTop: 16 }}>Description</h2>
        <p style={{ whiteSpace: "pre-wrap" }}>{job.description}</p>
        <h2 className="h2" style={{ marginTop: 16 }}>Eligibility</h2>
        <p className="muted">Min CGPA: {job.eligibility?.minCgpa || "Any"} · Dept: {(job.eligibility?.departments || []).join(", ") || "Any"} · Year: {job.eligibility?.graduationYear || "Any"}</p>

        {user?.role === "student" && job.status === "open" && (
          <div style={{ marginTop: 20 }}>
            <h2 className="h2">Apply</h2>
            <p className="muted small">Your saved resume (from profile) will be attached.</p>
            <label>Cover note (optional)
              <textarea value={coverNote} onChange={(e)=>setCoverNote(e.target.value)} rows={3} style={{ padding:10, border:"1px solid #d1d5db", borderRadius:8, font:"inherit", width:"100%" }} />
            </label>
            <div style={{ marginTop: 10 }}>
              <button className="btn" onClick={apply} disabled={applying}>{applying ? "Submitting..." : "Apply Now"}</button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
