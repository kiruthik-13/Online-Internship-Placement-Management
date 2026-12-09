import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      nav(user.role === "admin" ? "/admin" : user.role === "recruiter" ? "/recruiter" : "/student");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please check your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page auth">
      <div className="card form-card">
        <div className="auth-header">
          <span className="eyebrow">Welcome back</span>
          <h1>Log in</h1>
          <p className="muted">Sign in to manage your internships and placements.</p>
        </div>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={onSubmit} className="form">
          <label>Email address
            <input type="email" required placeholder="you@example.com" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} />
          </label>
          <label>Password
            <input type="password" required placeholder="Enter your password" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} />
          </label>
          <button className="btn block" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        </form>
        <div className="auth-footer">
          Don&apos;t have an account? <Link to="/register">Create one</Link>
        </div>
      </div>
    </div>
  );
}
