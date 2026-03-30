import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import "../Styles/Navbar.css";

function Navbar() {

  const navigate = useNavigate();
  const location = useLocation();

  const isReportsActive =
    location.pathname === "/sales-report" ||
    location.pathname === "/cancellation-report";

  return (

    <nav className="navbar">

      {/* Left Logo */}
      <div className="navbar-left">
        <img
          src="/logos/image.png"
          alt="WorldWings Logo"
          className="navbar-logo"
          onClick={() => navigate("/")}
        />
      </div>

      {/* Right Menu */}
      <div className="navbar-right">

        <Link
          to="/search"
          className={`nav-item ${location.pathname === "/search" ? "active" : ""}`}
        >
          ✈ Booking
        </Link>

        <Link
          to="/booking"
          className={`nav-item ${location.pathname === "/booking" ? "active" : ""}`}
        >
          📖 Booked History
        </Link>

        <Link
          to="/cancel"
          className={`nav-item ${location.pathname === "/cancel" ? "active" : ""}`}
        >
          ❌ Cancel
        </Link>

        {/* Reports Dropdown */}

        <div className={`nav-item dropdown ${isReportsActive ? "active" : ""}`}>

          📊 Reports

          <div className="dropdown-content">

            <Link to="/sales-report" className="dropdown-item">
              💰 Sales Report
            </Link>

            <Link to="/cancellation-report" className="dropdown-item">
              🚫 Cancellation Report
            </Link>

          </div>

        </div>

        <span
          className="nav-item logout"
          onClick={() => navigate("/")}
        >
          🔒 Logout
        </span>

      </div>

    </nav>
  );
}

export default Navbar;