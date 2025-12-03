import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
  // Check for the authentication token in localStorage
  const token = localStorage.getItem('token');

  // If the token exists, the user is authenticated.
  // Render the component that this PrivateRoute is protecting (the 'children').
  if (token) {
    return children;
  }

  // If no token is found, redirect the user to the login page.
  return <Navigate to="/login" />;
};

export default PrivateRoute;
