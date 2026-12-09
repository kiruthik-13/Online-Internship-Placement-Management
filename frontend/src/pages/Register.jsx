import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await register(form);
      nav(user.role === "recruiter" ? "/recruiter" : "/student");
    } catch (err) {
      const msg = err.response?.data?.message || "Registration failed. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page auth">
      <div className="card form-card">
        <div className="auth-header">
          <span className="eyebrow">Get started</span>
          <h1>Create your account</h1>
          <p className="muted">Join as a student or recruiter to get started.</p>
        </div>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={onSubmit} className="form">
          <label>Full name
            <input required placeholder="Your full name" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} />
          </label>
          <label>Email address
            <input type="email" required placeholder="you@example.com" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} />
          </label>
          <label>Password
            <input type="password" minLength={6} required placeholder="At least 6 characters" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} />
            <span className="field-hint">Use at least 6 characters.</span>
          </label>
          <label>I am a
            <select value={form.role} onChange={(e)=>setForm({...form,role:e.target.value})}>
              <option value="student">Student</option>
              <option value="recruiter">Recruiter / Company</option>
            </select>
          </label>
          <button className="btn block" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
        </form>
        <div className="auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </div>
        <div className="auth-note">By registering, you agree to use this portal for legitimate placement activities.</div>
      </div>
    </div>
  );
}
