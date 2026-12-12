import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function RoleRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{ padding: 50, textAlign: "center" }}>Loading...</div>;
  }

  // If not logged in, go to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If logged in but doesn't have the right role, redirect to their default dashboard
  if (!allowedRoles.includes(user.role)) {
    if (user.role === "kitchen") return <Navigate to="/kitchen" replace />;
    if (user.role === "waiter") return <Navigate to="/waiter" replace />;
    if (user.role === "cashier") return <Navigate to="/pos" replace />;
    return <Navigate to="/" replace />; // Fallback to Owner Dashboard
  }

  return <Outlet />;
}