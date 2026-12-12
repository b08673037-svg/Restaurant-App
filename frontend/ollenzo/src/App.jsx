import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import RoleRoute from "./components/RoleRoute.jsx"; // <-- Import
import Layout from "./components/Layout.jsx";
import CustomerLayout from "./components/Customer/CustomerLayout.jsx";

// --- Admin Pages ---
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import Insights from "./pages/Insights.jsx";
import Finance from "./pages/Finance.jsx";
import Inventory from "./pages/Inventory.jsx";
import Suppliers from "./pages/Suppliers.jsx";
import Employees from "./pages/Employees.jsx";
import CRM from "./pages/CRM.jsx";
import Marketing from "./pages/Marketing.jsx";
import Reports from "./pages/Reports.jsx";
import Settings from "./pages/Settings.jsx";
import Menu from "./pages/Menu.jsx";
import Tables from "./pages/Tables.jsx";
import ManagerDashboard from "./pages/ManagerDashboard.jsx";

// --- Operational Apps ---
import POS from "./pages/POS.jsx";
import Kitchen from "./pages/Kitchen.jsx";
import Waiter from "./pages/Waiter.jsx";

// --- Customer Pages ---
import CustomerWelcome from "./pages/Customer/Welcome.jsx";
import CustomerHome from "./pages/Customer/Home.jsx";
import CustomerMenu from "./pages/Customer/Menu.jsx";
import ProductDetail from "./pages/Customer/ProductDetail.jsx";
import CustomerCart from "./pages/Customer/Cart.jsx";
import CustomerLogin from "./pages/Customer/Login.jsx";
import CustomerRegister from "./pages/Customer/Register.jsx";
import CustomerProfile from "./pages/Customer/Profile.jsx";
import CustomerOrders from "./pages/Customer/Orders.jsx";
import CustomerTrack from "./pages/Customer/Track.jsx";
import CustomerAddresses from "./pages/Customer/Addresses.jsx";
import CustomerSupport from "./pages/Customer/Support.jsx";
import Users from "./pages/Users.jsx";

export default function App() {
  return (
    <Routes>
      {/* =========================================
          PUBLIC ROUTES
          ========================================= */}
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* Customer App (No Auth Required) */}
      <Route path="/order" element={<CustomerLayout />}>
        <Route index element={<CustomerWelcome />} />
        <Route path="home" element={<CustomerHome />} />
        <Route path="menu" element={<CustomerMenu />} />
        <Route path="product/:id" element={<ProductDetail />} />
        <Route path="cart" element={<CustomerCart />} />
        <Route path="login" element={<CustomerLogin />} />
        <Route path="register" element={<CustomerRegister />} />
        <Route path="profile" element={<CustomerProfile />} />
        <Route path="orders" element={<CustomerOrders />} />
        <Route path="track/:id" element={<CustomerTrack />} />
        <Route path="addresses" element={<CustomerAddresses />} />
        <Route path="support" element={<CustomerSupport />} />
      </Route>

      {/* =========================================
          STAFF ROUTES (Login Required)
          ========================================= */}
      <Route element={<ProtectedRoute />}>
        
        {/* Kitchen Only */}
        <Route element={<RoleRoute allowedRoles={["owner", "manager", "kitchen"]} />}>
          <Route path="/kitchen" element={<Kitchen />} />
        </Route>

        {/* Waiter Only */}
        <Route element={<RoleRoute allowedRoles={["owner", "manager", "waiter"]} />}>
          <Route path="/waiter" element={<Waiter />} />
        </Route>

        {/* POS (Cashier, Manager, Owner) */}
        <Route element={<RoleRoute allowedRoles={["owner", "manager", "cashier"]} />}>
          <Route path="/pos" element={<POS />} />
        </Route>

        {/* Owner/Manager Dashboards (With Sidebar) */}
        <Route element={<RoleRoute allowedRoles={["owner", "manager"]} />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/finance" element={<Finance />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/suppliers" element={<Suppliers />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/crm" element={<CRM />} />
            <Route path="/marketing" element={<Marketing />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/tables" element={<Tables />} />
            <Route path="/manager" element={<ManagerDashboard />} />
            <Route path="/users" element={<Users />} />
          </Route>
        </Route>

      </Route>
    </Routes>
  );
}