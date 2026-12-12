import { useNavigate } from "react-router-dom";
import "../../components/Customer/Customer.css";

export default function CustomerWelcome() {
  const navigate = useNavigate();

  return (
    <div className="welcome-container">
      {/* Logo */}
      <div className="welcome-logo">
        <div className="welcome-logo-circle">O</div>
        OLLENZO
      </div>

      {/* Text Area */}
      <div>
        <h1 className="welcome-title">Good Food,<br/>Good Mood.</h1>
        <p className="welcome-subtitle">Your favorites, delivered fresh.</p>
      </div>

      {/* Floating Food Image */}
      <div className="welcome-image"></div>

      {/* Buttons */}
      <div>
        <button className="welcome-btn-primary" onClick={() => navigate("/order/home")}>
          Get Started
        </button>
        <button className="welcome-btn-secondary" onClick={() => navigate("/order/login")}>
          Log In
        </button>
      </div>
    </div>
  );
}