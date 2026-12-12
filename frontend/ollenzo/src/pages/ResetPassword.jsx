import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/axios.js";
import { Eye, EyeOff, Loader2, ArrowLeft } from "lucide-react";
import "./Login.css";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { token } = useParams();
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      return setError("Passwords do not match");
    }

    setIsLoading(true);

    try {
      const { data } = await api.put(`/auth/reset-password/${token}`, { password });
      login(data.data);
      navigate("/"); // Redirect to dashboard on success
    } catch (err) {
      setError(err.response?.data?.message || "Invalid or expired reset token.");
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
            <h2>Create a new password.</h2>
            <p>Ensure your new password is strong and secure to protect your workspace.</p>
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
            <h2>Set new password</h2>
            <p>Please enter your new password below.</p>
          </div>

          {error && <div className="login-error">{error}</div>}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <label htmlFor="password">New Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter new password"
                  minLength={6}
                />
                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type={showPassword ? "text" : "password"}
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Confirm new password"
                minLength={6}
              />
            </div>

            <button type="submit" className="login-btn" disabled={isLoading} style={{ marginTop: "24px" }}>
              {isLoading ? <Loader2 className="spinner" size={20} /> : "Reset Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}