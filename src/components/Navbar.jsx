// src/components/Navbar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../styles/nav.css";

export default function Navbar() {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="logo">Bridge the Gap</div>
      <ul>
        <li className={location.pathname === "/studash" ? "active" : ""}>
          <Link to="/studash" className="navlink">
            <i className="fa fa-home" /> Home
          </Link>
        </li>
        <li className={location.pathname === "/matching" ? "active" : ""}>
          <Link to="/matching" className="navlink">
            <i className="fa fa-heart" /> Matching
          </Link>
        </li>
        <li className={location.pathname === "/message" ? "active" : ""}>
          <Link to="/message" className="navlink">
            <i className="fa fa-envelope" /> Messages
          </Link>
        </li>
        <li className={location.pathname === "/notification" ? "active" : ""}>
          <Link to="/notification" className="navlink">
            <i className="fa fa-bell" /> Notifications
          </Link>
        </li>
        <li className={location.pathname === "/profile" ? "active" : ""}>
          <Link to="/profile" className="navlink">
            <i className="fa fa-user" /> Profile
          </Link>
        </li>
        <li>
          <Link to="/logout" className="navlink">
            <i className="fa fa-sign-out-alt" /> Logout
          </Link>
        </li>
      </ul>
    </nav>
  );
}
