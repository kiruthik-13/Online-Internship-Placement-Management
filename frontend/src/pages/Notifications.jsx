import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Bell, CheckCheck } from "lucide-react";
import api from "../api/client";

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get("/notifications")
      .then((res) => setItems(res.data.notifications || []))
      .catch((e) => setErr(e.response?.data?.message || "Failed to load notifications"))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const markRead = async (id) => {
    try { await api.patch(`/notifications/${id}/read`); load(); }
    catch (e) { alert(e.response?.data?.message || "Action failed"); }
  };

  const markAll = async () => {
    try { await api.patch("/notifications/read-all"); load(); }
    catch (e) { alert(e.response?.data?.message || "Action failed"); }
  };

  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="page">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to home</Link>

      <div className="page-header topbar" style={{ marginBottom: 20 }}>
        <div>
          <span className="eyebrow">Activity</span>
          <h1>Notifications</h1>
          <p className="muted">
            {items.length === 0
              ? "Updates about your applications and account will appear here."
              : unread > 0 ? `${unread} unread notification${unread === 1 ? "" : "s"}` : "You're all caught up."}
          </p>
        </div>
        {unread > 0 && (
          <button className="btn secondary sm" onClick={markAll}>
            <CheckCheck size={15} /> Mark all read
          </button>
        )}
      </div>

      {err && <div className="alert">{err}</div>}

      {loading ? (
        <p className="muted">Loading notifications...</p>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Bell size={22} /></div>
          <h3>No notifications</h3>
          <p>We&apos;ll let you know when something happens with your applications.</p>
        </div>
      ) : (
        <div className="list">
          {items.map((n) => (
            <div key={n._id} className={"list-item notification-row" + (n.read ? "" : " unread")}>
              <div className="notification-icon"><Bell size={17} /></div>
              <div className="list-main">
                <div className="item-head">
                  <h3 className="item-title">{n.title}</h3>
                  {!n.read && <span className="unread-dot" aria-label="Unread" />}
                </div>
                <p className="muted small" style={{ margin: "4px 0" }}>{n.message}</p>
                <p className="muted small" style={{ margin: 0 }}>{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              <div className="list-side">
                {n.link && <Link className="btn secondary sm" to={n.link}>Open</Link>}
                {!n.read && <button className="btn secondary sm" onClick={() => markRead(n._id)}>Mark read</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
