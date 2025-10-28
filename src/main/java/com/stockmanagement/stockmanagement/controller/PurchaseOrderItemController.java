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

import com.stockmanagement.stockmanagement.model.PurchaseOrderItem;
import com.stockmanagement.stockmanagement.repository.PurchaseOrderItemRepository;

@RestController
@RequestMapping("/api/purchase-order-items")
@Tag(name = "Purchase Order Items", description = "Manage line items for purchase orders")
@SecurityRequirement(name = "bearerAuth")
public class PurchaseOrderItemController {

    private final PurchaseOrderItemRepository repo;

    public PurchaseOrderItemController(PurchaseOrderItemRepository repo) { this.repo = repo; }

    @GetMapping
    @Operation(summary = "Get all purchase order items", description = "Retrieve all purchase order items")
    @ApiResponse(responseCode = "200", description = "Purchase order items retrieved successfully")
    public List<PurchaseOrderItem> getAll() { return repo.findAll(); }

    @GetMapping("/by-po/{poId}")
    @Operation(summary = "Get items by purchase order", description = "Retrieve all line items for a specific purchase order")
    @ApiResponse(responseCode = "200", description = "Purchase order items retrieved successfully")
    public List<PurchaseOrderItem> byPo(
        @Parameter(description = "Purchase Order ID", required = true) @PathVariable Long poId) {
        return repo.findByPurchaseOrderId(poId);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get purchase order item by ID", description = "Retrieve a single purchase order item by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Purchase order item found",
            content = @Content(schema = @Schema(implementation = PurchaseOrderItem.class))),
        @ApiResponse(responseCode = "404", description = "Purchase order item not found",
            content = @Content)
    })
    public ResponseEntity<PurchaseOrderItem> getOne(
        @Parameter(description = "Purchase Order Item ID", required = true) @PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create purchase order item", description = "Create a new line item for a purchase order")
    @ApiResponse(responseCode = "200", description = "Purchase order item created successfully",
        content = @Content(schema = @Schema(implementation = PurchaseOrderItem.class)))
    public ResponseEntity<PurchaseOrderItem> create(@RequestBody PurchaseOrderItem item) {
        if (item.getId() != null) item.setId(null);
        return ResponseEntity.ok(repo.save(item));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update purchase order item", description = "Update an existing purchase order item by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Purchase order item updated successfully",
            content = @Content(schema = @Schema(implementation = PurchaseOrderItem.class))),
        @ApiResponse(responseCode = "404", description = "Purchase order item not found",
            content = @Content)
    })
    public ResponseEntity<PurchaseOrderItem> update(
        @Parameter(description = "Purchase Order Item ID", required = true) @PathVariable Long id,
        @RequestBody PurchaseOrderItem item) {
        return repo.findById(id).map(existing -> {
            existing.setPurchaseOrderId(item.getPurchaseOrderId());
            existing.setProductId(item.getProductId());
            existing.setOrderedQty(item.getOrderedQty());
            existing.setReceivedQty(item.getReceivedQty());
            existing.setUnitCost(item.getUnitCost());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete purchase order item", description = "Delete a purchase order item by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Purchase order item deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Purchase order item not found")
    })
    public ResponseEntity<Void> delete(
        @Parameter(description = "Purchase Order Item ID", required = true) @PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
