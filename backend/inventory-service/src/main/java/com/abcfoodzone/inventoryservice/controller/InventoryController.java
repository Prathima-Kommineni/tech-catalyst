package com.abcfoodzone.inventoryservice.controller;

import com.abcfoodzone.inventoryservice.dto.InventoryRequest;
import com.abcfoodzone.inventoryservice.dto.InventoryResponse;
import com.abcfoodzone.inventoryservice.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin(origins = "http://localhost:5173")
public class InventoryController {
    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }


    private final InventoryService inventoryService;

    /**
     * GET / - Get all inventory records.
     */
    @GetMapping
    public ResponseEntity<List<InventoryResponse>> getAllInventory() {
        return ResponseEntity.ok(inventoryService.getAllInventory());
    }

    /**
     * GET /{productId} - Get inventory by product ID.
     */
    @GetMapping("/{productId}")
    public ResponseEntity<InventoryResponse> getInventoryByProductId(@PathVariable Long productId) {
        try {
            return ResponseEntity.ok(inventoryService.getInventoryByProductId(productId));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * POST / - Create or update inventory for a product.
     */
    @PostMapping
    public ResponseEntity<InventoryResponse> setInventory(@Valid @RequestBody InventoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inventoryService.setInventory(request));
    }

    /**
     * PUT /{productId}/stock?quantity=5 - Update stock (add quantity).
     */
    @PutMapping("/{productId}/stock")
    public ResponseEntity<?> updateStock(
            @PathVariable Long productId,
            @RequestParam int quantity) {
        try {
            return ResponseEntity.ok(inventoryService.updateStock(productId, quantity));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Collections.singletonMap("error", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * PUT /{productId}/deduct?quantity=2 - Deduct stock (for orders).
     */
    @PutMapping("/{productId}/deduct")
    public ResponseEntity<?> deductStock(
            @PathVariable Long productId,
            @RequestParam int quantity) {
        try {
            return ResponseEntity.ok(inventoryService.deductStock(productId, quantity));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Collections.singletonMap("error", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * PUT /{productId}/restore?quantity=2 - Restore stock (for cancellations).
     */
    @PutMapping("/{productId}/restore")
    public ResponseEntity<?> restoreStock(
            @PathVariable Long productId,
            @RequestParam int quantity) {
        try {
            return ResponseEntity.ok(inventoryService.restoreStock(productId, quantity));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Collections.singletonMap("error", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * GET /{productId}/check?quantity=3 - Check availability.
     */
    @GetMapping("/{productId}/check")
    public ResponseEntity<Map<String, Object>> checkAvailability(
            @PathVariable Long productId,
            @RequestParam int quantity) {
        try {
            boolean available = inventoryService.checkAvailability(productId, quantity);
            Map<String, Object> response = Map.of(
                    "productId", productId,
                    "requestedQuantity", quantity,
                    "available", available
            );
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * GET /low-stock - Get items with low stock.
     */
    @GetMapping("/low-stock")
    public ResponseEntity<List<InventoryResponse>> getLowStockItems() {
        return ResponseEntity.ok(inventoryService.getLowStockItems());
    }
}
