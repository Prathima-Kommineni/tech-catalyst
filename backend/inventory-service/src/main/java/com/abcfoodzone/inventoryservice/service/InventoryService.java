package com.abcfoodzone.inventoryservice.service;

import com.abcfoodzone.inventoryservice.dto.InventoryRequest;
import com.abcfoodzone.inventoryservice.dto.InventoryResponse;
import com.abcfoodzone.inventoryservice.model.Inventory;
import com.abcfoodzone.inventoryservice.repository.InventoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class InventoryService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(InventoryService.class);

    public InventoryService(InventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }


    private final InventoryRepository inventoryRepository;

    /**
     * Get inventory info for a specific product.
     */
    public InventoryResponse getInventoryByProductId(Long productId) {
        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new RuntimeException("Inventory not found for product ID: " + productId));
        return mapToResponse(inventory);
    }

    /**
     * Get all inventory records.
     */
    public List<InventoryResponse> getAllInventory() {
        return inventoryRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Create or update inventory for a product.
     */
    @Transactional
    public InventoryResponse setInventory(InventoryRequest request) {
        Inventory inventory = inventoryRepository.findByProductId(request.getProductId())
                .orElse(new Inventory(null, request.getProductId(), 0, 10, null));

        inventory.setStockQuantity(request.getStockQuantity());
        inventory.setThreshold(request.getThreshold());

        Inventory saved = inventoryRepository.save(inventory);
        log.info("Inventory set for product {}: quantity={}, threshold={}",
                request.getProductId(), request.getStockQuantity(), request.getThreshold());
        return mapToResponse(saved);
    }

    /**
     * Update stock by adding or subtracting a quantity.
     * Quantity can be positive (add) or negative (deduct).
     */
    @Transactional
    public InventoryResponse updateStock(Long productId, int quantityChange) {
        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new RuntimeException("Inventory not found for product ID: " + productId));

        int newQuantity = inventory.getStockQuantity() + quantityChange;

        if (newQuantity < 0) {
            throw new IllegalArgumentException(
                    String.format("Insufficient stock. Available: %d, Requested: %d",
                            inventory.getStockQuantity(), Math.abs(quantityChange)));
        }

        inventory.setStockQuantity(newQuantity);
        Inventory saved = inventoryRepository.save(inventory);
        log.info("Stock updated for product {}: change={}, newQuantity={}",
                productId, quantityChange, newQuantity);
        return mapToResponse(saved);
    }

    /**
     * Deduct stock for order confirmation.
     * Checks availability before deducting.
     */
    @Transactional
    public InventoryResponse deductStock(Long productId, int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Deduction quantity must be positive");
        }

        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new RuntimeException("Inventory not found for product ID: " + productId));

        if (inventory.getStockQuantity() < quantity) {
            throw new IllegalArgumentException(
                    String.format("Insufficient stock. Available: %d, Requested: %d",
                            inventory.getStockQuantity(), quantity));
        }

        inventory.setStockQuantity(inventory.getStockQuantity() - quantity);
        Inventory saved = inventoryRepository.save(inventory);
        log.info("Stock deducted for product {}: deducted={}, remaining={}",
                productId, quantity, saved.getStockQuantity());
        return mapToResponse(saved);
    }

    /**
     * Restore stock when an order is cancelled.
     */
    @Transactional
    public InventoryResponse restoreStock(Long productId, int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Restore quantity must be positive");
        }

        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new RuntimeException("Inventory not found for product ID: " + productId));

        inventory.setStockQuantity(inventory.getStockQuantity() + quantity);
        Inventory saved = inventoryRepository.save(inventory);
        log.info("Stock restored for product {}: restored={}, newQuantity={}",
                productId, quantity, saved.getStockQuantity());
        return mapToResponse(saved);
    }

    /**
     * Check if enough stock is available for the requested quantity.
     */
    public boolean checkAvailability(Long productId, int requestedQuantity) {
        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new RuntimeException("Inventory not found for product ID: " + productId));
        return inventory.getStockQuantity() >= requestedQuantity;
    }

    /**
     * Get items where stock is at or below a given threshold.
     */
    public List<InventoryResponse> getLowStockItems() {
        return inventoryRepository.findItemsBelowThreshold()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get items where stock is below their own individual threshold.
     */
    public List<InventoryResponse> getLowStockItemsByThreshold() {
        return inventoryRepository.findItemsBelowThreshold()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Map Inventory entity to InventoryResponse DTO.
     */
    private InventoryResponse mapToResponse(Inventory inventory) {
        return new InventoryResponse(inventory.getId(), inventory.getProductId(), inventory.getStockQuantity(), inventory.getThreshold(), inventory.getLastUpdated(), inventory.getStockQuantity() <= inventory.getThreshold());
    }
}
