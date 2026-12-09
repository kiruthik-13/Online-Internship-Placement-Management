import { NavLink, Link, Outlet, useNavigate } from "react-router-dom";
import { Briefcase, Menu, X } from "lucide-react";
import { Suspense, useState } from "react";
import { useAuth } from "../context/AuthContext";

function PageFallback() {
  return (
    <div className="page page-loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span className="muted">Loading...</span>
    </div>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  const onLogout = () => {
    logout();
    setOpen(false);
    nav("/");
  };

  const close = () => setOpen(false);
  const dashPath = user?.role === "admin" ? "/admin" : user?.role === "recruiter" ? "/recruiter" : "/student";

  return (
    <div className="app-shell">
      <header className="nav">
        <div className="nav-inner">
          <Link to="/" className="brand" onClick={close}>
            <span className="brand-mark"><Briefcase size={18} /></span>
            <span className="brand-name">Place<span>Hub</span></span>
          </Link>

          <button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>

          <nav className={`nav-links ${open ? "open" : ""}`}>
            <NavLink to="/" end className={({isActive}) => "nav-link" + (isActive ? " active" : "")} onClick={close}>Home</NavLink>
            {user && <NavLink to="/jobs" className={({isActive}) => "nav-link" + (isActive ? " active" : "")} onClick={close}>Jobs</NavLink>}
            {user && <NavLink to={dashPath} className={({isActive}) => "nav-link" + (isActive ? " active" : "")} onClick={close}>Dashboard</NavLink>}
            {user && <NavLink to="/notifications" className={({isActive}) => "nav-link" + (isActive ? " active" : "")} onClick={close}>Notifications</NavLink>}

            <div className="nav-right">
              {!user ? (
                <>
                  <Link to="/login" className="nav-link" onClick={close}>Log in</Link>
                  <Link to="/register" className="btn sm" onClick={close}>Get started</Link>
                </>
              ) : (
                <>
                  <span className="nav-user">{user.name}</span>
                  <button className="btn secondary sm" onClick={onLogout}>Log out</button>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>

      <div className="app-main">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </div>

      <footer className="footer">
        <div className="footer-inner">
          <div>
            <div className="footer-brand">PlaceHub</div>
            <p>Internship & Placement Management Portal</p>
          </div>
          <div className="footer-links">
            <a href="mailto:placement@college.edu">placement@college.edu</a>
            <span className="muted small">For college placement use</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
