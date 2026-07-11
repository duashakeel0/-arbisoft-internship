import { NavLink, useNavigate } from "react-router-dom";
import { navLinks } from "../constants/navLinks";
import { useAuth } from "../context/useAuth";
import "./Navbar.css";

function Navbar() {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="logo">
        🎓 <h2>CampusHub</h2>
      </div>

      <nav>
        {navLinks.map((link) => (
          <NavLink key={link.path} to={link.path}>
            {link.label}
          </NavLink>
        ))}
        {isAdmin && <NavLink to="/admin/approvals">Approvals</NavLink>}
      </nav>

      <div className="auth-actions">
        {isAuthenticated ? (
          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;