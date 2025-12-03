// src/Layout.jsx

import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './components/navbar'; // Adjust path if needed
import SearchNotes from "./components/search-notes";
import './App.css'; // Your main CSS file

const Layout = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  return (
    <div className="layout">
      {/* This left-side and Navbar will now be on EVERY page */}
      <div className="left-side">
    
        <Navbar onSearchClick={() => setIsSearchOpen(true)} />
      </div>
      <div className="right-side">
      <Outlet />
      {isSearchOpen && (
        <SearchNotes onClose={() => setIsSearchOpen(false)} />
      )}
      </div>
    </div>
  );
};

export default Layout;