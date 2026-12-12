import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";
import "./Layout.css";

export default function Layout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const toggleSidebar = () => setIsCollapsed(!isCollapsed);
  const toggleMobile = () => setIsMobileOpen(!isMobileOpen);

  return (
    <div className="app-container">
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div className="mobile-overlay" onClick={toggleMobile}></div>
      )}

      <Sidebar 
        isCollapsed={isCollapsed} 
        isMobileOpen={isMobileOpen} 
        toggleMobile={toggleMobile} 
      />
      
      <div className="main-wrapper">
        <Topbar 
          toggleSidebar={toggleSidebar} 
          toggleMobile={toggleMobile} 
        />
        <main className="content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}