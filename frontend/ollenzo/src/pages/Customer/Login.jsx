import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useCustomerAuth } from "../../context/CustomerAuthContext.jsx";
import api from "../../api/axios.js";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import "../../components/Customer/Customer.css";

export default function CustomerLogin() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useCustomerAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/customer/auth/login", { phone, password });
      login(res.data.data);
      navigate("/order/home");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid phone number or password");
    }
  };

  return (
    <div className="auth-container">
      {/* Back Button */}
      <button className="auth-back-btn" onClick={() => navigate("/order")}>
        <ArrowLeft size={20} color="var(--text-dark)" />
      </button>

      {/* Header */}
      <div className="auth-header">
        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-subtitle">Sign in to continue ordering.</p>
      </div>

      {error && (
        <div style={{ color: "#991B1B", background: "#FEE2E2", padding: "12px", borderRadius: "8px", marginBottom: "16px", fontSize: "14px", textAlign: "center" }}>
          {error}
        </div>
      )}

      {/* Form */}
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-input-group">
          <label>Phone Number</label>
          <input 
            type="tel" 
            placeholder="0300 1234567" 
            value={phone} 
            onChange={e => setPhone(e.target.value)} 
            required 
          />
        </div>

        <div className="auth-input-group">
          <label>Password</label>
          <div style={{ position: "relative" }}>
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Enter your password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
              style={{ paddingRight: "48px" }}
            />
            <button 
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{ position: "absolute", right: "16px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)" }}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <Link to="/order/forgot-password" className="auth-forgot-link">
          Forgot Password?
        </Link>

        <button type="submit" className="auth-btn">
          Sign In
        </button>
      </form>

      {/* Switch to Register */}
      <div className="auth-switch">
        Don't have an account? <Link to="/order/register">Create one</Link>
      </div>
    </div>
  );
}