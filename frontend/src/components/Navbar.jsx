import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";
import icon from "../assets/icon1.jpg"; // ✅ App icon

export default function Navbar() {
  const navigate = useNavigate();

  const [clicked, setClicked] = useState(false);
  const [arrowMove, setArrowMove] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleButtonClick = () => {
    setArrowMove(true);
    setClicked(true);

    setTimeout(() => {
      navigate("/register");
      setArrowMove(false);
      setClicked(false);
    }, 600);
  };

  const handleMouseEnter = (e) => {
    const underline = e.currentTarget.querySelector(".underline");
    if (underline) {
      underline.style.transform = "scaleX(1)";
      underline.style.transformOrigin = "left";
    }
  };

  const handleMouseLeave = (e) => {
    const underline = e.currentTarget.querySelector(".underline");
    if (underline) {
      underline.style.transform = "scaleX(0)";
      underline.style.transformOrigin = "right";
    }
  };

  return (
    <>
      <nav className="navbar">
        {/* LEFT – Logo */}
        <div className="navbar-title" onClick={() => navigate("/")}>
          <img src={icon} alt="PredictaCare Icon" className="navbar-icon" />
          PredictaCare
        </div>

        {/* RIGHT – Menu */}
        <div className="navbar-menu">
          {[
            { name: "Home", path: "/" },
            { name: "About Us", path: "/aboutus" },
            { name: "Login", path: "/login" },
            { name: "Demo", path: "/demo" },
            { name: "Contact Us", path: "/contactus" },
          ].map((item) => (
            <span
              key={item.name}
              className="navbar-link"
              onClick={() => navigate(item.path)}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              {item.name}
              <span className="underline"></span>
            </span>
          ))}

          {/* CTA Button */}
          <button
            className={`navbar-btn ${clicked ? "clicked" : ""} ${
              hovered ? "hovered" : ""
            }`}
            onClick={handleButtonClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            Get Started
            <span className={`arrow ${arrowMove ? "arrow-move" : ""}`}>
              →
            </span>
          </button>
        </div>
      </nav>

      {/* Spacer to prevent content overlap */}
      <div className="navbar-spacer"></div>
    </>
  );
}
