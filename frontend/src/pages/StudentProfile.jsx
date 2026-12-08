import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

const empty = { phone:"", location:"", department:"", cgpa:"", graduationYear:"", skills:"", certifications:"", linkedIn:"", github:"", resumeUrl:"" };

export default function StudentProfile() {
  const { user } = useAuth();
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.get("/students/profile").then((res) => {
      const p = res.data.profile || {};
      setForm({
        phone: p.phone || "", location: p.location || "", department: p.department || "",
        cgpa: p.cgpa || "", graduationYear: p.graduationYear || "",
        skills: (p.skills || []).join(", "), certifications: (p.certifications || []).join(", "),
        linkedIn: p.linkedIn || "", github: p.github || "", resumeUrl: p.resumeUrl || "",
      });
    }).catch((e) => setErr(e.response?.data?.message || "Failed to load profile"))
      .finally(() => setLoading(false));
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setErr(""); setMsg(""); setSaving(true);
    try {
      const payload = { ...form, skills: form.skills, certifications: form.certifications };
      const res = await api.put("/students/profile", payload);
      const p = res.data.profile;
      setForm((f) => ({ ...f, resumeUrl: p.resumeUrl || f.resumeUrl }));
      setMsg("Profile saved.");
    } catch (e2) {
      setErr(e2.response?.data?.message || "Save failed");
    } finally { setSaving(false); }
  };

  const onResume = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr(""); setMsg(""); setUploading(true);
    try {
      const fd = new FormData();
      fd.append("resume", file);
      const res = await api.post("/students/profile/resume", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setForm((f) => ({ ...f, resumeUrl: res.data.resumeUrl }));
      setMsg("Resume uploaded.");
    } catch (e2) {
      setErr(e2.response?.data?.message || "Upload failed");
    } finally { setUploading(false); e.target.value = ""; }
  };

  if (loading) return <main className="page"><p>Loading profile...</p></main>;

  return (
    <main className="page">
      <div className="card" style={{ maxWidth: 760 }}>
        <div className="topbar">
          <div>
            <p className="muted small">{user?.name} ({user?.email})</p>
            <h1>My Profile</h1>
          </div>
          <Link className="btn secondary" to="/student">Back to Dashboard</Link>
        </div>
        {err && <div className="alert">{err}</div>}
        {msg && <div className="notice">{msg}</div>}
        <form onSubmit={save} className="form">
          <div className="grid2">
            <label>Phone<input name="phone" value={form.phone} onChange={onChange} /></label>
            <label>Location<input name="location" value={form.location} onChange={onChange} /></label>
            <label>Department<input name="department" value={form.department} onChange={onChange} placeholder="e.g. CSE" /></label>
            <label>CGPA<input name="cgpa" value={form.cgpa} onChange={onChange} placeholder="e.g. 8.5" /></label>
            <label>Graduation Year<input name="graduationYear" value={form.graduationYear} onChange={onChange} placeholder="e.g. 2027" /></label>
            <label>LinkedIn URL<input name="linkedIn" value={form.linkedIn} onChange={onChange} /></label>
          </div>
          <label>GitHub URL<input name="github" value={form.github} onChange={onChange} /></label>
          <label>Skills (comma separated)<input name="skills" value={form.skills} onChange={onChange} placeholder="React, Node.js, MongoDB" /></label>
          <label>Certifications (comma separated)<input name="certifications" value={form.certifications} onChange={onChange} placeholder="AWS CCP, ..." /></label>
          <button className="btn" disabled={saving}>{saving ? "Saving..." : "Save Profile"}</button>
        </form>

        <hr className="divider" />
        <h2 className="h2">Resume</h2>
        <p className="muted">Upload PDF/DOC/DOCX (max 2MB). Stored in Cloudinary.</p>
        {form.resumeUrl ? (
          <p><a href={form.resumeUrl} target="_blank" rel="noreferrer">View current resume</a></p>
        ) : (
          <p className="muted">No resume uploaded yet.</p>
        )}
        <input type="file" accept=".pdf,.doc,.docx" onChange={onResume} disabled={uploading} />
        {uploading && <p className="muted">Uploading...</p>}
      </div>
    </main>
  );
}
