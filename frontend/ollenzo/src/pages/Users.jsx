import { useState, useEffect } from "react";
import api from "../api/axios.js";
import { Plus, X, Shield, User } from "lucide-react";
import "../components/Employees/Employees.css"; // Reuse employee styles

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("waiter");
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    try {
      const res = await api.get("/employees/users");
      setUsers(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/employees/create-login", {
        name, email, password, role
      });
      setIsModalOpen(false);
      setName(""); setEmail(""); setPassword("");
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create user");
    }
  };

  const getRoleBadge = (role) => {
    switch(role) {
      case "owner": return <span style={{ background: "#30382B", color: "white", padding: "4px 8px", borderRadius: "4px", fontSize: "12px" }}>Owner</span>;
      case "manager": return <span style={{ background: "#596B45", color: "white", padding: "4px 8px", borderRadius: "4px", fontSize: "12px" }}>Manager</span>;
      case "cashier": return <span style={{ background: "#D6C6A5", color: "#292B25", padding: "4px 8px", borderRadius: "4px", fontSize: "12px" }}>Cashier</span>;
      case "waiter": return <span style={{ background: "#E7E3D8", color: "#292B25", padding: "4px 8px", borderRadius: "4px", fontSize: "12px" }}>Waiter</span>;
      case "kitchen": return <span style={{ background: "#6F7168", color: "white", padding: "4px 8px", borderRadius: "4px", fontSize: "12px" }}>Kitchen</span>;
      default: return role;
    }
  };

  if (loading) return <div className="employee-container"><div className="skeleton" style={{ height: "300px" }}></div></div>;

  return (
    <div className="employee-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="welcome-title">User Management</h1>
          <p className="welcome-desc">Manage staff login accounts and roles.</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Create Login
        </button>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Staff Accounts</h2>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="employee-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 500, display: "flex", alignItems: "center", gap: "8px" }}>
                    <User size={16} color="var(--color-text-muted)" /> {u.name}
                  </td>
                  <td>{u.email}</td>
                  <td>{getRoleBadge(u.role)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create User Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 className="panel-title">Create Staff Login</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}><X size={20} /></button>
            </div>

            {error && <div className="login-error" style={{ marginBottom: "16px" }}>{error}</div>}

            <form onSubmit={handleCreateUser} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="input-group">
                <label>Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Ali Khan" />
              </div>

              <div className="input-group">
                <label>Email Address (Login ID)</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="e.g. ali@ollenzo.com" />
              </div>

              <div className="input-group">
                <label>Password</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Min 6 characters" minLength="6" />
              </div>

              <div className="input-group">
                <label>Role & Access Level</label>
                <select value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="waiter">Waiter (Table App Only)</option>
                  <option value="kitchen">Kitchen Staff (KDS Only)</option>
                  <option value="cashier">Cashier (POS Only)</option>
                  <option value="manager">Manager (Admin Dashboard)</option>
                  <option value="owner">Owner (Full Access)</option>
                </select>
              </div>

              <button type="submit" className="btn-primary" style={{ justifyContent: "center", marginTop: "16px" }}>
                Create Account
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}