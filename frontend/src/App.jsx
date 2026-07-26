import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import AdminDashboard from './pages/admin/AdminDashboard';

// Shop Pages
import ShopLayout from './components/layout/ShopLayout';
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

        {/* Shop Routes wrapped in the new Layout */}
        <Route path="/shop" element={<ShopLayout />}>
          {/* Redirect /shop directly to /shop/inventory */}
          <Route index element={<Navigate to="inventory" replace />} />
          <Route path="pos" element={<POS />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}