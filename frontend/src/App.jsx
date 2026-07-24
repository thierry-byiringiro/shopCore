import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import AdminDashboard from './pages/admin/AdminDashboard';

import POS from './pages/shop/POS';
import Inventory from './pages/shop/Inventory';
import Reports from './pages/shop/Reports';
import Settings from './pages/shared/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/admin" element={<AdminDashboard />} />

        <Route path="/shop/pos" element={<POS />} />
        <Route path="/shop/inventory" element={<Inventory />} />
        <Route path="/shop/reports" element={<Reports />} />
        <Route path="/shop/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}