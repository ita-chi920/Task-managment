import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <aside className="sidebar">
      <Link to="/" className="workspace-brand">
        <span className="brand-mark">P</span>
        <span>ProjectHub</span>
      </Link>

      <div className="sidebar-section">
        <p className="sidebar-label">WORKSPACE</p>
        <nav className="sidebar-nav" aria-label="Workspace navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
            <span className="nav-icon" aria-hidden="true">▦</span>
            Dashboard
          </NavLink>
          <NavLink to="/tasks" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
            <span className="nav-icon" aria-hidden="true">✓</span>
            My tasks
          </NavLink>
          <NavLink to="/calendar" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
            <span className="nav-icon" aria-hidden="true">◷</span>
            Calendar
          </NavLink>
        </nav>
      </div>

      <div className="sidebar-note">
        <span className="note-sparkle">✦</span>
        <strong>One step at a time</strong>
        <p>Small wins add up to big progress.</p>
      </div>

      <div className="sidebar-account">
        <span className="user-avatar">
          {user?.name?.slice(0, 1).toUpperCase() || "U"}
        </span>
        <span className="account-name">{user?.name || "Your account"}</span>
        <button
          className="logout-button"
          type="button"
          onClick={logout}
          aria-label="Log out"
          title="Log out"
        >
          ↗
        </button>
      </div>
    </aside>
  );
};

export default Navbar;
