import React, { useState, useEffect } from 'react';
import { orderApi } from '../services/api';

const SupplierOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');

    useEffect(() => {
        fetchOrders();
        // Poll every 10 seconds for new orders
        const interval = setInterval(fetchOrders, 10000);
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await orderApi.get('');
            // Filter out payment pending to keep queue clean, or show them if requested
            setOrders(res.data);
        } catch (error) {
            console.error('Failed to fetch order queue', error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            await orderApi.put(`/${orderId}/status?status=${newStatus}`);
            fetchOrders(); // Refresh queue
        } catch (error) {
            alert('Failed to update order status');
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    };

    // Filter orders based on selected tab
    const displayOrders = orders.filter(o => {
        if (filter === 'ALL') return o.status !== 'DELIVERED' && o.status !== 'CANCELLED';
        if (filter === 'NEW') return o.status === 'CONFIRMED' || o.status === 'PLACED';
        if (filter === 'PREPARING') return o.status === 'PREPARING';
        if (filter === 'READY') return o.status === 'READY';
        return true;
    });

    if (loading && orders.length === 0) {
        return (
            <div className="page loading-container">
                <div className="spinner"></div>
                <div className="loading-text">Loading order queue...</div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 className="page-title">Live Order Queue</h2>
                    <p className="page-subtitle">Manage and fulfill customer orders</p>
                </div>
                <button className="btn btn-secondary" onClick={fetchOrders}>
                    Refresh Queue
                </button>
            </div>

            <div className="dashboard-tabs">
                <button 
                    className={`dashboard-tab ${filter === 'ALL' ? 'active' : ''}`}
                    onClick={() => setFilter('ALL')}
                >
                    All Active ({orders.filter(o => !['DELIVERED', 'CANCELLED', 'PAYMENT_PENDING'].includes(o.status)).length})
                </button>
                <button 
                    className={`dashboard-tab ${filter === 'NEW' ? 'active' : ''}`}
                    onClick={() => setFilter('NEW')}
                >
                    New ({orders.filter(o => ['CONFIRMED', 'PLACED'].includes(o.status)).length})
                </button>
                <button 
                    className={`dashboard-tab ${filter === 'PREPARING' ? 'active' : ''}`}
                    onClick={() => setFilter('PREPARING')}
                >
                    Preparing ({orders.filter(o => o.status === 'PREPARING').length})
                </button>
                <button 
                    className={`dashboard-tab ${filter === 'READY' ? 'active' : ''}`}
                    onClick={() => setFilter('READY')}
                >
                    Ready ({orders.filter(o => o.status === 'READY').length})
                </button>
            </div>

            {displayOrders.length === 0 ? (
                <div className="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    <h3>Queue is empty</h3>
                    <p>No orders in this category currently.</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {displayOrders.map(order => (
                        <div key={order.id} className="card" style={{ borderTop: `4px solid ${order.status === 'READY' ? '#16A34A' : 'var(--red-500)'}` }}>
                            <div className="card-body">
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--gray-100)' }}>
                                    <div>
                                        <div style={{ fontSize: '1.1rem', fontWeight: '800' }}>Order #{order.id}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>{formatDate(order.createdAt)}</div>
                                    </div>
                                    <div className={`order-status ${order.status.toLowerCase()}`}>
                                        {order.status}
                                    </div>
                                </div>

                                <ul className="order-items-list" style={{ marginBottom: '1rem' }}>
                                    {order.items.map((item, idx) => (
                                        <li key={idx} style={{ padding: '0.2rem 0' }}>
                                            <span style={{ fontWeight: '600' }}>{item.quantity}x</span> {item.productName}
                                        </li>
                                    ))}
                                </ul>

                                {order.deliveryAddress && (
                                    <div style={{ marginBottom: '1.5rem', padding: '0.75rem', background: 'var(--gray-50)', borderRadius: '6px', fontSize: '0.85rem' }}>
                                        <div style={{ fontWeight: '700', marginBottom: '0.25rem', color: 'var(--gray-600)' }}>Delivery Address:</div>
                                        <div style={{ lineHeight: '1.4' }}>{order.deliveryAddress}</div>
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    {['CONFIRMED', 'PLACED'].includes(order.status) && (
                                        <button 
                                            className="btn btn-primary btn-full"
                                            onClick={() => handleUpdateStatus(order.id, 'PREPARING')}
                                        >
                                            Start Preparing
                                        </button>
                                    )}
                                    {order.status === 'PREPARING' && (
                                        <button 
                                            className="btn btn-primary btn-full"
                                            onClick={() => handleUpdateStatus(order.id, 'READY')}
                                            style={{ background: '#16A34A' }}
                                        >
                                            Mark as Ready
                                        </button>
                                    )}
                                    {order.status === 'READY' && (
                                        <button 
                                            className="btn btn-secondary btn-full"
                                            onClick={() => handleUpdateStatus(order.id, 'DELIVERED')}
                                        >
                                            Mark Delivered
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

export default SupplierOrders;
