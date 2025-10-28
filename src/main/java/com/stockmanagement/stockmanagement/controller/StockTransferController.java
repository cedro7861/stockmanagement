package com.stockmanagement.stockmanagement.controller;

import java.time.LocalDateTime;
import java.util.*;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.stockmanagement.stockmanagement.model.StockTransfer;
import com.stockmanagement.stockmanagement.model.Product;
import com.stockmanagement.stockmanagement.model.Warehouse;
import com.stockmanagement.stockmanagement.model.Inventory;
import com.stockmanagement.stockmanagement.model.InventoryId;
import com.stockmanagement.stockmanagement.repository.StockTransferRepository;
import com.stockmanagement.stockmanagement.repository.ProductRepository;
import com.stockmanagement.stockmanagement.repository.WarehouseRepository;
import com.stockmanagement.stockmanagement.repository.InventoryRepository;

@RestController
@RequestMapping("/api/stock-transfers")
@Tag(name = "Stock Transfers", description = "Manage stock transfers between warehouses")
@SecurityRequirement(name = "bearerAuth")
public class StockTransferController {

    private final StockTransferRepository transferRepo;
    private final ProductRepository productRepo;
    private final WarehouseRepository warehouseRepo;
    private final InventoryRepository inventoryRepo;

    public StockTransferController(StockTransferRepository transferRepo,
                                   ProductRepository productRepo,
                                   WarehouseRepository warehouseRepo,
                                   InventoryRepository inventoryRepo) {
        this.transferRepo = transferRepo;
        this.productRepo = productRepo;
        this.warehouseRepo = warehouseRepo;
        this.inventoryRepo = inventoryRepo;
    }

    @GetMapping
    @Operation(summary = "Get all stock transfers", description = "Retrieve all stock transfer records")
    @ApiResponse(responseCode = "200", description = "Stock transfers retrieved successfully")
    public List<StockTransfer> getAll() {
        return transferRepo.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get stock transfer by ID", description = "Retrieve a single stock transfer by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Stock transfer found",
            content = @Content(schema = @Schema(implementation = StockTransfer.class))),
        @ApiResponse(responseCode = "404", description = "Stock transfer not found",
            content = @Content)
    })
    public ResponseEntity<StockTransfer> getOne(
        @Parameter(description = "Transfer ID", required = true) @PathVariable Long id) {
        return transferRepo.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create stock transfer", description = "Create a new stock transfer between warehouses and update inventory")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Stock transfer created successfully",
            content = @Content(schema = @Schema(implementation = StockTransfer.class))),
        @ApiResponse(responseCode = "400", description = "Invalid request or insufficient stock",
            content = @Content)
    })
    public ResponseEntity<?> create(@RequestBody Map<String, Object> request) {
        try {
            Long productId = Long.valueOf(request.get("productId").toString());
            Long fromWarehouseId = Long.valueOf(request.get("fromWarehouseId").toString());
            Long toWarehouseId = Long.valueOf(request.get("toWarehouseId").toString());
            Integer quantity = Integer.valueOf(request.get("quantity").toString());
            String reference = (String) request.get("reference");
            String notes = (String) request.get("notes");

            if (fromWarehouseId.equals(toWarehouseId)) {
                return ResponseEntity.badRequest().body("Cannot transfer to the same warehouse");
            }

            Product product = productRepo.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
            Warehouse fromWarehouse = warehouseRepo.findById(fromWarehouseId)
                .orElseThrow(() -> new RuntimeException("From warehouse not found"));
            Warehouse toWarehouse = warehouseRepo.findById(toWarehouseId)
                .orElseThrow(() -> new RuntimeException("To warehouse not found"));

            // Check from warehouse has enough stock
            InventoryId fromInvId = new InventoryId();
            fromInvId.setWarehouseId(fromWarehouseId);
            fromInvId.setProductId(productId);
            
            Inventory fromInventory = inventoryRepo.findById(fromInvId)
                .orElseThrow(() -> new RuntimeException("No stock available in source warehouse"));
            
            if (fromInventory.getQuantity() < quantity) {
                return ResponseEntity.badRequest()
                    .body("Insufficient stock. Available: " + fromInventory.getQuantity());
            }

            // Create transfer
            StockTransfer transfer = new StockTransfer();
            transfer.setProduct(product);
            transfer.setFromWarehouse(fromWarehouse);
            transfer.setToWarehouse(toWarehouse);
            transfer.setQuantity(quantity);
            transfer.setStatus(StockTransfer.TransferStatus.COMPLETED);
            transfer.setReference(reference);
            transfer.setNotes(notes);
            transfer.setTransferDate(LocalDateTime.now());
            transfer.setCreatedAt(LocalDateTime.now());

            // Update from warehouse inventory (deduct)
            fromInventory.setQuantity(fromInventory.getQuantity() - quantity);
            inventoryRepo.save(fromInventory);

            // Update to warehouse inventory (add)
            InventoryId toInvId = new InventoryId();
            toInvId.setWarehouseId(toWarehouseId);
            toInvId.setProductId(productId);
            
            Inventory toInventory = inventoryRepo.findById(toInvId)
                .orElse(new Inventory());
            
            if (toInventory.getId() == null) {
                toInventory.setId(toInvId);
                toInventory.setQuantity(0);
            }
            
            toInventory.setQuantity(toInventory.getQuantity() + quantity);
            inventoryRepo.save(toInventory);

            return ResponseEntity.ok(transferRepo.save(transfer));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete stock transfer", description = "Delete a stock transfer record by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Stock transfer deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Stock transfer not found")
    })
    public ResponseEntity<Void> delete(
        @Parameter(description = "Transfer ID", required = true) @PathVariable Long id) {
        if (!transferRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        transferRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
