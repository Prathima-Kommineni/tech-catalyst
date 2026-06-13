package com.abcfoodzone.paymentservice.service;

import com.abcfoodzone.paymentservice.dto.PaymentRequest;
import com.abcfoodzone.paymentservice.dto.PaymentResponse;
import com.abcfoodzone.paymentservice.model.Payment;
import com.abcfoodzone.paymentservice.model.PaymentStatus;
import com.abcfoodzone.paymentservice.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class PaymentService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(PaymentService.class);

    public PaymentService(PaymentRepository paymentRepository, RestTemplate restTemplate) {
        this.paymentRepository = paymentRepository;
        this.restTemplate = restTemplate;
    }


    private final PaymentRepository paymentRepository;
    private final RestTemplate restTemplate;

    @Value("${payment.timeout.minutes}")
    private int paymentTimeoutMinutes;

    @Value("${order.service.url}")
    private String orderServiceUrl;

    @Value("${notification.service.url}")
    private String notificationServiceUrl;

    @Value("${inventory.service.url}")
    private String inventoryServiceUrl;

    /**
     * Initiate a new payment for an order.
     * Generates a dummy QR code data string and sets a 2-minute expiry.
     */
    public PaymentResponse initiatePayment(PaymentRequest request) {
        // Check if payment already exists for this order
        paymentRepository.findByOrderId(request.getOrderId()).ifPresent(existingPayment -> {
            if (existingPayment.getStatus() == PaymentStatus.PENDING) {
                throw new RuntimeException("Payment already initiated for order #" + request.getOrderId());
            }
        });

        // Generate dummy QR data
        String qrData = String.format(
                "ABC Food Zone Payment | Order #%d | Amount: ₹%s | Pay to: ABC Food Zone | Ref: %s",
                request.getOrderId(),
                request.getAmount().toString(),
                UUID.randomUUID().toString()
        );

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiresAt = now.plusMinutes(paymentTimeoutMinutes);

        Payment payment = new Payment();
        payment.setOrderId(request.getOrderId());
        payment.setAmount(request.getAmount());
        payment.setStatus(PaymentStatus.PENDING);
        payment.setQrData(qrData);
        payment.setCreatedAt(now);
        payment.setExpiresAt(expiresAt);

        Payment savedPayment = paymentRepository.save(payment);
        log.info("Payment initiated for Order #{} - Amount: ₹{} - Expires at: {}",
                request.getOrderId(), request.getAmount(), expiresAt);

        return mapToResponse(savedPayment);
    }

    /**
     * Confirm payment after user clicks "I have completed payment".
     * Updates order status to CONFIRMED and sends notification.
     */
    public PaymentResponse confirmPayment(Long orderId) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Payment not found for order #" + orderId));

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new RuntimeException("Payment cannot be confirmed. Current status: " + payment.getStatus());
        }

        // Check if payment has expired
        if (LocalDateTime.now().isAfter(payment.getExpiresAt())) {
            payment.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);
            throw new RuntimeException("Payment has expired for order #" + orderId);
        }

        payment.setStatus(PaymentStatus.COMPLETED);
        payment.setPaymentTime(LocalDateTime.now());
        Payment savedPayment = paymentRepository.save(payment);

        log.info("Payment COMPLETED for Order #{} - Amount: ₹{}", orderId, payment.getAmount());

        // Call Order Service to update order status to CONFIRMED
        try {
            String url = orderServiceUrl + "/api/orders/" + orderId + "/status?status=CONFIRMED";
            restTemplate.put(url, null);
            log.info("Order #{} status updated to CONFIRMED", orderId);
        } catch (Exception e) {
            log.error("Failed to update order status for Order #{}: {}", orderId, e.getMessage());
        }

        // Call Notification Service to send payment confirmation notification
        try {
            String notificationUrl = notificationServiceUrl + "/api/notifications/payment-success/" + orderId;
            restTemplate.postForObject(notificationUrl, null, String.class);
            log.info("Payment success notification sent for Order #{}", orderId);
        } catch (Exception e) {
            log.error("Failed to send payment notification for Order #{}: {}", orderId, e.getMessage());
        }

        return mapToResponse(savedPayment);
    }

    /**
     * Get payment details by order ID with time remaining calculated.
     */
    public PaymentResponse getPaymentByOrderId(Long orderId) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Payment not found for order #" + orderId));

        return mapToResponse(payment);
    }

    /**
     * Cancel a payment manually.
     */
    public PaymentResponse cancelPayment(Long orderId) {
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Payment not found for order #" + orderId));

        if (payment.getStatus() != PaymentStatus.PENDING) {
            throw new RuntimeException("Only pending payments can be cancelled. Current status: " + payment.getStatus());
        }

        payment.setStatus(PaymentStatus.CANCELLED);
        Payment savedPayment = paymentRepository.save(payment);

        log.info("Payment CANCELLED for Order #{}", orderId);

        // Call Order Service to cancel the order
        try {
            String url = orderServiceUrl + "/api/orders/" + orderId + "/status?status=CANCELLED";
            restTemplate.put(url, null);
            log.info("Order #{} status updated to CANCELLED", orderId);
        } catch (Exception e) {
            log.error("Failed to update order status for Order #{}: {}", orderId, e.getMessage());
        }

        return mapToResponse(savedPayment);
    }

    /**
     * Map Payment entity to PaymentResponse DTO.
     * Calculates timeRemaining in seconds for pending payments.
     */
    private PaymentResponse mapToResponse(Payment payment) {
        long timeRemaining = 0;
        if (payment.getStatus() == PaymentStatus.PENDING) {
            Duration duration = Duration.between(LocalDateTime.now(), payment.getExpiresAt());
            timeRemaining = Math.max(0, duration.getSeconds());
        }

        PaymentResponse response = new PaymentResponse();
        response.setId(payment.getId());
        response.setOrderId(payment.getOrderId());
        response.setAmount(payment.getAmount());
        response.setStatus(payment.getStatus());
        response.setQrData(payment.getQrData());
        response.setPaymentTime(payment.getPaymentTime());
        response.setCreatedAt(payment.getCreatedAt());
        response.setExpiresAt(payment.getExpiresAt());
        response.setTimeRemaining(timeRemaining);
        return response;
    }
}
