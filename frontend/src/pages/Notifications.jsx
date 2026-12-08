import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get("/notifications").then((res) => setItems(res.data.notifications || [])).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const markRead = async (id) => { await api.patch(`/notifications/${id}/read`); load(); };
  const markAll = async () => { await api.patch("/notifications/read-all"); load(); };

  return (
    <main className="page">
      <div className="card" style={{ maxWidth: 800 }}>
        <div className="topbar">
          <div><h1>Notifications</h1><p className="muted">Updates about applications and activity.</p></div>
          <div className="actions" style={{ marginTop: 0 }}>
            <button className="btn secondary" onClick={markAll}>Mark all read</button>
            <Link className="btn secondary" to="/">Home</Link>
          </div>
        </div>
        {loading ? <p className="muted">Loading...</p> : items.length === 0 ? (
          <p className="muted">No notifications.</p>
        ) : (
          <div className="list">
            {items.map((n) => (
              <div key={n._id} className="list-item" style={{ opacity: n.read ? 0.7 : 1 }}>
                <div className="list-main">
                  <h3 className="item-title">{n.title}</h3>
                  <p className="muted small">{n.message}</p>
                  <p className="muted small">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
                <div className="list-side">
                  {n.link && <Link className="btn secondary" to={n.link}>Open</Link>}
                  {!n.read && <button className="btn secondary" onClick={() => markRead(n._id)}>Mark read</button>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
