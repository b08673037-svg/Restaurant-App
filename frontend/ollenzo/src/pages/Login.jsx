import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../api/axios.js";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("owner@ollenzo.com"); 
  const [password, setPassword] = useState("admin123"); 
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const { data } = await api.post("/auth/login", { email, password });
      const user = data.data;
      login(user); 
      
      // ROLE-BASED REDIRECT
      if (user.role === "kitchen") {
        navigate("/kitchen");
      } else if (user.role === "waiter") {
        navigate("/waiter");
      } else if (user.role === "cashier") {
        navigate("/pos");
      } else {
        // Owner or Manager go to the main dashboard
        navigate("/");
      }

    } catch (err) {
      setError(err.response?.data?.message || "Failed to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="login-image-overlay"></div>
        <div className="login-branding">
          <div className="brand-top">
            <h1 className="brand-logo">OLLENZO</h1>
          </div>
          <div className="brand-content">
            <h2>A better way to run your restaurant.</h2>
            <p>Manage your operations, empower your team and deliver exceptional hospitality.</p>
            <span className="brand-tagline">Smarter Operations. Better Business Growth.</span>
          </div>
        </div>
      </div>

      <div className="login-right">
        <div className="login-form-wrapper">
          <div className="login-header">
            <h2>Staff Login</h2>
            <p>Sign in to access your workspace.</p>
          </div>

          {error && <div className="login-error">{error}</div>}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
              />
            </div>

            <div className="input-group">
              <label htmlFor="password">Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="remember-me">
                <input type="checkbox" /> Remember me
              </label>
              <Link to="/forgot-password" className="forgot-link">Forgot password?</Link>
            </div>

            <button type="submit" className="login-btn" disabled={isLoading}>
              {isLoading ? <Loader2 className="spinner" size={20} /> : "Sign In"}
            </button>
          </form>

          <p className="login-footer">
            Authorized restaurant personnel only.
          </p>
        </div>
      </div>
    </div>
  );
}