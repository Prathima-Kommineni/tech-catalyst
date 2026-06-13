import React, { useState, useEffect, useContext } from 'react';
import { notificationApi } from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const res = await notificationApi.get(`/user/${user.id}`);
            setNotifications(res.data);
            
            // Auto mark all as read when visiting the page
            if (res.data.some(n => !n.read)) {
                await notificationApi.put(`/user/${user.id}/read-all`);
            }
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        } finally {
            setLoading(false);
        }
    };

    const getIconForType = (type) => {
        switch (type) {
            case 'ORDER_CONFIRMED':
                return '✅';
            case 'ORDER_CANCELLED':
            case 'PAYMENT_FAILED':
                return '❌';
            case 'ORDER_READY':
            case 'ORDER_DELIVERED':
                return '🛵';
            case 'LOW_STOCK':
                return '⚠️';
            case 'OFFER':
                return '🏷️';
            default:
                return '🔔';
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 60) return `${diffMins} min ago`;
        
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours} hr ago`;
        
        return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };

    if (loading) {
        return (
            <div className="page loading-container">
                <div className="spinner"></div>
                <div className="loading-text">Loading alerts...</div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 className="page-title">Notifications</h2>
                    <p className="page-subtitle">Stay updated on your orders</p>
                </div>
                <button className="btn btn-ghost" onClick={fetchNotifications}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="23 4 23 10 17 10"></polyline>
                        <polyline points="1 20 1 14 7 14"></polyline>
                        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
                    </svg>
                    Refresh
                </button>
            </div>

            {notifications.length === 0 ? (
                <div className="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                        <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                    </svg>
                    <h3>All caught up!</h3>
                    <p>You have no notifications at the moment.</p>
                </div>
            ) : (
                <div style={{ maxWidth: '700px', margin: '0 auto' }}>
                    {notifications.map(notif => (
                        <div key={notif.id} className={`notification-item ${!notif.read ? 'unread' : ''}`}>
                            <div className="notification-icon">
                                {getIconForType(notif.type)}
                            </div>
                            <div className="notification-content">
                                <div className="notification-title">{notif.title}</div>
                                <div className="notification-message">{notif.message}</div>
                                <div className="notification-time">{formatDate(notif.createdAt)}</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Notifications;
