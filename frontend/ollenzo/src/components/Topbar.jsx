import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Search, Bell, UserCircle, LogOut, Settings, Menu, AlignLeft, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/axios.js";

export default function Topbar({ toggleSidebar, toggleMobile }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifications, setNotifications] = useState([]);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Fetch real notifications when the component mounts
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await api.get("/dashboard/overview");
        setNotifications(res.data.data.notifications || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchNotifications();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) setShowNotifications(false);
      if (profileRef.current && !profileRef.current.contains(event.target)) setShowProfile(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const query = searchQuery.toLowerCase();
    if (query.includes("order") || query.includes("pos")) navigate("/pos");
    else if (query.includes("menu") || query.includes("food")) navigate("/menu");
    else if (query.includes("table")) navigate("/tables");
    else if (query.includes("setting")) navigate("/settings");
    else navigate("/");
    setSearchQuery("");
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="topbar-icon-btn desktop-toggle" onClick={toggleSidebar}><AlignLeft size={20} /></button>
        <button className="topbar-icon-btn mobile-toggle" onClick={toggleMobile}><Menu size={20} /></button>
        <h1 className="topbar-title">Dashboard</h1>
      </div>

      <div className="topbar-actions">
        <form onSubmit={handleSearch} className="search-wrapper">
          <Search size={18} className="search-icon" />
          <input type="text" placeholder="Search..." className="search-input" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </form>

        <div style={{ position: "relative" }} ref={notifRef}>
          <button className="topbar-icon-btn" onClick={() => setShowNotifications(!showNotifications)}>
            <Bell size={20} />
            {notifications.length > 0 && (
              <span style={{ position: "absolute", top: "6px", right: "8px", width: "8px", height: "8px", background: "var(--color-danger)", borderRadius: "50%", border: "2px solid var(--color-surface)" }}></span>
            )}
          </button>
          
          {showNotifications && (
            <div style={{ position: "absolute", top: "100%", right: 0, marginTop: "8px", width: "320px", background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius)", boxShadow: "var(--shadow-md)", zIndex: 1000, overflow: "hidden" }}>
              <div style={{ padding: "16px", borderBottom: "1px solid var(--color-border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h4 style={{ fontFamily: "var(--font-heading)", fontSize: "16px" }}>Notifications</h4>
                <button onClick={() => setShowNotifications(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-muted)" }}><X size={16} /></button>
              </div>
              <div style={{ maxHeight: "300px", overflowY: "auto" }}>
                {notifications.length === 0 ? (
                  <p style={{ padding: "16px", textAlign: "center", color: "var(--color-text-muted)" }}>No new notifications</p>
                ) : (
                  notifications.map(n => (
                    <div key={n.id} style={{ padding: "16px", borderBottom: "1px solid var(--color-border)", background: "var(--color-bg-secondary)" }}>
                      <p style={{ fontSize: "14px", fontWeight: 500 }}>{n.text}</p>
                      <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "4px" }}>{n.time}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div style={{ position: "relative" }} ref={profileRef}>
          <button className="profile-btn" onClick={() => setShowProfile(!showProfile)}>
            <UserCircle size={32} color="var(--color-primary)" />
            <span className="profile-name">{user?.name || "Owner"}</span>
          </button>

          {showProfile && (
            <div style={{ position: "absolute", top: "100%", right: 0, marginTop: "8px", width: "200px", background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "var(--radius)", boxShadow: "var(--shadow-md)", zIndex: 1000, overflow: "hidden" }}>
              <div style={{ padding: "16px", borderBottom: "1px solid var(--color-border)" }}>
                <p style={{ fontWeight: 600 }}>{user?.name}</p>
                <p style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>{user?.email}</p>
              </div>
              <div style={{ padding: "8px" }}>
                <Link to="/settings" onClick={() => setShowProfile(false)} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "6px", color: "var(--color-text)", textDecoration: "none", fontSize: "14px" }} className="dropdown-item">
                  <Settings size={16} /> Account Settings
                </Link>
                <button onClick={handleLogout} style={{ width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "6px", color: "var(--color-danger)", background: "none", border: "none", cursor: "pointer", fontSize: "14px", textAlign: "left" }}>
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}