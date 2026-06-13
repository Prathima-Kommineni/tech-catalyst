package com.abcfoodzone.paymentservice.scheduler;

import com.abcfoodzone.paymentservice.model.Payment;
import com.abcfoodzone.paymentservice.model.PaymentStatus;
import com.abcfoodzone.paymentservice.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class PaymentScheduler {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(PaymentScheduler.class);

    public PaymentScheduler(PaymentRepository paymentRepository, RestTemplate restTemplate) {
        this.paymentRepository = paymentRepository;
        this.restTemplate = restTemplate;
    }


    private final PaymentRepository paymentRepository;
    private final RestTemplate restTemplate;

    @Value("${order.service.url}")
    private String orderServiceUrl;

    @Value("${notification.service.url}")
    private String notificationServiceUrl;

    @Value("${inventory.service.url}")
    private String inventoryServiceUrl;

    /**
     * Checks for expired PENDING payments every 30 seconds.
     * If a payment has passed its expiresAt time without being confirmed:
     * - Marks the payment as FAILED
     * - Cancels the associated order
     * - Attempts to restore inventory stock
     * - Sends a failure notification to the user
     */
    @Scheduled(fixedRate = 30000)
    public void checkExpiredPayments() {
        LocalDateTime now = LocalDateTime.now();
        List<Payment> expiredPayments = paymentRepository
                .findByStatusAndExpiresAtBefore(PaymentStatus.PENDING, now);

        if (!expiredPayments.isEmpty()) {
            log.info("Found {} expired payment(s) to process", expiredPayments.size());
        }

        for (Payment payment : expiredPayments) {
            try {
                // Mark payment as FAILED
                payment.setStatus(PaymentStatus.FAILED);
                paymentRepository.save(payment);
                log.warn("Payment EXPIRED and marked as FAILED for Order #{} - Amount: ₹{}",
                        payment.getOrderId(), payment.getAmount());

                // Call Order Service to cancel the order
                try {
                    String orderUrl = orderServiceUrl + "/api/orders/" + payment.getOrderId() + "/status?status=CANCELLED";
                    restTemplate.put(orderUrl, null);
                    log.info("Order #{} auto-cancelled due to payment expiry", payment.getOrderId());
                } catch (Exception e) {
                    log.error("Failed to cancel Order #{} after payment expiry: {}",
                            payment.getOrderId(), e.getMessage());
                }



                // Call Notification Service to notify user of payment failure
                try {
                    String notificationUrl = notificationServiceUrl + "/api/notifications/payment-failed/" + payment.getOrderId();
                    restTemplate.postForObject(notificationUrl, null, String.class);
                    log.info("Payment failure notification sent for Order #{}", payment.getOrderId());
                } catch (Exception e) {
                    log.error("Failed to send payment failure notification for Order #{}: {}",
                            payment.getOrderId(), e.getMessage());
                }

            } catch (Exception e) {
                log.error("Error processing expired payment for Order #{}: {}",
                        payment.getOrderId(), e.getMessage());
            }
        }
    }
}
