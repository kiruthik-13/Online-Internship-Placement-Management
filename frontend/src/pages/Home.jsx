import { Link } from "react-router-dom";
import { GraduationCap, Building2, ShieldCheck, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const dashPath = user?.role === "admin" ? "/admin" : user?.role === "recruiter" ? "/recruiter" : "/student";

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">College Placement Cell</span>
          <h1>A simpler way to manage internships & placements.</h1>
          <p className="hero-lead">
            PlaceHub brings students, recruiters, and placement officers into one organized space
            from posting opportunities to tracking every application.
          </p>
          <div className="hero-actions">
            {!user ? (
              <>
                <Link className="btn" to="/register">Create an account <ArrowRight size={16} /></Link>
                <Link className="btn secondary" to="/login">I already have an account</Link>
              </>
            ) : (
              <>
                <Link className="btn" to={dashPath}>Go to your dashboard <ArrowRight size={16} /></Link>
                <Link className="btn secondary" to="/jobs">Browse opportunities</Link>
              </>
            )}
          </div>
        </div>

        <div className="hero-panel">
          <div className="hero-panel-title">How it works</div>
          <ul className="hero-steps">
            <li>
              <span className="step-num">1</span>
              <div className="step-text">
                <strong>Create your profile</strong>
                <span>Students add details and upload a resume once.</span>
              </div>
            </li>
            <li>
              <span className="step-num">2</span>
              <div className="step-text">
                <strong>Find the right opportunity</strong>
                <span>Browse internships and jobs, then apply in a few clicks.</span>
              </div>
            </li>
            <li>
              <span className="step-num">3</span>
              <div className="step-text">
                <strong>Track progress clearly</strong>
                <span>Get status updates from application to selection.</span>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <span className="eyebrow">Built for everyone involved</span>
          <h2>One portal, three clear roles.</h2>
          <p>Each person gets the tools they need, without the clutter.</p>
        </div>
        <div className="feature-grid">
          <div className="feature-card">
            <div className="feature-icon"><GraduationCap size={22} /></div>
            <h3>For students</h3>
            <p>Build a profile, upload your resume, discover openings, and follow your application status in one place.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><Building2 size={22} /></div>
            <h3>For recruiters</h3>
            <p>Post roles, review applicants, shortlist candidates, and keep hiring organized without spreadsheets.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><ShieldCheck size={22} /></div>
            <h3>For placement officers</h3>
            <p>Oversee users and postings, monitor activity, and keep placement records clear and accessible.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="info-strip">
          <div>
            <h3>Ready to get started?</h3>
            <p>Create your account and join your college&apos;s placement portal.</p>
          </div>
          {!user ? (
            <Link className="btn" to="/register">Create account</Link>
          ) : (
            <div className="muted" style={{display:"flex",alignItems:"center",gap:8}}>
              <CheckCircle2 size={18} color="var(--primary)" /> You&apos;re signed in as {user.name}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
