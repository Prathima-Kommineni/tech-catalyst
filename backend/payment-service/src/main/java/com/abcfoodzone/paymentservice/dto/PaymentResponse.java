package com.abcfoodzone.paymentservice.dto;

import com.abcfoodzone.paymentservice.model.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PaymentResponse {

    private Long id;
    private Long orderId;
    private BigDecimal amount;
    private PaymentStatus status;
    private String qrData;
    private LocalDateTime paymentTime;
    private LocalDateTime createdAt;
    private LocalDateTime expiresAt;
    private long timeRemaining; // seconds remaining before expiry

    public PaymentResponse() {}

    public PaymentResponse(Long id, Long orderId, BigDecimal amount, PaymentStatus status, String qrData, LocalDateTime paymentTime, LocalDateTime createdAt, LocalDateTime expiresAt, long timeRemaining) {
        this.id = id;
        this.orderId = orderId;
        this.amount = amount;
        this.status = status;
        this.qrData = qrData;
        this.paymentTime = paymentTime;
        this.createdAt = createdAt;
        this.expiresAt = expiresAt;
        this.timeRemaining = timeRemaining;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getOrderId() {
        return orderId;
    }

    public void setOrderId(Long orderId) {
        this.orderId = orderId;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public PaymentStatus getStatus() {
        return status;
    }

    public void setStatus(PaymentStatus status) {
        this.status = status;
    }

    public String getQrData() {
        return qrData;
    }

    public void setQrData(String qrData) {
        this.qrData = qrData;
    }

    public LocalDateTime getPaymentTime() {
        return paymentTime;
    }

    public void setPaymentTime(LocalDateTime paymentTime) {
        this.paymentTime = paymentTime;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }

    public long getTimeRemaining() {
        return timeRemaining;
    }

    public void setTimeRemaining(long timeRemaining) {
        this.timeRemaining = timeRemaining;
    }

}
