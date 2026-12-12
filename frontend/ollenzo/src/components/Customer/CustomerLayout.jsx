import { useEffect } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import { Home, ShoppingBag, User, Menu as MenuIcon } from "lucide-react";
import { CartProvider, useCart } from "../../context/CartContext.jsx";
import { CustomerAuthProvider } from "../../context/CustomerAuthContext.jsx";
import { useSocket } from "../../context/SocketContext.jsx";
import "./Customer.css";

function LayoutContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useCart();
  const socket = useSocket();

  useEffect(() => {
    if (socket) socket.emit("join_room", "customer");
  }, [socket]);

  const isWelcomePage = location.pathname === "/order";
  const isProductPage = location.pathname.includes("/order/product/");
  const hideBottomNav = isWelcomePage || isProductPage;

  return (
    <div className="customer-layout">
      {/* SOLID HEADER */}
      {!isWelcomePage && (
        <header className="customer-header">
          <img 
            src="/ollenzo-logo.png" 
            alt="OLLENZO" 
            className="customer-logo" 
            onClick={() => navigate("/order/home")} 
            style={{ cursor: "pointer" }} 
          />
          <div className="header-actions">
            <button className="cart-btn" onClick={() => navigate("/order/cart")}>
              <ShoppingBag size={22} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>
          </div>
        </header>
      )}

      {/* NO TOP PADDING ON MAIN CONTENT */}
      <div style={{ paddingTop: 0 }}>
        <Outlet />
      </div>

      {/* Bottom Navigation */}
      {!hideBottomNav && (
        <nav className="customer-bottom-nav">
          <NavLink to="/order/home" className={({ isActive }) => `customer-nav-item ${isActive ? "active" : ""}`}>
            <Home size={22} />
            <span>Home</span>
          </NavLink>
          <NavLink to="/order/menu" className={({ isActive }) => `customer-nav-item ${isActive ? "active" : ""}`}>
            <MenuIcon size={22} />
            <span>Menu</span>
          </NavLink>
          <NavLink to="/order/cart" className={({ isActive }) => `customer-nav-item ${isActive ? "active" : ""}`}>
            <div style={{ position: "relative" }}>
              <ShoppingBag size={22} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </div>
            <span>Cart</span>
          </NavLink>
          <NavLink to="/order/profile" className={({ isActive }) => `customer-nav-item ${isActive ? "active" : ""}`}>
            <User size={22} />
            <span>Profile</span>
          </NavLink>
        </nav>
      )}
    </div>
  );
}

export default function CustomerLayout() {
  return (
    <CustomerAuthProvider>
      <CartProvider>
        <LayoutContent />
      </CartProvider>
    </CustomerAuthProvider>
  );
}