import { NavLink } from "react-router-dom";
import { navLinks } from "../constants/navLinks";
import { useAuth } from "../context/useAuth";
import "./Sidebar.css";

function Sidebar() {
  const { isAdmin } = useAuth();

  return (
    <aside className="sidebar">
      {navLinks.map((link) => (
        <NavLink key={link.path} to={link.path}>
          {link.label}
        </NavLink>
      ))}
      {isAdmin && <NavLink to="/admin/approvals">Approvals</NavLink>}
    </aside>
  );
}

export default Sidebar;