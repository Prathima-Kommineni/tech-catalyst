import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { orderApi } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);
    const { clearCart, addToCart } = useContext(CartContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [toastMessage, setToastMessage] = useState(location.state?.successMessage || '');

    useEffect(() => {
        if (toastMessage) {
            // Clear the router state so refresh doesn't show toast again
            window.history.replaceState({}, document.title);
            setTimeout(() => setToastMessage(''), 5000);
        }
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await orderApi.get(`/user/${user.id}`);
            setOrders(res.data);
        } catch (error) {
            console.error('Failed to fetch orders', error);
        } finally {
            setLoading(false);
        }
    };

    const handleReorder = async (orderId) => {
        try {
            const res = await orderApi.post(`/${orderId}/reorder`);
            // We got a new PAYMENT_PENDING order
            navigate(`/checkout/${res.data.id}`);
        } catch (error) {
            console.error('Failed to reorder', error);
            setToastMessage('Failed to create reorder');
        }
    };

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        return new Date(dateString).toLocaleDateString('en-IN', options);
    };

    if (loading) {
        return (
            <div className="page loading-container">
                <div className="spinner"></div>
                <div className="loading-text">Loading orders...</div>
            </div>
        );
    }

    return (
        <div className="page">
            {toastMessage && (
                <div className="toast-container">
                    <div className={`toast ${toastMessage.includes('Failed') ? 'error' : 'success'}`}>
                        <span className="toast-message">{toastMessage}</span>
                    </div>
                </div>
            )}

            <div className="page-header">
                <h2 className="page-title">Order History</h2>
                <p className="page-subtitle">View and re-order your past purchases</p>
            </div>

            {orders.length === 0 ? (
                <div className="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="4" width="20" height="16" rx="2" ry="2"></rect>
                        <path d="M6 8h12"></path>
                        <path d="M6 12h12"></path>
                        <path d="M6 16h6"></path>
                    </svg>
                    <h3>No orders yet</h3>
                    <p>You haven't placed any orders. Start exploring our menu!</p>
                    <button className="btn btn-primary" onClick={() => navigate('/')} style={{ marginTop: '1rem' }}>Browse Menu</button>
                </div>
            ) : (
                <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                    {orders.map(order => (
                        <div key={order.id} className="order-card">
                            <div className="order-card-header">
                                <div>
                                    <div className="order-id">Order #{order.id}</div>
                                    <div className="order-date">{formatDate(order.createdAt)}</div>
                                </div>
                                <div className={`order-status ${order.status.toLowerCase()}`}>
                                    {order.status.replace('_', ' ')}
                                </div>
                            </div>
                            
                            <div className="order-card-body">
                                <ul className="order-items-list">
                                    {order.items.map((item, idx) => (
                                        <li key={idx}>
                                            <span>{item.quantity}x {item.productName}</span>
                                            <span>₹{item.subtotal.toFixed(2)}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            
                            <div className="order-card-footer">
                                <div className="order-total">
                                    Total: ₹{order.finalAmount.toFixed(2)}
                                </div>
                                
                                <div style={{ display: 'flex', gap: '0.75rem' }}>
                                    {order.status === 'PAYMENT_PENDING' ? (
                                        <button 
                                            className="btn btn-primary btn-sm"
                                            onClick={() => navigate(`/checkout/${order.id}`)}
                                        >
                                            Complete Payment
                                        </button>
                                    ) : (
                                        <button 
                                            className="btn btn-secondary btn-sm"
                                            onClick={() => handleReorder(order.id)}
                                        >
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="1 4 1 10 7 10"></polyline>
                                                <polyline points="23 20 23 14 17 14"></polyline>
                                                <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 0 1 3.51 15"></path>
                                            </svg>
                                            Reorder
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Orders;
