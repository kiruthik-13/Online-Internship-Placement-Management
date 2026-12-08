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
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <div className="card form-card">
        <h1>Login</h1>
        <p className="muted">Sign in to manage internships and placements.</p>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={onSubmit} className="form">
          <label>Email<input type="email" required value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} /></label>
          <label>Password<input type="password" required value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} /></label>
          <button className="btn" disabled={loading}>{loading ? "Signing in..." : "Login"}</button>
        </form>
        <p className="muted">No account? <Link to="/register">Register</Link></p>
      </div>
    </main>
  );
}
