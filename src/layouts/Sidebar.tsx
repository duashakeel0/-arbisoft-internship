import { NavLink } from "react-router-dom";
import { navLinks } from "../constants/navLinks";
import "./Sidebar.css";

function Sidebar() {
  return (
    <aside className="sidebar">
      {navLinks.map((link) => (
        <NavLink key={link.path} to={link.path}>
          {link.label}
        </NavLink>
      ))}
    </aside>
  );
}

export default Sidebar;