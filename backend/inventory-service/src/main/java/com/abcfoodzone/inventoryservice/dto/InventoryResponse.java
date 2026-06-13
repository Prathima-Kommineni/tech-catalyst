package com.abcfoodzone.inventoryservice.dto;


import java.time.LocalDateTime;

public class InventoryResponse {

    private Long id;
    private Long productId;
    private int stockQuantity;
    private int threshold;
    private LocalDateTime lastUpdated;
    private boolean lowStock;

    public InventoryResponse() {}

    public InventoryResponse(Long id, Long productId, int stockQuantity, int threshold, LocalDateTime lastUpdated, boolean lowStock) {
        this.id = id;
        this.productId = productId;
        this.stockQuantity = stockQuantity;
        this.threshold = threshold;
        this.lastUpdated = lastUpdated;
        this.lowStock = lowStock;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public int getStockQuantity() {
        return stockQuantity;
    }

    public void setStockQuantity(int stockQuantity) {
        this.stockQuantity = stockQuantity;
    }

    public int getThreshold() {
        return threshold;
    }

    public void setThreshold(int threshold) {
        this.threshold = threshold;
    }

    public LocalDateTime getLastUpdated() {
        return lastUpdated;
    }

    public void setLastUpdated(LocalDateTime lastUpdated) {
        this.lastUpdated = lastUpdated;
    }

    public boolean getLowStock() {
        return lowStock;
    }

    public void setLowStock(boolean lowStock) {
        this.lowStock = lowStock;
    }

}
