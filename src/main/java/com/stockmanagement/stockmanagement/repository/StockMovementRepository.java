package com.stockmanagement.stockmanagement.repository;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.stockmanagement.stockmanagement.model.StockMovement;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {
    
    List<StockMovement> findByProductIdOrderByMovementDateDesc(Long productId);
    
    List<StockMovement> findByWarehouseIdOrderByMovementDateDesc(Long warehouseId);
    
    List<StockMovement> findByMovementDateBetweenOrderByMovementDateDesc(LocalDateTime start, LocalDateTime end);
    
    @Query("SELECT sm FROM StockMovement sm WHERE sm.movementDate BETWEEN :start AND :end ORDER BY sm.movementDate DESC")
    List<StockMovement> findMovementsByDateRange(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);
}
