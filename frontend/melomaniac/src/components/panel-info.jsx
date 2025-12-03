import React, { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';

import Logo from "../assets/logo.png";
import Login from '../login';
import Signup from '../signup';
import '../App.css'; 

// A simple component for the purple panel content
const InfoPanelContent = () => (
  <div className="info-panel-content">
    <img src={Logo} alt="Melomaniac Logo" width={150} />
    <h2 className="tagline">When music meets poem</h2>
  </div>
);

const PanelInfo = () => {
  const [isLoginView, setIsLoginView] = useState(true);
  
  // Refs for GSAP to target
  const panelRef = useRef(null);
  const loginFormRef = useRef(null);
  const signupFormRef = useRef(null);

  // The animation logic
  useEffect(() => {
    const timeline = gsap.timeline();

    // Prevent initial animation on first load
    gsap.set(loginFormRef.current, { opacity: 1, display: 'flex' });
    gsap.set(signupFormRef.current, { opacity: 0, display: 'none' });


    if (!isLoginView) {
        // Animate TO the Signup view
      timeline
        .to(loginFormRef.current, { opacity: 0, duration: 0.4, ease: 'power2.inOut' })
        .set(loginFormRef.current, { display: 'none' })
        .to(panelRef.current, { x: '100%', duration: 0.6, ease: 'power2.inOut' }, "-=0.2")
        .set(signupFormRef.current, { display: 'flex' })
        .to(signupFormRef.current, { opacity: 1, duration: 0.4, ease: 'power2.inOut' });
    } else if (timeline.totalDuration() > 0) { // Only run return animation if it's not the first render
        // Animate TO the Login view
        timeline
        .to(signupFormRef.current, { opacity: 0, duration: 0.4, ease: 'power2.inOut' })
        .set(signupFormRef.current, { display: 'none' }) // Hide from DOM flow
        .to(panelRef.current, { x: '0%', duration: 0.6, ease: 'power2.inOut' }, "-=0.2")
        .set(loginFormRef.current, { display: 'flex' }) // Show before fading in
        .to(loginFormRef.current, { opacity: 1, duration: 0.4, ease: 'power2.inOut' });
    }
  }, [isLoginView]);

  const handleSignupSuccess = () => {
    // When signup is successful, toggle back to the login view
    setIsLoginView(true);
  };

  return (
    <div className="auth-container">
      {/* Forms Container */}
      <div className="forms-container">
        <div ref={loginFormRef} className="form-wrapper">
          <Login onToggle={() => setIsLoginView(false)} />
        </div>
        <div ref={signupFormRef} className="form-wrapper" >
          <Signup onToggle={() => setIsLoginView(true)} onSignupSuccess={handleSignupSuccess} />
        </div>
      </div>

      {/* Animated Purple Panel */}
      <div className="info-panel" ref={panelRef}>
        <InfoPanelContent />
      </div>
    </div>
  );
};

export default PanelInfo;
