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
      const msg = err.response?.data?.message || "Registration failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <div className="card form-card">
        <h1>Create account</h1>
        <p className="muted">Register as a student or recruiter.</p>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={onSubmit} className="form">
          <label>Full name<input required value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})} /></label>
          <label>Email<input type="email" required value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} /></label>
          <label>Password<input type="password" minLength={6} required value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} /></label>
          <label>Role
            <select value={form.role} onChange={(e)=>setForm({...form,role:e.target.value})}>
              <option value="student">Student</option>
              <option value="recruiter">Recruiter</option>
            </select>
          </label>
          <button className="btn" disabled={loading}>{loading ? "Creating..." : "Register"}</button>
        </form>
        <p className="muted">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </main>
  );
}
