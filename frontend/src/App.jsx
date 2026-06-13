import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Notifications from './pages/Notifications';
import SupplierDashboard from './pages/SupplierDashboard';
import SupplierOrders from './pages/SupplierOrders';
import { AuthContext } from './context/AuthContext';

const App = () => {
    const { loading } = useContext(AuthContext);

    if (loading) {
        return (
            <div className="loading-container" style={{ height: '100vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="app-container">
            <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Protected Customer Routes */}
                <Route path="/" element={
                    <ProtectedRoute roles={['CUSTOMER']}>
                        <Navbar />
                        <Home />
                    </ProtectedRoute>
                } />
                <Route path="/cart" element={
                    <ProtectedRoute roles={['CUSTOMER']}>
                        <Navbar />
                        <Cart />
                    </ProtectedRoute>
                } />
                <Route path="/checkout/:orderId" element={
                    <ProtectedRoute roles={['CUSTOMER']}>
                        <Navbar />
                        <Checkout />
                    </ProtectedRoute>
                } />
                <Route path="/orders" element={
                    <ProtectedRoute roles={['CUSTOMER']}>
                        <Navbar />
                        <Orders />
                    </ProtectedRoute>
                } />
                <Route path="/notifications" element={
                    <ProtectedRoute roles={['CUSTOMER']}>
                        <Navbar />
                        <Notifications />
                    </ProtectedRoute>
                } />

                {/* Protected Supplier Routes */}
                <Route path="/supplier" element={
                    <ProtectedRoute roles={['SUPPLIER']}>
                        <Navbar />
                        <SupplierDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/supplier/orders" element={
                    <ProtectedRoute roles={['SUPPLIER']}>
                        <Navbar />
                        <SupplierOrders />
                    </ProtectedRoute>
                } />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </div>
    );
};

export default App;
