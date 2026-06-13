package com.abcfoodzone.inventoryservice.repository;

import com.abcfoodzone.inventoryservice.model.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, Long> {

    Optional<Inventory> findByProductId(Long productId);

    List<Inventory> findByStockQuantityLessThanEqual(int threshold);

    boolean existsByProductId(Long productId);

    @Query("SELECT i FROM Inventory i WHERE i.stockQuantity <= i.threshold")
    List<Inventory> findItemsBelowThreshold();
}
