import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import {
  LayoutDashboard, CalendarDays, Briefcase,
  MessageCircle, Sprout, User, Settings,
  HelpCircle, Shield, Users, BarChart3,
  Trash2, PanelLeftClose, PanelLeftOpen,
  ChevronRight,
} from "lucide-react";
import WasteZeroLogo from "../components/WasteZeroLogo";
import "../styles/Sidebar.css";

function Sidebar() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));
  const role = user?.role;
  const name = user?.name;

  const menuItem = (path, icon, label) => {
    const active = location.pathname === path;
    return (
      <Link
        key={path}
        to={path}
        className={`sidebar-link ${active ? "active" : ""}`}
        title={collapsed ? label : ""}
      >
        <span className="sidebar-icon">{icon}</span>
        {!collapsed && <span className="sidebar-label">{label}</span>}
        {!collapsed && active && <ChevronRight size={14} className="sidebar-arrow" />}
      </Link>
    );
  };

  return (
    <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>

      {/* ── BRAND ── */}
      <div className="sidebar-brand">
        <WasteZeroLogo size={36} />
        {!collapsed && <h2>Waste<span>Zero</span></h2>}
        <button
          className="collapse-btn"
          onClick={() => setCollapsed(c => !c)}
          title={collapsed ? "Expand" : "Collapse"}
        >
          {collapsed
            ? <PanelLeftOpen  size={16} />
            : <PanelLeftClose size={16} />
          }
        </button>
      </div>

      {/* ── USER CARD ── */}
      <div className="user-card">
        <div className="user-avatar">
          {name ? name.charAt(0).toUpperCase() : "U"}
        </div>
        {!collapsed && (
          <div className="user-info">
            <h3>{name || "User"}</h3>
            <span className={`role-badge role-${role}`}>
              {role?.toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* ── NAV ── */}
      <nav className="sidebar-nav">

        {/* VOLUNTEER */}
        {role === "volunteer" && (
          <>
            {!collapsed && <p className="menu-title">Main Menu</p>}
            {menuItem("/volunteer-dashboard", <LayoutDashboard size={18} />, "Dashboard")}
            {menuItem("/schedule",            <CalendarDays    size={18} />, "Schedule Pickup")}
            {menuItem("/opportunities",       <Briefcase       size={18} />, "Opportunities")}
            {menuItem("/messages",            <MessageCircle   size={18} />, "Chat")}
            {menuItem("/impact",              <Sprout          size={18} />, "Waste Statistics")}
          </>
        )}

        {/* NGO */}
        {role === "ngo" && (
          <>
            {!collapsed && <p className="menu-title">Main Menu</p>}
            {menuItem("/ngo-dashboard",      <LayoutDashboard size={18} />, "Dashboard")}
            {menuItem("/create-opportunity", <Briefcase       size={18} />, "Create Opportunity")}
            {menuItem("/opportunities",      <Briefcase       size={18} />, "Manage Opportunities")}
            {menuItem("/applications",       <Users           size={18} />, "Applications")}
            {menuItem("/messages",           <MessageCircle   size={18} />, "Chat")}
          </>
        )}

        {/* ADMIN */}
        {role === "admin" && (
          <>
            {!collapsed && <p className="menu-title">Main Menu</p>}
            {menuItem("/admin-dashboard",  <LayoutDashboard size={18} />, "Dashboard")}
            {menuItem("/platform-opportunities", <Briefcase size={18} />, "Opportunities")}
            {menuItem("/users",            <Users           size={18} />, "Monitor Users")}
            {menuItem("/reports",          <BarChart3       size={18} />, "Reports & Analytics")}
            {menuItem("/moderation",       <Trash2          size={18} />, "Remove Bad Posts")}
            {menuItem("/platform-health",  <Shield          size={18} />, "Platform Control")}
          </>
        )}

        {!collapsed && <p className="menu-title">Account</p>}
        {menuItem("/profile",  <User       size={18} />, "My Profile")}
        {menuItem("/settings", <Settings   size={18} />, "Settings")}
        {menuItem("/support",  <HelpCircle size={18} />, "Help & Support")}

      </nav>

    </div>
  );
}

export default Sidebar;