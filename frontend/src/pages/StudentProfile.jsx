import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, FileText, Upload, ExternalLink } from "lucide-react";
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

  if (loading) {
    return <div className="page"><p className="muted">Loading profile...</p></div>;
  }

  const skills = form.skills.split(",").map((s) => s.trim()).filter(Boolean);
  const certifications = form.certifications.split(",").map((s) => s.trim()).filter(Boolean);

  return (
    <div className="page">
      <Link to="/student" className="back-link"><ArrowLeft size={16} /> Back to dashboard</Link>

      <div className="page-header">
        <span className="eyebrow">Student account</span>
        <h1>My profile</h1>
        <p className="muted">{user?.name} · {user?.email}</p>
      </div>

      {err && <div className="alert">{err}</div>}
      {msg && <div className="notice">{msg}</div>}

      <div className="profile-layout">
        <div className="card">
          <h2 className="h2">Personal details</h2>
          <p className="muted small">Recruiters see this information when you apply.</p>
          <form onSubmit={save} className="form" style={{ marginTop: 16 }}>
            <div className="grid2">
              <label>Phone<input name="phone" value={form.phone} onChange={onChange} placeholder="Contact number" /></label>
              <label>Location<input name="location" value={form.location} onChange={onChange} placeholder="City" /></label>
              <label>Department<input name="department" value={form.department} onChange={onChange} placeholder="e.g. CSE" /></label>
              <label>CGPA<input name="cgpa" value={form.cgpa} onChange={onChange} placeholder="e.g. 8.5" /></label>
              <label>Graduation year<input name="graduationYear" value={form.graduationYear} onChange={onChange} placeholder="e.g. 2027" /></label>
              <label>LinkedIn URL<input name="linkedIn" value={form.linkedIn} onChange={onChange} placeholder="https://linkedin.com/in/..." /></label>
            </div>
            <label>GitHub URL<input name="github" value={form.github} onChange={onChange} placeholder="https://github.com/..." /></label>
            <label>Skills (comma separated)
              <input name="skills" value={form.skills} onChange={onChange} placeholder="React, Node.js, MongoDB" />
              <span className="field-hint">Separate each skill with a comma.</span>
            </label>
            {skills.length > 0 && (
              <div className="tags" style={{ marginTop: -6 }}>
                {skills.map((s) => <span key={s} className="tag">{s}</span>)}
              </div>
            )}
            <label>Certifications (comma separated)
              <input name="certifications" value={form.certifications} onChange={onChange} placeholder="AWS CCP, ..." />
            </label>
            {certifications.length > 0 && (
              <div className="tags" style={{ marginTop: -6 }}>
                {certifications.map((s) => <span key={s} className="tag gray">{s}</span>)}
              </div>
            )}
            <div>
              <button className="btn" disabled={saving}>{saving ? "Saving..." : "Save profile"}</button>
            </div>
          </form>
        </div>

        <aside className="stack">
          <div className="card">
            <div className="resume-head">
              <div className="action-icon"><FileText size={20} /></div>
              <div>
                <h2 className="h2" style={{ marginBottom: 2 }}>Resume</h2>
                <p className="muted small" style={{ margin: 0 }}>PDF, DOC or DOCX · max 2MB</p>
              </div>
            </div>
            {form.resumeUrl ? (
              <>
                <p className="notice" style={{ marginTop: 16 }}>Your resume is uploaded and will be attached to applications.</p>
                <div className="resume-actions">
                  <a className="btn secondary sm" href={form.resumeUrl} target="_blank" rel="noreferrer">
                    <ExternalLink size={15} /> View resume
                  </a>
                  <label className="btn sm upload-label">
                    <Upload size={15} /> {uploading ? "Uploading..." : "Replace"}
                    <input type="file" accept=".pdf,.doc,.docx" onChange={onResume} disabled={uploading} hidden />
                  </label>
                </div>
              </>
            ) : (
              <>
                <p className="muted small" style={{ marginTop: 16 }}>No resume uploaded yet. Add one so recruiters can review your profile.</p>
                <label className="btn secondary block upload-label">
                  <Upload size={16} /> {uploading ? "Uploading..." : "Upload resume"}
                  <input type="file" accept=".pdf,.doc,.docx" onChange={onResume} disabled={uploading} hidden />
                </label>
              </>
            )}
          </div>

          <div className="card soft">
            <h2 className="h2">Make your profile stand out</h2>
            <ul className="tip-list">
              <li>Keep your CGPA and graduation year up to date.</li>
              <li>List skills that match the roles you want.</li>
              <li>Link your LinkedIn and GitHub profiles.</li>
              <li>Upload an updated resume before applying.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
