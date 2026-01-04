import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const PrivateRoutes = () => {
    const token = localStorage.getItem('token');

    // Additional check: You could verifying the token with the backend here if needed
    // But for basic route protection, existence check is the first step.
    // The backend APIs should return 401/403 if the token is invalid/expired in DB.

    return token ? <Outlet /> : <Navigate to="/" />;
};

export default PrivateRoutes;
