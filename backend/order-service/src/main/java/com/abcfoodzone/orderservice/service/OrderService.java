package com.abcfoodzone.orderservice.service;

import com.abcfoodzone.orderservice.dto.OrderItemRequest;
import com.abcfoodzone.orderservice.dto.OrderRequest;
import com.abcfoodzone.orderservice.dto.OrderResponse;
import com.abcfoodzone.orderservice.model.Order;
import com.abcfoodzone.orderservice.model.OrderItem;
import com.abcfoodzone.orderservice.model.OrderStatus;
import com.abcfoodzone.orderservice.repository.OrderItemRepository;
import com.abcfoodzone.orderservice.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class OrderService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(OrderService.class);

    public OrderService(OrderRepository orderRepository, OrderItemRepository orderItemRepository, org.springframework.web.client.RestTemplate restTemplate) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.restTemplate = restTemplate;
    }

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final org.springframework.web.client.RestTemplate restTemplate;

    @org.springframework.beans.factory.annotation.Value("${inventory.service.url}")
    private String inventoryServiceUrl;

    @Transactional
    public OrderResponse placeOrder(OrderRequest request) {
        // Calculate total amount from items
        BigDecimal totalAmount = BigDecimal.ZERO;
        for (OrderItemRequest itemRequest : request.getItems()) {
            BigDecimal subtotal = itemRequest.getPrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity()));
            totalAmount = totalAmount.add(subtotal);
        }

        // Build the order
        Order order = new Order();
        order.setUserId(request.getUserId());
        order.setTotalAmount(totalAmount);
        order.setDiscountAmount(BigDecimal.ZERO);
        order.setFinalAmount(totalAmount);
        order.setOfferCode(request.getOfferCode());
        order.setDeliveryAddress(request.getDeliveryAddress());
        order.setStatus(OrderStatus.PAYMENT_PENDING);

        Order savedOrder = orderRepository.save(order);

        // Save order items
        List<OrderItem> orderItems = request.getItems().stream()
                .map(itemRequest -> {
                    OrderItem item = new OrderItem();
                    item.setOrderId(savedOrder.getId());
                    item.setProductId(itemRequest.getProductId());
                    item.setProductName(itemRequest.getProductName());
                    item.setQuantity(itemRequest.getQuantity());
                    item.setPrice(itemRequest.getPrice());
                    item.setSubtotal(itemRequest.getPrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity())));
                    return item;
                })
                .collect(Collectors.toList());

        List<OrderItem> savedItems = orderItemRepository.saveAll(orderItems);

        log.info("Order placed successfully with ID: {} for user: {}", savedOrder.getId(), savedOrder.getUserId());

        return buildOrderResponse(savedOrder, savedItems);
    }

    public OrderResponse getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        List<OrderItem> items = orderItemRepository.findByOrderId(id);
        return buildOrderResponse(order, items);
    }

    public List<OrderResponse> getOrdersByUserId(Long userId) {
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return orders.stream()
                .map(order -> {
                    List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
                    return buildOrderResponse(order, items);
                })
                .collect(Collectors.toList());
    }

    public List<OrderResponse> getAllOrders() {
        List<Order> orders = orderRepository.findAllByOrderByCreatedAtDesc();
        return orders.stream()
                .map(order -> {
                    List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
                    return buildOrderResponse(order, items);
                })
                .collect(Collectors.toList());
    }

    public List<OrderResponse> getOrdersByStatus(OrderStatus status) {
        List<Order> orders = orderRepository.findByStatusOrderByCreatedAtAsc(status);
        return orders.stream()
                .map(order -> {
                    List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
                    return buildOrderResponse(order, items);
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));

        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new RuntimeException("Cannot update status of a cancelled order");
        }

        if (order.getStatus() == OrderStatus.DELIVERED) {
            throw new RuntimeException("Cannot update status of a delivered order");
        }

        order.setStatus(status);
        Order updatedOrder = orderRepository.save(order);
        List<OrderItem> items = orderItemRepository.findByOrderId(orderId);

        log.info("Order {} status updated to {}", orderId, status);

        if (status == OrderStatus.CONFIRMED) {
            for (OrderItem item : items) {
                try {
                    String url = inventoryServiceUrl + "/api/inventory/" + item.getProductId() + "/deduct?quantity=" + item.getQuantity();
                    restTemplate.put(url, null);
                    log.info("Deducted stock for product {} by {}", item.getProductId(), item.getQuantity());
                } catch (Exception e) {
                    log.error("Failed to deduct stock for product {}: {}", item.getProductId(), e.getMessage());
                }
            }
        }

        return buildOrderResponse(updatedOrder, items);
    }

    @Transactional
    public OrderResponse cancelOrder(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + orderId));

        if (order.getStatus() == OrderStatus.DELIVERED) {
            throw new RuntimeException("Cannot cancel a delivered order");
        }

        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new RuntimeException("Order is already cancelled");
        }

        order.setStatus(OrderStatus.CANCELLED);
        Order cancelledOrder = orderRepository.save(order);
        List<OrderItem> items = orderItemRepository.findByOrderId(orderId);

        log.info("Order {} has been cancelled", orderId);

        return buildOrderResponse(cancelledOrder, items);
    }

    public List<OrderResponse> getOrdersByUserIdAndDateRange(Long userId, LocalDateTime startDate, LocalDateTime endDate) {
        List<Order> orders = orderRepository.findByUserIdAndCreatedAtBetween(userId, startDate, endDate);
        return orders.stream()
                .map(order -> {
                    List<OrderItem> items = orderItemRepository.findByOrderId(order.getId());
                    return buildOrderResponse(order, items);
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public OrderResponse reorder(Long orderId) {
        Order originalOrder = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Original order not found with id: " + orderId));
        List<OrderItem> originalItems = orderItemRepository.findByOrderId(orderId);

        // Create a new order from the original
        Order newOrder = new Order();
        newOrder.setUserId(originalOrder.getUserId());
        newOrder.setTotalAmount(originalOrder.getTotalAmount());
        newOrder.setDiscountAmount(BigDecimal.ZERO);
        newOrder.setFinalAmount(originalOrder.getTotalAmount());
        newOrder.setOfferCode(null);
        newOrder.setStatus(OrderStatus.PAYMENT_PENDING);

        Order savedOrder = orderRepository.save(newOrder);

        // Copy items from the original order
        List<OrderItem> newItems = originalItems.stream()
                .map(item -> {
                    OrderItem newItem = new OrderItem();
                    newItem.setOrderId(savedOrder.getId());
                    newItem.setProductId(item.getProductId());
                    newItem.setProductName(item.getProductName());
                    newItem.setQuantity(item.getQuantity());
                    newItem.setPrice(item.getPrice());
                    newItem.setSubtotal(item.getSubtotal());
                    return newItem;
                })
                .collect(Collectors.toList());

        List<OrderItem> savedItems = orderItemRepository.saveAll(newItems);

        log.info("Reorder created with ID: {} from original order: {}", savedOrder.getId(), orderId);

        return buildOrderResponse(savedOrder, savedItems);
    }

    private OrderResponse buildOrderResponse(Order order, List<OrderItem> items) {
        OrderResponse response = new OrderResponse();
        response.setId(order.getId());
        response.setUserId(order.getUserId());
        response.setTotalAmount(order.getTotalAmount());
        response.setDiscountAmount(order.getDiscountAmount());
        response.setFinalAmount(order.getFinalAmount());
        response.setOfferCode(order.getOfferCode());
        response.setDeliveryAddress(order.getDeliveryAddress());
        response.setStatus(order.getStatus());
        response.setCreatedAt(order.getCreatedAt());
        response.setUpdatedAt(order.getUpdatedAt());
        response.setItems(items);
        return response;
    }
}
