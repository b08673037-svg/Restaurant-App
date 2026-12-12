import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";
import { Loader2, ArrowLeft } from "lucide-react";
import "./Login.css"; // Reuse the login styles

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      setMessage(data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      {/* LEFT SECTION - BRANDING */}
      <div className="login-left">
        <div className="login-branding">
          <h1 className="brand-logo">OLLENZO</h1>
          <div className="brand-content">
            <h2>Recover your access.</h2>
            <p>We'll help you get back to managing your restaurant in no time.</p>
          </div>
          <p className="brand-footer">© 2026 OLLENZO. Premium Restaurant Management.</p>
        </div>
      </div>

      {/* RIGHT SECTION - FORM */}
      <div className="login-right">
        <div className="login-form-wrapper">
          <Link to="/login" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "var(--color-text-muted)", marginBottom: "24px", fontSize: "14px" }}>
            <ArrowLeft size={16} /> Back to login
          </Link>

          <div className="login-header">
            <h2>Forgot password?</h2>
            <p>Enter your email address and we'll send you a link to reset your password.</p>
          </div>

          {error && <div className="login-error">{error}</div>}
          {message && <div style={{ background: "#dcfce7", color: "#166534", padding: "12px", borderRadius: "8px", marginBottom: "24px", fontSize: "14px", border: "1px solid #86efac" }}>{message}</div>}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your registered email"
              />
            </div>

            <button type="submit" className="login-btn" disabled={isLoading} style={{ marginTop: "24px" }}>
              {isLoading ? <Loader2 className="spinner" size={20} /> : "Send Reset Link"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}