// src/components/Navbar.jsx
import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHome,
  faPlus,
  faMagnifyingGlass,
  faArrowRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";
import "../App.css";
import Logo from "../assets/logo.png";
import { Link, useNavigate } from "react-router-dom";

const Navbar = ({ onSearchClick }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Remove token
    localStorage.removeItem("token");

    // Redirect to login page
    navigate("/");
  };

  return (
    <div className="navbar-container">
      {/* Upper Section */}
      <div className="navbar-upper-side">
        <Link to="/home">
          <img src={Logo} className="logo" alt="Melomaniac logo"  />
        </Link>
        <h1>Melomaniac</h1>
      </div>

      {/* Bottom Section */}
      <div className="navbar-below-side">
        <Link to="/home" className="navbar-item">
          <FontAwesomeIcon icon={faHome} className="home-icon" />
          <p>Home</p>
        </Link>

        <Link to="/home/new" className="navbar-item">
          <FontAwesomeIcon icon={faPlus} className="new-icon" />
          <p>New Notes</p>
        </Link>

        <div
          className="navbar-item"
          onClick={onSearchClick}
          style={{ cursor: "pointer" }}
        >
          <FontAwesomeIcon icon={faMagnifyingGlass} className="search-icon" />
          <p>Search</p>
        </div>

        <div
          className="navbar-item"
          onClick={handleLogout}
          style={{ cursor: "pointer"}}
        >
          <FontAwesomeIcon
            icon={faArrowRightFromBracket}
            className="logout-icon"
          />
          <p>Log Out</p>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
