package com.stockmanagement.stockmanagement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.stockmanagement.stockmanagement.model.Inventory;
import com.stockmanagement.stockmanagement.model.InventoryId;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, InventoryId> {
    List<Inventory> findByIdWarehouseId(Long warehouseId);
    List<Inventory> findByIdProductId(Long productId);
}
