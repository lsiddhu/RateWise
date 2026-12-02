import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  BarChart3,
  CirclePlus,
  Store,
  Users,
  Compass,
  Star,
  UserRound,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
const nav = {
  ADMIN: [
    { to: "/admin", label: "Overview", icon: BarChart3 },
    { to: "/users", label: "People", icon: Users },
    { to: "/stores", label: "Stores", icon: Store },
  ],
  USER: [
    { to: "/explore", label: "Explore stores", icon: Compass },
    { to: "/ratings", label: "My ratings", icon: Star },
  ],
  STORE_OWNER: [
    { to: "/owner", label: "Store overview", icon: BarChart3 },
    { to: "/stores", label: "My stores", icon: Store },
    { to: "/owner/stores/new", label: "Add a shop", icon: CirclePlus },
  ],
};
export default function Shell() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const go = useNavigate();
  const links = nav[user.role] || [];
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Star size={18} fill="currentColor" />
          </div>
          <span>ratewise</span>
          <button className="mobile-close" onClick={() => setOpen(false)}>
            <X size={20} />
          </button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <Icon size={18} />
              <span>{label}</span>
              {to === "/explore" && <span className="nav-dot" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <span className="help-spark">✦</span>
            <strong>Need a hand?</strong>
            <p>Your store insights are always one click away.</p>
          </div>
          <NavLink to="/profile" className="nav-link">
            <UserRound size={18} />
            <span>My profile</span>
          </NavLink>
          <button
            className="nav-link logout"
            onClick={async () => {
              await logout();
              go("/login");
            }}
          >
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
      {open && (
        <button
          className="scrim"
          onClick={() => setOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <main className="main-area">
        <header className="topbar">
          <button className="menu-button" onClick={() => setOpen(true)}>
            <Menu size={21} />
          </button>
          <div className="crumb">
            <span>Workspace</span>
            <span className="crumb-slash">/</span>
            <strong>
              {links.find((n) => location.pathname === n.to)?.label || "Profile"}
            </strong>
          </div>
          <div className="top-right">
            <span className="top-date">Your store intelligence, at a glance</span>
            <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
            <div className="user-identity">
              <b>{user.name}</b>
              <span>{user.role.replace("_", " ").toLowerCase()}</span>
            </div>
            <ChevronDown size={15} color="#98a1b2" />
          </div>
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
