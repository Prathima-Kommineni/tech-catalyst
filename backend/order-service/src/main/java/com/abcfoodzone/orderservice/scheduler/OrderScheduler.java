package com.abcfoodzone.orderservice.scheduler;

import com.abcfoodzone.orderservice.model.Order;
import com.abcfoodzone.orderservice.model.OrderStatus;
import com.abcfoodzone.orderservice.repository.OrderRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class OrderScheduler {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(OrderScheduler.class);

    public OrderScheduler(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }


    private final OrderRepository orderRepository;

    /**
     * Runs every minute to auto-cancel orders with PAYMENT_PENDING status
     * that are older than 10 minutes.
     */
    @Scheduled(fixedRate = 30000)
    @Transactional
    public void autoCancelUnpaidOrders() {
        LocalDateTime twoMinutesAgo = LocalDateTime.now().minusMinutes(2);

        List<Order> unpaidOrders = orderRepository.findByStatusAndCreatedAtBefore(
                OrderStatus.PAYMENT_PENDING, twoMinutesAgo);

        if (!unpaidOrders.isEmpty()) {
            log.info("Found {} unpaid orders older than 2 minutes. Auto-cancelling...", unpaidOrders.size());

            for (Order order : unpaidOrders) {
                order.setStatus(OrderStatus.CANCELLED);
                orderRepository.save(order);
                log.info("Auto-cancelled order ID: {} for user: {}", order.getId(), order.getUserId());
            }
        }
    }
}
