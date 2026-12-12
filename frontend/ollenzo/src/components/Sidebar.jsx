import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { 
  LayoutDashboard, 
  LineChart, 
  Wallet, 
  Users, 
  Settings, 
  X,
  Package,
  Truck,
  Contact,
  Megaphone,
  PieChart,
  Utensils,
  LayoutGrid,
  ShoppingCart,
  ChefHat,
  ConciergeBell,
  ShieldCheck,
  Shield
} from "lucide-react";

export default function Sidebar({ isCollapsed, isMobileOpen, toggleMobile }) {
  const { user } = useAuth();

  const navItems = [
    { name: "Dashboard", path: "/", icon: <LayoutDashboard size={20} />, roles: ["owner", "manager"] },
    { name: "Insights", path: "/insights", icon: <LineChart size={20} />, roles: ["owner", "manager"] },
    { name: "Finance", path: "/finance", icon: <Wallet size={20} />, roles: ["owner"] },
    { name: "Inventory", path: "/inventory", icon: <Package size={20} />, roles: ["owner", "manager"] },
    { name: "Suppliers", path: "/suppliers", icon: <Truck size={20} />, roles: ["owner", "manager"] },
    { name: "CRM", path: "/crm", icon: <Contact size={20} />, roles: ["owner", "manager"] },
    { name: "Marketing", path: "/marketing", icon: <Megaphone size={20} />, roles: ["owner", "manager"] },
    { name: "Menu", path: "/menu", icon: <Utensils size={20} />, roles: ["owner", "manager"] },
    { name: "Tables", path: "/tables", icon: <LayoutGrid size={20} />, roles: ["owner", "manager"] },
    { name: "POS Terminal", path: "/pos", icon: <ShoppingCart size={20} />, roles: ["owner", "manager", "cashier"] },
    { name: "Kitchen Display", path: "/kitchen", icon: <ChefHat size={20} />, roles: ["owner", "manager", "kitchen"] },
    { name: "Waiter App", path: "/waiter", icon: <ConciergeBell size={20} />, roles: ["owner", "manager", "waiter"] },
    { name: "Manager Overview", path: "/manager", icon: <ShieldCheck size={20} />, roles: ["owner", "manager"] },
    { name: "Reports", path: "/reports", icon: <PieChart size={20} />, roles: ["owner", "manager"] },
    { name: "Employees", path: "/employees", icon: <Users size={20} />, roles: ["owner"] },
    { name: "Users", path: "/users", icon: <Shield size={20} />, roles: ["owner"] }, // <-- NEW
    { name: "Settings", path: "/settings", icon: <Settings size={20} />, roles: ["owner"] },
  ];

  // Filter links based on the user's role
  const filteredNavItems = navItems.filter(item => 
    user?.role === "owner" ? true : item.roles.includes(user?.role)
  );

  return (
    <aside className={`sidebar ${isCollapsed ? "collapsed" : ""} ${isMobileOpen ? "mobile-open" : ""}`}>
      {/* Fixed Logo Area */}
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <img 
            src="/ollenzo-logo.png" 
            alt="OLLENZO" 
            className="sidebar-logo-img"
          />
        </div>
        
        {/* Mobile Close Button */}
        <button className="mobile-close-btn" onClick={toggleMobile}>
          <X size={20} />
        </button>
      </div>
      
      {/* Scrollable Links Area */}
      <div className="sidebar-scroll-area">
        <nav className="sidebar-nav">
          {filteredNavItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
              onClick={() => { if (window.innerWidth < 768) toggleMobile(); }}
            >
              {item.icon}
              <span className="nav-text">{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
}