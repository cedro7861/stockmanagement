package com.stockmanagement.stockmanagement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.stockmanagement.stockmanagement.model.StockAdjustment;

@Repository
public interface StockAdjustmentRepository extends JpaRepository<StockAdjustment, Long> {
    List<StockAdjustment> findByWarehouseId(Long warehouseId);
    List<StockAdjustment> findByProductId(Long productId);
}
