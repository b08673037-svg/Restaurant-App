import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/Suppliers/Suppliers.css";
import { Users, UserCheck, UserX, Plus, X } from "lucide-react";

export default function Suppliers() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [name, setName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("Meat & Poultry");
  const [error, setError] = useState("");

  const fetchSuppliers = async () => {
    try {
      const res = await api.get("/suppliers");
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleAddSupplier = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/suppliers", {
        name, contactPerson, phone, category
      });
      setIsModalOpen(false);
      setName(""); setContactPerson(""); setPhone("");
      fetchSuppliers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add supplier");
    }
  };

  const toggleStatus = async (id) => {
    try {
      await api.patch(`/suppliers/${id}/status`);
      fetchSuppliers();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="supplier-container"><div className="skeleton" style={{ height: "200px" }}></div></div>;

  return (
    <div className="supplier-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="welcome-title">Supplier Management</h1>
          <p className="welcome-desc">Manage your vendors, contact details, and active suppliers.</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Add Supplier
        </button>
      </div>

      {/* KPIs */}
      <div className="supplier-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Suppliers</span>
            <Users size={20} color="var(--color-text-faint)" />
          </div>
          <div className="kpi-value">{data.stats.totalSuppliers}</div>
          <div className="kpi-change">Registered in system</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Active Suppliers</span>
            <UserCheck size={20} color="var(--color-success)" />
          </div>
          <div className="kpi-value" style={{ color: "var(--color-success)" }}>
            {data.stats.activeSuppliers}
          </div>
          <div className="kpi-change">Currently active</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Inactive Suppliers</span>
            <UserX size={20} color="var(--color-danger)" />
          </div>
          <div className="kpi-value" style={{ color: "var(--color-danger)" }}>
            {data.stats.inactiveSuppliers}
          </div>
          <div className="kpi-change">Archived / disabled</div>
        </div>
      </div>

      {/* Table */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Supplier Directory</h2>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="supplier-table">
            <thead>
              <tr>
                <th>Supplier Name</th>
                <th>Category</th>
                <th>Contact</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.suppliers.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", padding: "40px", color: "var(--color-text-muted)" }}>
                    No suppliers found. Add your first vendor.
                  </td>
                </tr>
              ) : (
                data.suppliers.map((s) => (
                  <tr key={s._id}>
                    <td style={{ fontWeight: 500 }}>{s.name}</td>
                    <td>{s.category}</td>
                    <td>{s.contactPerson || "—"}</td>
                    <td>{s.phone}</td>
                    <td>
                      <span className={`status-pill ${s.isActive ? "status-active" : "status-inactive"}`}>
                        {s.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <button 
                        onClick={() => toggleStatus(s._id)}
                        style={{ background: "none", border: "none", color: "var(--color-primary)", cursor: "pointer", fontWeight: 500 }}
                      >
                        {s.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Supplier Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 className="panel-title">Add New Supplier</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            {error && <div className="login-error">{error}</div>}

            <form onSubmit={handleAddSupplier} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="input-group">
                <label>Business / Supplier Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Al-Madina Poultry" />
              </div>

              <div style={{ display: "flex", gap: "16px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Contact Person</label>
                  <input type="text" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} placeholder="e.g. Ahmed" />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Phone Number</label>
                  <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="0300 1234567" />
                </div>
              </div>

              <div className="input-group">
                <label>Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: "100%", padding: "14px 16px", borderRadius: "10px", border: "1px solid var(--color-border)" }}>
                  <option value="Meat & Poultry">Meat & Poultry</option>
                  <option value="Vegetables & Fruits">Vegetables & Fruits</option>
                  <option value="Dairy">Dairy</option>
                  <option value="Packaging">Packaging</option>
                  <option value="Beverages">Beverages</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: "16px", justifyContent: "center" }}>
                Save Supplier
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}