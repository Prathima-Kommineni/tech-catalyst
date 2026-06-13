import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { paymentApi, orderApi } from '../services/api';
import { AuthContext } from '../context/AuthContext';

const Checkout = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [order, setOrder] = useState(null);
    const [payment, setPayment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [confirming, setConfirming] = useState(false);
    const [timeRemaining, setTimeRemaining] = useState(120); // 2 minutes in seconds
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchOrderAndPayment = async () => {
            try {
                // 1. Fetch the order details
                const orderRes = await orderApi.get(`/${orderId}`);
                const orderData = orderRes.data;
                setOrder(orderData);

                if (orderData.status !== 'PAYMENT_PENDING') {
                    navigate('/orders');
                    return;
                }

                // 2. Try to get existing payment or initiate a new one
                try {
                    const paymentRes = await paymentApi.get(`/order/${orderId}`);
                    setPayment(paymentRes.data);
                    if (paymentRes.data.timeRemaining) {
                        setTimeRemaining(paymentRes.data.timeRemaining);
                    }
                } catch (err) {
                    if (err.response?.status === 404) {
                        // Initiate new payment
                        const newPaymentRes = await paymentApi.post('', {
                            orderId: orderData.id,
                            amount: orderData.finalAmount,
                            userId: user.id
                        });
                        setPayment(newPaymentRes.data);
                        setTimeRemaining(120);
                    } else {
                        throw err;
                    }
                }
            } catch (err) {
                console.error("Failed to load checkout", err);
                setError("Failed to load payment details. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchOrderAndPayment();
    }, [orderId, navigate, user.id]);

    // Timer effect
    useEffect(() => {
        if (!payment || payment.status !== 'PENDING' || timeRemaining <= 0) return;

        const timerId = setInterval(() => {
            setTimeRemaining(prev => {
                if (prev <= 1) {
                    clearInterval(timerId);
                    navigate('/orders'); // Redirect when time is up
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerId);
    }, [payment, timeRemaining, navigate]);

    const handleConfirmPayment = async () => {
        setConfirming(true);
        try {
            await paymentApi.put(`/${orderId}/confirm`);
            navigate('/orders', { state: { successMessage: 'Payment successful! Order confirmed.' } });
        } catch (err) {
            console.error("Payment confirmation failed", err);
            setError(err.response?.data?.message || "Failed to confirm payment.");
            setConfirming(false);
        }
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <div className="page loading-container">
                <div className="spinner"></div>
                <div className="loading-text">Preparing payment...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="page empty-state">
                <h3 style={{ color: 'var(--red-600)' }}>Oops!</h3>
                <p>{error}</p>
                <button className="btn btn-primary" onClick={() => navigate('/orders')}>Go to Orders</button>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="page-header" style={{ textAlign: 'center' }}>
                <h2 className="page-title">Complete Payment</h2>
                <p className="page-subtitle">Scan the QR code to pay</p>
            </div>

            <div className="payment-container">
                <div className="payment-card">
                    <div className="order-id">Order #{order?.id}</div>
                    <div className="payment-amount">₹{order?.finalAmount.toFixed(2)}</div>
                    
                    <div className={`payment-timer ${timeRemaining <= 30 ? 'warning' : ''}`}>
                        ⏱ Time remaining: {formatTime(timeRemaining)}
                    </div>

                    <div className="payment-qr">
                        {payment?.qrData ? (
                            <QRCodeSVG value={payment.qrData} size={200} level="H" fgColor="var(--gray-900)" />
                        ) : (
                            <div className="spinner"></div>
                        )}
                    </div>

                    {/* <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)', marginBottom: '1.5rem' }}>
                        This is a dummy payment for the hackathon.<br/>
                        Click the button below to simulate a successful transaction.
                    </p> */}

                    <button 
                        className="btn btn-primary btn-full btn-lg" 
                        onClick={handleConfirmPayment}
                        disabled={confirming || timeRemaining <= 0}
                    >
                        {confirming ? 'Confirming...' : 'I have completed payment'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Checkout;
