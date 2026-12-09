import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, PlusCircle, CalendarDays, Users, Trash2 } from "lucide-react";
import api from "../api/client";

const empty = { companyName:"", title:"", description:"", type:"internship", location:"", mode:"onsite", salaryOrStipend:"", skillsRequired:"", minCgpa:"", departments:"", graduationYear:"", deadline:"" };

export default function RecruiterJobs() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(empty);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api.get("/jobs/mine").then((res) => setJobs(res.data.jobs || [])).catch((e)=>setErr(e.response?.data?.message||"Failed to load jobs")).finally(()=>setLoading(false));
  };
  useEffect(load, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr(""); setMsg(""); setSaving(true);
    try {
      const payload = { ...form, eligibility: { minCgpa: form.minCgpa, departments: form.departments, graduationYear: form.graduationYear } };
      await api.post("/jobs", payload);
      setMsg("Job posted.");
      setForm(empty);
      load();
    } catch (e2) { setErr(e2.response?.data?.message || "Failed to post job"); }
    finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!confirm("Delete this job?")) return;
    try { await api.delete(`/jobs/${id}`); load(); } catch (e) { alert(e.response?.data?.message || "Delete failed"); }
  };

  return (
    <div className="page">
      <Link to="/recruiter" className="back-link"><ArrowLeft size={16} /> Back to dashboard</Link>

      <div className="page-header">
        <span className="eyebrow">Recruiter account</span>
        <h1>My job postings</h1>
        <p className="muted">Create openings and manage the roles you&apos;ve posted.</p>
      </div>

      {err && <div className="alert">{err}</div>}
      {msg && <div className="notice">{msg}</div>}

      <div className="card" style={{ marginBottom: 24 }}>
        <div className="section-head">
          <div className="section-head-icon"><PlusCircle size={20} /></div>
          <div>
            <h2 className="h2" style={{ marginBottom: 2 }}>Post a new opportunity</h2>
            <p className="muted small" style={{ margin: 0 }}>Share the role details students need to apply.</p>
          </div>
        </div>

        <form onSubmit={submit} className="form" style={{ marginTop: 16 }}>
          <div className="grid2">
            <label>Company<input name="companyName" required value={form.companyName} onChange={onChange} placeholder="Company name" /></label>
            <label>Title<input name="title" required value={form.title} onChange={onChange} placeholder="e.g. Frontend Intern" /></label>
            <label>Type
              <select name="type" value={form.type} onChange={onChange}>
                <option value="internship">Internship</option>
                <option value="job">Job</option>
              </select>
            </label>
            <label>Mode
              <select name="mode" value={form.mode} onChange={onChange}>
                <option value="onsite">Onsite</option>
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </label>
            <label>Location<input name="location" value={form.location} onChange={onChange} placeholder="City or Remote" /></label>
            <label>Stipend / Salary<input name="salaryOrStipend" value={form.salaryOrStipend} onChange={onChange} placeholder="e.g. ₹25,000 / month" /></label>
            <label>Deadline<input type="date" name="deadline" required value={form.deadline} onChange={onChange} /></label>
            <label>Minimum CGPA<input name="minCgpa" value={form.minCgpa} onChange={onChange} placeholder="e.g. 7.0" /></label>
            <label>Eligible departments<input name="departments" value={form.departments} onChange={onChange} placeholder="CSE, IT" /></label>
            <label>Graduation year<input name="graduationYear" value={form.graduationYear} onChange={onChange} placeholder="e.g. 2027" /></label>
          </div>
          <label>Skills required (comma separated)
            <input name="skillsRequired" value={form.skillsRequired} onChange={onChange} placeholder="React, Node.js" />
          </label>
          <label>Description
            <textarea name="description" required rows={5} value={form.description} onChange={onChange} placeholder="Describe the role, responsibilities, and what you're looking for..." />
          </label>
          <div>
            <button className="btn" disabled={saving}>{saving ? "Posting..." : "Post opportunity"}</button>
          </div>
        </form>
      </div>

      <div className="card">
        <div className="section-head">
          <div>
            <h2 className="h2" style={{ marginBottom: 2 }}>Posted by you</h2>
            <p className="muted small" style={{ margin: 0 }}>
              {loading ? "Loading..." : `${jobs.length} posting${jobs.length === 1 ? "" : "s"}`}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="muted">Loading postings...</p>
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <h3>No postings yet</h3>
            <p>Use the form above to post your first opportunity.</p>
          </div>
        ) : (
          <div className="list">
            {jobs.map((j) => (
              <div key={j._id} className="list-item">
                <div className="list-main">
                  <div className="item-head">
                    <h3 className="item-title">{j.title}</h3>
                    <span className={j.status === "open" ? "tag green" : "tag red"}>{j.status}</span>
                  </div>
                  <p className="muted small inline-meta" style={{ marginTop: 4 }}>
                    <span>{j.companyName}</span>
                    <span className="cap">{j.type}</span>
                    <span><CalendarDays size={13} /> Deadline {new Date(j.deadline).toLocaleDateString()}</span>
                  </p>
                </div>
                <div className="list-side">
                  <Link className="btn secondary sm" to={`/recruiter/jobs/${j._id}/applications`}>
                    <Users size={15} /> View applicants
                  </Link>
                  <button className="btn danger sm" onClick={() => remove(j._id)}>
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
