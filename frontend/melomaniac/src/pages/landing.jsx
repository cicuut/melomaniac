import React from "react";
import Logo from "../assets/logo.png";
import "../App.css";
import LiquidEther from "../components/liquideather";

import { useNavigate } from "react-router-dom";
const Landing = () => {
  const navigate = useNavigate();

  const handleLogin = () => {
    navigate("/login"); 
  };

  const handleSignup = () => {
    navigate("/signup"); 
  }
  return (
    <>
      <div
        style={{
          position: "fixed", // 🔄 changed from absolute to fixed
          top: 0,
          left: 0,
          width: "100%",
          height: "100vh", // 🆗 fills the whole screen height
          zIndex: 0,
        }}
      >
        <div style={{ width: "100%", height: "100%", position: "relative" }}>
          <LiquidEther
            colors={["#6400b1ff", "#7f81f8", "#e0e0e0ff"]}
            mouseForce={20}
            cursorSize={100}
            isViscous={false}
            viscous={30}
            iterationsViscous={32}
            iterationsPoisson={32}
            resolution={0.5}
            isBounce={false}
            autoDemo={true}
            autoSpeed={0.5}
            autoIntensity={2.2}
            takeoverDuration={0.25}
            autoResumeDelay={3000}
            autoRampDuration={0.6}
          />
        </div>
      </div>
      <div className="landing-container">
        <div className="landing-container-title">
          <img src={Logo} className="logo" alt="Melomaniac logo" width={150}/>
          <div className="landing-container-text">
          <h1>MeloManiac</h1>
          <h3 className="tagline">When music meets poem</h3>
          </div>
        </div>

        <div className="landing-container-button">
          <button className="login-button" onClick={handleLogin}>
            Login
          </button>
          <button className="signup-button" onClick={handleSignup}>Create an Account</button>
        </div>
      </div>
    </>
  );
};

export default Landing;
