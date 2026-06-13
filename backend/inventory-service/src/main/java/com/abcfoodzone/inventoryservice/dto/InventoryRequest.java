package com.abcfoodzone.inventoryservice.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public class InventoryRequest {

    @NotNull(message = "Product ID is required")
    private Long productId;

    @Min(value = 0, message = "Stock quantity must be 0 or greater")
    private int stockQuantity;

    @Min(value = 1, message = "Threshold must be at least 1")
    private int threshold = 10;

    public InventoryRequest() {}

    public InventoryRequest(Long productId, int stockQuantity, int threshold) {
        this.productId = productId;
        this.stockQuantity = stockQuantity;
        this.threshold = threshold;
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

}
