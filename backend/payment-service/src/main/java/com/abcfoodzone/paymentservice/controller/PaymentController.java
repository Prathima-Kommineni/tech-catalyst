package com.abcfoodzone.paymentservice.controller;

import com.abcfoodzone.paymentservice.dto.PaymentRequest;
import com.abcfoodzone.paymentservice.dto.PaymentResponse;
import com.abcfoodzone.paymentservice.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(PaymentController.class);

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }


    private final PaymentService paymentService;

    /**
     * Initiate a new payment for an order.
     * POST /api/payments
     */
    @PostMapping
    public ResponseEntity<?> initiatePayment(@Valid @RequestBody PaymentRequest request) {
        try {
            log.info("Initiating payment for Order #{} - Amount: ₹{}", request.getOrderId(), request.getAmount());
            PaymentResponse response = paymentService.initiatePayment(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            log.error("Failed to initiate payment: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Confirm payment - "I have completed payment" button action.
     * PUT /api/payments/{orderId}/confirm
     */
    @PutMapping("/{orderId}/confirm")
    public ResponseEntity<?> confirmPayment(@PathVariable Long orderId) {
        try {
            log.info("Confirming payment for Order #{}", orderId);
            PaymentResponse response = paymentService.confirmPayment(orderId);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            log.error("Failed to confirm payment for Order #{}: {}", orderId, e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get payment details by order ID.
     * GET /api/payments/order/{orderId}
     */
    @GetMapping("/order/{orderId}")
    public ResponseEntity<?> getPaymentByOrderId(@PathVariable Long orderId) {
        try {
            PaymentResponse response = paymentService.getPaymentByOrderId(orderId);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            log.error("Payment not found for Order #{}: {}", orderId, e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Cancel a payment manually.
     * PUT /api/payments/{orderId}/cancel
     */
    @PutMapping("/{orderId}/cancel")
    public ResponseEntity<?> cancelPayment(@PathVariable Long orderId) {
        try {
            log.info("Cancelling payment for Order #{}", orderId);
            PaymentResponse response = paymentService.cancelPayment(orderId);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            log.error("Failed to cancel payment for Order #{}: {}", orderId, e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
