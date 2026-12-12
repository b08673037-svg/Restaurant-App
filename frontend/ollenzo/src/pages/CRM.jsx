import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/CRM/CRM.css";
import { Users, Crown, Banknote, Plus, X } from "lucide-react";

export default function CRM() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    try {
      const res = await api.get("/crm/customers");
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleAddCustomer = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/crm/customers", { name, phone, email });
      setIsModalOpen(false);
      setName(""); setPhone(""); setEmail("");
      fetchCustomers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add customer");
    }
  };

  if (loading) return <div className="crm-container"><div className="skeleton" style={{ height: "200px" }}></div></div>;

  return (
    <div className="crm-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="welcome-title">Customer Relationship (CRM)</h1>
          <p className="welcome-desc">Manage your customer profiles, loyalty, and segments.</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Add Customer
        </button>
      </div>

      {/* KPIs */}
      <div className="crm-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Customers</span>
            <Users size={20} color="var(--color-text-faint)" />
          </div>
          <div className="kpi-value">{data.stats.totalCustomers}</div>
          <div className="kpi-change">Registered in system</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">High-Value Customers</span>
            <Crown size={20} color="var(--color-warning)" />
          </div>
          <div className="kpi-value" style={{ color: "var(--color-warning)" }}>
            {data.stats.highValueCount}
          </div>
          <div className="kpi-change">Top tier spenders</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Customer Spend</span>
            <Banknote size={20} color="var(--color-success)" />
          </div>
          <div className="kpi-value" style={{ color: "var(--color-success)" }}>
            Rs. {data.stats.totalRevenue.toLocaleString()}
          </div>
          <div className="kpi-change">Lifetime revenue</div>
        </div>
      </div>

      {/* Table */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Customer Directory</h2>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="crm-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Total Orders</th>
                <th>Total Spent</th>
                <th>Points</th>
                <th>Segment</th>
              </tr>
            </thead>
            <tbody>
              {data.customers.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", padding: "40px", color: "var(--color-text-muted)" }}>
                    No customers found. Add your first customer.
                  </td>
                </tr>
              ) : (
                data.customers.map((c) => {
                  let badgeClass = "segment-new";
                  if (c.segment === "Regular") badgeClass = "segment-regular";
                  if (c.segment === "High-Value") badgeClass = "segment-high-value";
                  if (c.segment === "Inactive") badgeClass = "segment-inactive";

                  return (
                    <tr key={c._id}>
                      <td style={{ fontWeight: 500 }}>{c.name}</td>
                      <td>{c.phone}</td>
                      <td>{c.totalOrders}</td>
                      <td style={{ fontWeight: 600 }}>Rs. {c.totalSpent.toLocaleString()}</td>
                      <td>{c.currentPoints}</td>
                      <td>
                        <span className={`status-pill ${badgeClass}`}>{c.segment}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Customer Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 className="panel-title">Add New Customer</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            {error && <div className="login-error">{error}</div>}

            <form onSubmit={handleAddCustomer} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="input-group">
                <label>Customer Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Bilal Ahmed" />
              </div>

              <div style={{ display: "flex", gap: "16px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Phone Number (Unique)</label>
                  <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="0300 1234567" />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Email (Optional)</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="bilal@example.com" />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: "16px", justifyContent: "center" }}>
                Save Customer
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}