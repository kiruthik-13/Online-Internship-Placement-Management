import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
    <main className="page">
      <div className="card" style={{ maxWidth: 960 }}>
        <div className="topbar">
          <div><h1>My Job Postings</h1><p className="muted">Create and manage opportunities.</p></div>
          <Link className="btn secondary" to="/recruiter">Dashboard</Link>
        </div>
        {err && <div className="alert">{err}</div>}
        {msg && <div className="notice">{msg}</div>}

        <h2 className="h2">Post a new job/internship</h2>
        <form onSubmit={submit} className="form">
          <div className="grid2">
            <label>Company<input name="companyName" required value={form.companyName} onChange={onChange} /></label>
            <label>Title<input name="title" required value={form.title} onChange={onChange} /></label>
            <label>Type<select name="type" value={form.type} onChange={onChange}><option value="internship">Internship</option><option value="job">Job</option></select></label>
            <label>Mode<select name="mode" value={form.mode} onChange={onChange}><option value="onsite">Onsite</option><option value="remote">Remote</option><option value="hybrid">Hybrid</option></select></label>
            <label>Location<input name="location" value={form.location} onChange={onChange} /></label>
            <label>Stipend/Salary<input name="salaryOrStipend" value={form.salaryOrStipend} onChange={onChange} /></label>
            <label>Deadline<input type="date" name="deadline" required value={form.deadline} onChange={onChange} /></label>
            <label>Min CGPA<input name="minCgpa" value={form.minCgpa} onChange={onChange} /></label>
            <label>Eligible Departments (comma)<input name="departments" value={form.departments} onChange={onChange} placeholder="CSE,IT" /></label>
            <label>Graduation Year<input name="graduationYear" value={form.graduationYear} onChange={onChange} /></label>
          </div>
          <label>Skills Required (comma separated)<input name="skillsRequired" value={form.skillsRequired} onChange={onChange} placeholder="React, Node.js" /></label>
          <label>Description<textarea name="description" required rows={4} value={form.description} onChange={onChange} style={{padding:10,border:"1px solid #d1d5db",borderRadius:8,font:"inherit",width:"100%"}} /></label>
          <button className="btn" disabled={saving}>{saving ? "Posting..." : "Post Opportunity"}</button>
        </form>

        <hr className="divider" />
        <h2 className="h2">Posted by you</h2>
        {loading ? <p className="muted">Loading...</p> : jobs.length === 0 ? <p className="muted">No postings yet.</p> : (
          <div className="list">
            {jobs.map((j) => (
              <div key={j._id} className="list-item">
                <div className="list-main">
                  <h3 className="item-title">{j.title}</h3>
                  <p className="muted small">{j.companyName} · {j.type} · {j.status} · Deadline {new Date(j.deadline).toLocaleDateString()}</p>
                </div>
                <div className="list-side">
                  <Link className="btn secondary" to={`/recruiter/jobs/${j._id}/applications`}>View Applicants</Link>
                  <button className="btn danger" onClick={() => remove(j._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
