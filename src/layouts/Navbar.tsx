import { NavLink } from "react-router-dom";
import { navLinks } from "../constants/navLinks";
import "./Navbar.css";

function Navbar() {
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
      </nav>
    </header>
  );
}

export default Navbar;