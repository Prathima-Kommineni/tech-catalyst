import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { cartItems } = useContext(CartContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <nav className="navbar">
            <Link to={user?.role === 'SUPPLIER' ? '/supplier' : '/'} className="navbar-brand">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                    <path d="M7 2v20" />
                    <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
                </svg>
                ABC Food Zone
            </Link>

            <div className="navbar-links">
                {user ? (
                    <>
                        {user.role === 'CUSTOMER' && (
                            <>
                                <Link to="/" className={`nav-link ${isActive('/')}`}>
                                    <span>Menu</span>
                                </Link>
                                <Link to="/orders" className={`nav-link ${isActive('/orders')}`}>
                                    <span>Orders</span>
                                </Link>
                                <Link to="/notifications" className={`nav-link ${isActive('/notifications')}`}>
                                    <span>Alerts</span>
                                </Link>
                                <Link to="/cart" className={`nav-link ${isActive('/cart')}`}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <circle cx="9" cy="21" r="1"></circle>
                                        <circle cx="20" cy="21" r="1"></circle>
                                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                                    </svg>
                                    <span>Cart</span>
                                    {cartItems.length > 0 && (
                                        <div className="badge">{cartItems.reduce((sum, item) => sum + item.quantity, 0)}</div>
                                    )}
                                </Link>
                            </>
                        )}

                        {user.role === 'SUPPLIER' && (
                            <>
                                <Link to="/supplier" className={`nav-link ${isActive('/supplier')}`}>
                                    <span>Dashboard</span>
                                </Link>
                                <Link to="/supplier/orders" className={`nav-link ${isActive('/supplier/orders')}`}>
                                    <span>Order Queue</span>
                                </Link>
                            </>
                        )}

                        <div className="nav-user" style={{ marginLeft: '1rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                                <span className="nav-user-name">{user.fullName}</span>
                                <span className="nav-user-role">{user.role}</span>
                            </div>
                            <button onClick={handleLogout} className="btn-ghost" style={{ padding: '0.25rem', marginLeft: '0.5rem' }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                                    <polyline points="16 17 21 12 16 7"></polyline>
                                    <line x1="21" y1="12" x2="9" y2="12"></line>
                                </svg>
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="btn btn-ghost">Login</Link>
                        <Link to="/register" className="btn btn-primary">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
