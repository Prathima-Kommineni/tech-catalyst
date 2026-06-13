import React, { useContext, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import { orderApi } from '../services/api';

const Cart = () => {
    const { cartItems, removeFromCart, updateQuantity, clearCart, getCartTotal, offer, applyOffer, removeOffer, getDiscountAmount, getFinalAmount } = useContext(CartContext);
    const { user } = useContext(AuthContext);
    const [offerCode, setOfferCode] = useState('');
    const [offerError, setOfferError] = useState('');
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const navigate = useNavigate();

    // In a real app, we'd fetch this from backend or validate via API
    // For the hackathon, we can do simple frontend validation or a basic API check
    const mockOffers = {
        'WELCOME10': { code: 'WELCOME10', description: '10% off on first order', discountType: 'PERCENTAGE', discountValue: 10, minOrderAmount: 100, maxDiscount: 50 },
        'FLAT50': { code: 'FLAT50', description: 'Flat ₹50 off on ₹300+', discountType: 'FLAT', discountValue: 50, minOrderAmount: 300 },
        'WEEKEND20': { code: 'WEEKEND20', description: '20% Weekend Special', discountType: 'PERCENTAGE', discountValue: 20, minOrderAmount: 200, maxDiscount: 100 }
    };

    const handleApplyOffer = (e) => {
        e.preventDefault();
        setOfferError('');

        const code = offerCode.trim().toUpperCase();
        if (!code) return;

        const validOffer = mockOffers[code];
        if (!validOffer) {
            setOfferError('Invalid offer code');
            return;
        }

        if (getCartTotal() < validOffer.minOrderAmount) {
            setOfferError(`Minimum order amount is ₹${validOffer.minOrderAmount} for this offer`);
            return;
        }

        applyOffer(validOffer);
        setOfferCode('');
    };

    const handlePlaceOrder = async () => {
        if (cartItems.length === 0) return;
        setIsPlacingOrder(true);
        try {
            const orderRequest = {
                userId: user.id || user.userId,
                offerCode: offer ? offer.code : null,
                deliveryAddress: deliveryAddress,
                items: cartItems.map(item => ({
                    productId: item.productId || item.id,
                    productName: item.productName || item.name,
                    quantity: item.quantity,
                    price: item.price
                }))
            };

            const response = await orderApi.post('', orderRequest);
            
            // Do not clear cart yet, wait for payment
            // Or clear cart and go to payment. Let's clear cart since order is placed.
            clearCart();
            navigate(`/checkout/${response.data.id}`);
        } catch (error) {
            console.error('Failed to place order', error);
            const errorData = error.response?.data;
            const errorMsg = errorData ? (errorData.message || JSON.stringify(errorData)) : error.message;
            alert(`Failed to place order: ${errorMsg}`);
        } finally {
            setIsPlacingOrder(false);
            setShowAddressModal(false);
        }
    };

    const proceedToPaymentClick = () => {
        if (cartItems.length === 0) return;
        setShowAddressModal(true);
    };

    if (cartItems.length === 0) {
        return (
            <div className="page">
                <div className="page-header">
                    <h2 className="page-title">Your Cart</h2>
                </div>
                <div className="empty-state">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="9" cy="21" r="1"></circle>
                        <circle cx="20" cy="21" r="1"></circle>
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                    </svg>
                    <h3>Your cart is empty</h3>
                    <p>Looks like you haven't added anything to your cart yet.</p>
                    <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Browse Menu</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="page-header">
                <h2 className="page-title">Your Cart</h2>
                <p className="page-subtitle">Review your items before checkout</p>
            </div>

            <div className="cart-container">
                <div className="cart-items">
                    {cartItems.map(item => (
                        <div key={item.productId || item.id} className="cart-item">
                            <img src={item.imageUrl || 'https://via.placeholder.com/100?text=Food'} alt={item.productName || item.name} className="cart-item-img" />
                            <div className="cart-item-info">
                                <div className="cart-item-name">{item.productName || item.name}</div>
                                <div className="cart-item-price">₹{item.price.toFixed(2)}</div>
                                
                                <div className="cart-item-actions">
                                    <div className="qty-selector">
                                        <button className="qty-btn" onClick={() => updateQuantity(item.productId || item.id, item.quantity - 1)}>-</button>
                                        <div className="qty-value">{item.quantity}</div>
                                        <button className="qty-btn" onClick={() => updateQuantity(item.productId || item.id, item.quantity + 1)}>+</button>
                                    </div>
                                    
                                    <button className="cart-item-remove" onClick={() => removeFromCart(item.productId || item.id)}>
                                        Remove
                                    </button>
                                </div>
                            </div>
                            <div className="cart-item-subtotal">
                                ₹{(item.price * item.quantity).toFixed(2)}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="cart-summary">
                    <h3 className="cart-summary-title">Order Summary</h3>
                    
                    <div className="cart-summary-row">
                        <span>Items Total</span>
                        <span>₹{getCartTotal().toFixed(2)}</span>
                    </div>

                    {!offer ? (
                        <form onSubmit={handleApplyOffer}>
                            <div className="offer-input-group">
                                <input 
                                    type="text" 
                                    placeholder="Enter coupon code" 
                                    value={offerCode}
                                    onChange={(e) => setOfferCode(e.target.value)}
                                />
                                <button type="submit" className="btn btn-secondary btn-sm">Apply</button>
                            </div>
                            {offerError && <div className="form-error">{offerError}</div>}
                        </form>
                    ) : (
                        <div className="offer-applied">
                            <span>🏷️ {offer.code} Applied</span>
                            <button onClick={removeOffer}>Remove</button>
                        </div>
                    )}

                    {offer && (
                        <div className="cart-summary-row" style={{ color: 'var(--red-600)' }}>
                            <span>Discount ({offer.code})</span>
                            <span>-₹{getDiscountAmount().toFixed(2)}</span>
                        </div>
                    )}

                    <div className="cart-summary-row total">
                        <span>Total to Pay</span>
                        <span>₹{getFinalAmount().toFixed(2)}</span>
                    </div>

                    <button 
                        className="btn btn-primary btn-full" 
                        style={{ marginTop: '1.5rem', padding: '1rem' }}
                        onClick={proceedToPaymentClick}
                        disabled={isPlacingOrder}
                    >
                        {isPlacingOrder ? 'Processing...' : 'Proceed to Payment'}
                    </button>
                </div>
            </div>

            {/* Delivery Address Modal */}
            {showAddressModal && (
                <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="modal-content" style={{ background: 'white', padding: '2rem', borderRadius: '12px', width: '90%', maxWidth: '400px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                        <h3 style={{ marginTop: 0, marginBottom: '1.5rem', fontSize: '1.25rem' }}>Delivery Address</h3>
                        <form onSubmit={(e) => { e.preventDefault(); handlePlaceOrder(); }}>
                            <div className="form-group">
                                <label className="form-label">Where should we deliver your food?</label>
                                <textarea 
                                    className="form-input" 
                                    rows="3" 
                                    required 
                                    placeholder="Enter your full address..."
                                    value={deliveryAddress} 
                                    onChange={e => setDeliveryAddress(e.target.value)}
                                ></textarea>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowAddressModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={isPlacingOrder || !deliveryAddress.trim()}>
                                    Confirm & Pay
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Cart;
