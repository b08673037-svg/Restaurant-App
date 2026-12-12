import { useState, useEffect } from "react";
import api from "../api/axios.js";
import "../components/Settings/Settings.css";
import { Store, Clock, CreditCard, Receipt, Bell, Shield, Image as ImageIcon } from "lucide-react";

export default function Settings() {
  const [activeTab, setActiveTab] = useState("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // State for all settings
  const [settings, setSettings] = useState({
    name: "", phone: "", email: "", address: "", logoUrl: "",
    operatingHours: [],
    taxRate: 0, serviceCharge: 0, deliveryFee: 0,
    receiptHeader: "", receiptFooter: "", showTaxOnReceipt: true, showCashierOnReceipt: true,
    notifyNewOrder: true, notifyLowStock: true, notifyDelayedOrder: true, notificationSound: true,
    requirePasswordForRefund: true, autoLogoutMinutes: 30
  });

  const fetchSettings = async () => {
    try {
      const res = await api.get("/settings/restaurant");
      setSettings(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (field, value) => {
    setSettings({ ...settings, [field]: value });
  };

  const handleHourChange = (index, field, value) => {
    const newHours = [...settings.operatingHours];
    newHours[index][field] = value;
    setSettings({ ...settings, operatingHours: newHours });
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });
    try {
      await api.put("/settings/restaurant", settings);
      setMessage({ type: "success", text: "Settings updated successfully!" });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Failed to update settings" });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    }
  };

  const navItems = [
    { id: "profile", label: "Restaurant Profile", icon: <Store size={18} /> },
    { id: "hours", label: "Operating Hours", icon: <Clock size={18} /> },
    { id: "taxes", label: "Taxes & Charges", icon: <CreditCard size={18} /> },
    { id: "receipts", label: "Receipts", icon: <Receipt size={18} /> },
    { id: "notifications", label: "Notifications", icon: <Bell size={18} /> },
    { id: "security", label: "Security", icon: <Shield size={18} /> },
  ];

  if (loading) return <div className="settings-layout"><div className="skeleton" style={{ height: "400px" }}></div></div>;

  return (
    <div className="settings-layout">
      {/* Left Navigation */}
      <div className="settings-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`settings-nav-item ${activeTab === item.id ? "active" : ""}`}
            onClick={() => setActiveTab(item.id)}
          >
            {item.icon} {item.label}
          </button>
        ))}
      </div>

      {/* Right Content */}
      <div className="settings-content">
        {message.text && (
          <div style={{ 
            padding: "12px", borderRadius: "8px", marginBottom: "24px", fontSize: "14px",
            background: message.type === "success" ? "#DCFCE7" : "#FEE2E2",
            color: message.type === "success" ? "#166534" : "#991B1B",
            border: `1px solid ${message.type === "success" ? "#86EFAC" : "#FCA5A5"}`
          }}>
            {message.text}
          </div>
        )}

        {/* PROFILE TAB */}
        {activeTab === "profile" && (
          <form onSubmit={handleSave}>
            <h2 className="settings-section-title">Restaurant Profile</h2>
            <p className="settings-section-desc">Update your restaurant's basic information and branding.</p>
            <div className="form-full" style={{ display: "flex", gap: "24px", alignItems: "flex-start" }}>
              <div className="logo-preview">
                {settings.logoUrl ? <img src={settings.logoUrl} alt="Logo" /> : <ImageIcon size={32} />}
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: "block", fontSize: "14px", fontWeight: 500, marginBottom: "8px" }}>Logo Image URL</label>
                <input type="text" value={settings.logoUrl || ""} onChange={(e) => handleChange("logoUrl", e.target.value)} placeholder="https://example.com/logo.png" style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--color-border)" }} />
              </div>
            </div>
            <div className="form-grid-2">
              <div>
                <label>Restaurant Name</label>
                <input type="text" value={settings.name || ""} onChange={(e) => handleChange("name", e.target.value)} required />
              </div>
              <div>
                <label>Phone Number</label>
                <input type="text" value={settings.phone || ""} onChange={(e) => handleChange("phone", e.target.value)} />
              </div>
            </div>
            <div className="form-grid-2">
              <div>
                <label>Email Address</label>
                <input type="email" value={settings.email || ""} onChange={(e) => handleChange("email", e.target.value)} />
              </div>
              <div>
                <label>Currency</label>
                <input type="text" value="PKR (Rs.)" disabled style={{ background: "var(--color-bg-secondary)" }} />
              </div>
            </div>
            <div className="form-full">
              <label>Full Address</label>
              <textarea value={settings.address || ""} onChange={(e) => handleChange("address", e.target.value)} rows="3"></textarea>
            </div>
            <div className="settings-actions">
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Changes"}</button>
            </div>
          </form>
        )}

        {/* HOURS TAB */}
        {activeTab === "hours" && (
          <form onSubmit={handleSave}>
            <h2 className="settings-section-title">Operating Hours</h2>
            <p className="settings-section-desc">Set your restaurant's opening and closing times.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {settings.operatingHours.map((day, index) => (
                <div key={day.day} style={{ display: "flex", alignItems: "center", gap: "16px", padding: "16px", background: "var(--color-bg-secondary)", borderRadius: "8px" }}>
                  <div style={{ width: "120px", fontWeight: 600 }}>{day.day}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flex: 1 }}>
                    <input type="time" value={day.openTime} onChange={(e) => handleHourChange(index, "openTime", e.target.value)} disabled={day.isClosed} />
                    <span>to</span>
                    <input type="time" value={day.closeTime} onChange={(e) => handleHourChange(index, "closeTime", e.target.value)} disabled={day.isClosed} />
                  </div>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                    <input type="checkbox" checked={day.isClosed} onChange={(e) => handleHourChange(index, "isClosed", e.target.checked)} />
                    Closed
                  </label>
                </div>
              ))}
            </div>
            <div className="settings-actions">
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Hours"}</button>
            </div>
          </form>
        )}

        {/* TAXES TAB */}
        {activeTab === "taxes" && (
          <form onSubmit={handleSave}>
            <h2 className="settings-section-title">Taxes & Charges</h2>
            <p className="settings-section-desc">Configure tax rates and fees applied to orders.</p>
            <div className="form-grid-2">
              <div>
                <label>Sales Tax (%)</label>
                <input type="number" value={settings.taxRate || 0} onChange={(e) => handleChange("taxRate", Number(e.target.value))} min="0" max="100" step="0.1" />
              </div>
              <div>
                <label>Service Charge (%)</label>
                <input type="number" value={settings.serviceCharge || 0} onChange={(e) => handleChange("serviceCharge", Number(e.target.value))} min="0" max="100" step="0.1" />
              </div>
            </div>
            <div className="form-full">
              <label>Delivery Fee (PKR)</label>
              <input type="number" value={settings.deliveryFee || 0} onChange={(e) => handleChange("deliveryFee", Number(e.target.value))} min="0" step="10" />
            </div>
            <div className="settings-actions">
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Taxes"}</button>
            </div>
          </form>
        )}

        {/* RECEIPTS TAB */}
        {activeTab === "receipts" && (
          <form onSubmit={handleSave}>
            <h2 className="settings-section-title">Receipt Settings</h2>
            <p className="settings-section-desc">Customize the text and layout of printed receipts.</p>
            <div className="form-full">
              <label>Receipt Header Message</label>
              <input type="text" value={settings.receiptHeader || ""} onChange={(e) => handleChange("receiptHeader", e.target.value)} placeholder="Thank you for dining with us!" />
            </div>
            <div className="form-full">
              <label>Receipt Footer Message</label>
              <input type="text" value={settings.receiptFooter || ""} onChange={(e) => handleChange("receiptFooter", e.target.value)} placeholder="Please visit again." />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "24px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer" }}>
                <input type="checkbox" checked={settings.showTaxOnReceipt} onChange={(e) => handleChange("showTaxOnReceipt", e.target.checked)} style={{ width: "18px", height: "18px" }} />
                Show Tax Breakdown on Receipt
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer" }}>
                <input type="checkbox" checked={settings.showCashierOnReceipt} onChange={(e) => handleChange("showCashierOnReceipt", e.target.checked)} style={{ width: "18px", height: "18px" }} />
                Show Cashier Name on Receipt
              </label>
            </div>
            <div className="settings-actions">
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Receipt Settings"}</button>
            </div>
          </form>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === "notifications" && (
          <form onSubmit={handleSave}>
            <h2 className="settings-section-title">Notifications</h2>
            <p className="settings-section-desc">Choose which alerts you want to receive on the dashboard.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer", padding: "16px", background: "var(--color-bg-secondary)", borderRadius: "8px" }}>
                <input type="checkbox" checked={settings.notifyNewOrder} onChange={(e) => handleChange("notifyNewOrder", e.target.checked)} style={{ width: "18px", height: "18px" }} />
                <div>
                  <div style={{ fontWeight: 600 }}>New Orders</div>
                  <div style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Get notified when a new order arrives.</div>
                </div>
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer", padding: "16px", background: "var(--color-bg-secondary)", borderRadius: "8px" }}>
                <input type="checkbox" checked={settings.notifyLowStock} onChange={(e) => handleChange("notifyLowStock", e.target.checked)} style={{ width: "18px", height: "18px" }} />
                <div>
                  <div style={{ fontWeight: 600 }}>Low Stock Alerts</div>
                  <div style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Get notified when inventory is running low.</div>
                </div>
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer", padding: "16px", background: "var(--color-bg-secondary)", borderRadius: "8px" }}>
                <input type="checkbox" checked={settings.notifyDelayedOrder} onChange={(e) => handleChange("notifyDelayedOrder", e.target.checked)} style={{ width: "18px", height: "18px" }} />
                <div>
                  <div style={{ fontWeight: 600 }}>Delayed Orders</div>
                  <div style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Get notified when an order is delayed in the kitchen.</div>
                </div>
              </label>
            </div>
            <div className="settings-actions">
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Notification Settings"}</button>
            </div>
          </form>
        )}

        {/* SECURITY TAB */}
        {activeTab === "security" && (
          <form onSubmit={handleSave}>
            <h2 className="settings-section-title">Security</h2>
            <p className="settings-section-desc">Manage security and access control settings.</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer", padding: "16px", background: "var(--color-bg-secondary)", borderRadius: "8px" }}>
                <input type="checkbox" checked={settings.requirePasswordForRefund} onChange={(e) => handleChange("requirePasswordForRefund", e.target.checked)} style={{ width: "18px", height: "18px" }} />
                <div>
                  <div style={{ fontWeight: 600 }}>Require Password for Refunds</div>
                  <div style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Staff must enter a manager password to process refunds.</div>
                </div>
              </label>
              <div className="form-full">
                <label>Auto Logout (Minutes)</label>
                <input type="number" value={settings.autoLogoutMinutes || 30} onChange={(e) => handleChange("autoLogoutMinutes", Number(e.target.value))} min="5" max="120" />
                <p style={{ fontSize: "12px", color: "var(--color-text-muted)", marginTop: "6px" }}>Automatically log out inactive users after this many minutes.</p>
              </div>
            </div>
            <div className="settings-actions">
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save Security Settings"}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}