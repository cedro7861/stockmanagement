package com.stockmanagement.stockmanagement.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.stockmanagement.stockmanagement.model.StockTransfer;

public interface StockTransferRepository extends JpaRepository<StockTransfer, Long> {
    List<StockTransfer> findByStatusOrderByTransferDateDesc(StockTransfer.TransferStatus status);
    List<StockTransfer> findByFromWarehouseIdOrToWarehouseIdOrderByTransferDateDesc(Long fromId, Long toId);
}
