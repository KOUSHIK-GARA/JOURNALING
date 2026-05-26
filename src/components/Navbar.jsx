import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const SECTIONS = [
  { to: "/", label: "Home" },
  { to: "/professional", label: "Profession" },
  { to: "/films", label: "Films" },
  { to: "/food", label: "Food" },
  { to: "/places", label: "Places" },
  { to: "/grooming", label: "Grooming" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand" onClick={() => setOpen(false)}>
        K
      </Link>
      <button type="button" className="navbar-toggle" aria-label="Menu" onClick={() => setOpen(!open)}>
        <span className={open ? "open" : ""} />
        <span className={open ? "open" : ""} />
        <span className={open ? "open" : ""} />
      </button>
      <ul className={`navbar-links ${open ? "open" : ""}`}>
        {SECTIONS.map(({ to, label }) => (
          <li key={to}>
            <NavLink to={to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setOpen(false)}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
