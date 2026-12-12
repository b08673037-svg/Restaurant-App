import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/Marketing/Marketing.css";
import { Megaphone, Ticket, Tag, Plus, X } from "lucide-react";

export default function Marketing() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [discountType, setDiscountType] = useState("Percentage");
  const [discountValue, setDiscountValue] = useState("");
  const [minOrderValue, setMinOrderValue] = useState("0");
  const [usageLimit, setUsageLimit] = useState("100");
  const [expiryDate, setExpiryDate] = useState("");
  const [error, setError] = useState("");

  const fetchCoupons = async () => {
    try {
      const res = await api.get("/marketing/coupons");
      setData(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/marketing/coupons", {
        code, name, discountType, discountValue, minOrderValue, usageLimit, expiryDate
      });
      setIsModalOpen(false);
      setCode(""); setName(""); setDiscountValue(""); setExpiryDate("");
      fetchCoupons();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add coupon");
    }
  };

  const toggleStatus = async (id) => {
    try {
      await api.patch(`/marketing/coupons/${id}/toggle`);
      fetchCoupons();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="marketing-container"><div className="skeleton" style={{ height: "200px" }}></div></div>;

  return (
    <div className="marketing-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="welcome-title">Marketing & Promotions</h1>
          <p className="welcome-desc">Create coupons, track redemptions, and boost sales.</p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Create Coupon
        </button>
      </div>

      {/* KPIs */}
      <div className="marketing-kpi-grid">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Coupons</span>
            <Ticket size={20} color="var(--color-text-faint)" />
          </div>
          <div className="kpi-value">{data.stats.totalCoupons}</div>
          <div className="kpi-change">Created in system</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Active Coupons</span>
            <Tag size={20} color="var(--color-success)" />
          </div>
          <div className="kpi-value" style={{ color: "var(--color-success)" }}>
            {data.stats.activeCoupons}
          </div>
          <div className="kpi-change">Currently redeemable</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Total Redemptions</span>
            <Megaphone size={20} color="var(--color-primary)" />
          </div>
          <div className="kpi-value" style={{ color: "var(--color-primary)" }}>
            {data.stats.totalRedemptions}
          </div>
          <div className="kpi-change">Times coupons were used</div>
        </div>
      </div>

      {/* Table */}
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Coupon Directory</h2>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="marketing-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Discount</th>
                <th>Min Order</th>
                <th>Usage</th>
                <th>Expiry</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.coupons.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: "center", padding: "40px", color: "var(--color-text-muted)" }}>
                    No coupons found. Create your first promotion.
                  </td>
                </tr>
              ) : (
                data.coupons.map((c) => {
                  const isExpired = new Date(c.expiryDate) < new Date();
                  let badgeClass = c.isActive && !isExpired ? "status-active" : isExpired ? "status-expired" : "status-inactive";
                  let badgeText = c.isActive && !isExpired ? "Active" : isExpired ? "Expired" : "Paused";

                  return (
                    <tr key={c._id}>
                      <td style={{ fontWeight: 700, letterSpacing: "1px" }}>{c.code}</td>
                      <td>{c.name}</td>
                      <td style={{ fontWeight: 600, color: "var(--color-primary)" }}>
                        {c.discountType === "Percentage" ? `${c.discountValue}%` : `Rs. ${c.discountValue}`}
                      </td>
                      <td>Rs. {c.minOrderValue}</td>
                      <td>{c.usedCount} / {c.usageLimit}</td>
                      <td>{new Date(c.expiryDate).toLocaleDateString('en-GB')}</td>
                      <td><span className={`status-pill ${badgeClass}`}>{badgeText}</span></td>
                      <td>
                        <button 
                          onClick={() => toggleStatus(c._id)}
                          style={{ background: "none", border: "none", color: "var(--color-primary)", cursor: "pointer", fontWeight: 500 }}
                        >
                          {c.isActive ? "Pause" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Coupon Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px" }}>
              <h2 className="panel-title">Create New Coupon</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            {error && <div className="login-error">{error}</div>}

            <form onSubmit={handleAddCoupon} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", gap: "16px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Coupon Code</label>
                  <input type="text" value={code} onChange={(e) => setCode(e.target.value)} required placeholder="e.g. WELCOME10" style={{ textTransform: "uppercase" }} />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Coupon Name</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Welcome Offer" />
                </div>
              </div>

              <div style={{ display: "flex", gap: "16px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Discount Type</label>
                  <select value={discountType} onChange={(e) => setDiscountType(e.target.value)} style={{ width: "100%", padding: "14px 16px", borderRadius: "10px", border: "1px solid var(--color-border)" }}>
                    <option value="Percentage">Percentage (%)</option>
                    <option value="Fixed">Fixed Amount (PKR)</option>
                  </select>
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Discount Value</label>
                  <input type="number" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} required min="1" placeholder={discountType === "Percentage" ? "10" : "500"} />
                </div>
              </div>

              <div style={{ display: "flex", gap: "16px" }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Min Order Value (PKR)</label>
                  <input type="number" value={minOrderValue} onChange={(e) => setMinOrderValue(e.target.value)} required min="0" />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Usage Limit</label>
                  <input type="number" value={usageLimit} onChange={(e) => setUsageLimit(e.target.value)} required min="1" />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Expiry Date</label>
                  <input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} required />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: "16px", justifyContent: "center" }}>
                Create Coupon
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}