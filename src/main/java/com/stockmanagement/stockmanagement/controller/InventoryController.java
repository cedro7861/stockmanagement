package com.stockmanagement.stockmanagement.controller;

import java.util.List;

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

import com.stockmanagement.stockmanagement.dto.InventoryUpsertRequest;
import com.stockmanagement.stockmanagement.model.Inventory;
import com.stockmanagement.stockmanagement.model.InventoryId;
import com.stockmanagement.stockmanagement.repository.InventoryRepository;

@RestController
@RequestMapping("/api/inventory")
@Tag(name = "Inventory", description = "Inventory management endpoints for tracking stock levels")
@SecurityRequirement(name = "bearerAuth")
public class InventoryController {

    private final InventoryRepository repo;

    public InventoryController(InventoryRepository repo) { this.repo = repo; }

    @GetMapping
    @Operation(summary = "Get all inventory", description = "Retrieve all inventory records across all warehouses")
    @ApiResponse(responseCode = "200", description = "Inventory records retrieved successfully")
    public List<Inventory> getAll() { return repo.findAll(); }

    @GetMapping("/warehouse/{warehouseId}")
    @Operation(summary = "Get inventory by warehouse", description = "Retrieve all inventory records for a specific warehouse")
    @ApiResponse(responseCode = "200", description = "Warehouse inventory retrieved successfully")
    public List<Inventory> byWarehouse(
        @Parameter(description = "Warehouse ID", required = true) @PathVariable Long warehouseId) {
        return repo.findByIdWarehouseId(warehouseId);
    }

    @GetMapping("/product/{productId}")
    @Operation(summary = "Get inventory by product", description = "Retrieve inventory records for a specific product across all warehouses")
    @ApiResponse(responseCode = "200", description = "Product inventory retrieved successfully")
    public List<Inventory> byProduct(
        @Parameter(description = "Product ID", required = true) @PathVariable Long productId) {
        return repo.findByIdProductId(productId);
    }

    @PutMapping
    @Operation(summary = "Create or update inventory", description = "Create new inventory record or update existing quantity")
    @ApiResponse(responseCode = "200", description = "Inventory upserted successfully",
        content = @Content(schema = @Schema(implementation = Inventory.class)))
    public ResponseEntity<Inventory> upsert(@RequestBody InventoryUpsertRequest req) {
        InventoryId id = new InventoryId(req.getWarehouseId(), req.getProductId());
        Inventory inv = repo.findById(id).orElse(new Inventory(id, 0));
        inv.setQuantity(req.getQuantity());
        return ResponseEntity.ok(repo.save(inv));
    }

    @DeleteMapping
    @Operation(summary = "Delete inventory record", description = "Delete an inventory record by warehouse and product ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Inventory record deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Inventory record not found")
    })
    public ResponseEntity<Void> delete(
        @Parameter(description = "Warehouse ID", required = true) @RequestParam Long warehouseId,
        @Parameter(description = "Product ID", required = true) @RequestParam Long productId) {
        InventoryId id = new InventoryId(warehouseId, productId);
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
