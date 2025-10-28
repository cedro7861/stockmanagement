package com.stockmanagement.stockmanagement.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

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

import com.stockmanagement.stockmanagement.model.StockAdjustment;
import com.stockmanagement.stockmanagement.model.Inventory;
import com.stockmanagement.stockmanagement.model.InventoryId;
import com.stockmanagement.stockmanagement.model.enums.AdjustmentReason;
import com.stockmanagement.stockmanagement.repository.StockAdjustmentRepository;
import com.stockmanagement.stockmanagement.repository.InventoryRepository;

@RestController
@RequestMapping("/api/stock-adjustments")
@Tag(name = "Stock Adjustments", description = "Manage manual stock adjustments for inventory corrections")
@SecurityRequirement(name = "bearerAuth")
public class StockAdjustmentController {

    private final StockAdjustmentRepository repo;
    private final InventoryRepository inventoryRepo;

    public StockAdjustmentController(StockAdjustmentRepository repo, InventoryRepository inventoryRepo) {
        this.repo = repo;
        this.inventoryRepo = inventoryRepo;
    }

    @GetMapping
    @Operation(summary = "Get all stock adjustments", description = "Retrieve all stock adjustment records")
    @ApiResponse(responseCode = "200", description = "Stock adjustments retrieved successfully")
    public List<StockAdjustment> getAll() {
        return repo.findAll();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get stock adjustment by ID", description = "Retrieve a single stock adjustment by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Stock adjustment found",
            content = @Content(schema = @Schema(implementation = StockAdjustment.class))),
        @ApiResponse(responseCode = "404", description = "Stock adjustment not found",
            content = @Content)
    })
    public ResponseEntity<StockAdjustment> getOne(
        @Parameter(description = "Adjustment ID", required = true) @PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create stock adjustment", description = "Create a stock adjustment and update inventory (positive or negative delta)")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Stock adjustment created successfully",
            content = @Content(schema = @Schema(implementation = StockAdjustment.class))),
        @ApiResponse(responseCode = "400", description = "Invalid request or would result in negative inventory",
            content = @Content)
    })
    public ResponseEntity<?> create(@RequestBody Map<String, Object> request) {
        try {
            Long productId = Long.valueOf(request.get("productId").toString());
            Long warehouseId = Long.valueOf(request.get("warehouseId").toString());
            Integer delta = Integer.valueOf(request.get("delta").toString());
            String reasonStr = request.get("reason").toString();
            String reference = (String) request.get("reference");

            AdjustmentReason reason = AdjustmentReason.valueOf(reasonStr);

            // Create adjustment record
            StockAdjustment adjustment = new StockAdjustment();
            adjustment.setProductId(productId);
            adjustment.setWarehouseId(warehouseId);
            adjustment.setDelta(delta);
            adjustment.setReason(reason);
            adjustment.setReference(reference);
            adjustment.setAdjustedAt(LocalDateTime.now());

            // Update inventory
            InventoryId invId = new InventoryId();
            invId.setWarehouseId(warehouseId);
            invId.setProductId(productId);

            Inventory inventory = inventoryRepo.findById(invId)
                .orElse(new Inventory());

            if (inventory.getId() == null) {
                inventory.setId(invId);
                inventory.setQuantity(0);
            }

            int newQuantity = inventory.getQuantity() + delta;
            if (newQuantity < 0) {
                return ResponseEntity.badRequest()
                    .body("Adjustment would result in negative inventory");
            }

            inventory.setQuantity(newQuantity);
            inventoryRepo.save(inventory);

            return ResponseEntity.ok(repo.save(adjustment));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete stock adjustment", description = "Delete a stock adjustment record by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Stock adjustment deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Stock adjustment not found")
    })
    public ResponseEntity<Void> delete(
        @Parameter(description = "Adjustment ID", required = true) @PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
