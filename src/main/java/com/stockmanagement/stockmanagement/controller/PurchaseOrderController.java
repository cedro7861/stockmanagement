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

import com.stockmanagement.stockmanagement.model.PurchaseOrder;
import com.stockmanagement.stockmanagement.repository.PurchaseOrderRepository;

@RestController
@RequestMapping("/api/purchase-orders")
@Tag(name = "Purchase Orders", description = "Manage purchase orders from suppliers")
@SecurityRequirement(name = "bearerAuth")
public class PurchaseOrderController {

    private final PurchaseOrderRepository repo;

    public PurchaseOrderController(PurchaseOrderRepository repo) { this.repo = repo; }

    @GetMapping
    @Operation(summary = "Get all purchase orders", description = "Retrieve all purchase orders")
    @ApiResponse(responseCode = "200", description = "Purchase orders retrieved successfully")
    public List<PurchaseOrder> getAll() { return repo.findAll(); }

    @GetMapping("/{id}")
    @Operation(summary = "Get purchase order by ID", description = "Retrieve a single purchase order by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Purchase order found",
            content = @Content(schema = @Schema(implementation = PurchaseOrder.class))),
        @ApiResponse(responseCode = "404", description = "Purchase order not found",
            content = @Content)
    })
    public ResponseEntity<PurchaseOrder> getOne(
        @Parameter(description = "Purchase Order ID", required = true) @PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create purchase order", description = "Create a new purchase order")
    @ApiResponse(responseCode = "200", description = "Purchase order created successfully",
        content = @Content(schema = @Schema(implementation = PurchaseOrder.class)))
    public ResponseEntity<PurchaseOrder> create(@RequestBody PurchaseOrder po) {
        if (po.getId() != null) po.setId(null);
        return ResponseEntity.ok(repo.save(po));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update purchase order", description = "Update an existing purchase order by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Purchase order updated successfully",
            content = @Content(schema = @Schema(implementation = PurchaseOrder.class))),
        @ApiResponse(responseCode = "404", description = "Purchase order not found",
            content = @Content)
    })
    public ResponseEntity<PurchaseOrder> update(
        @Parameter(description = "Purchase Order ID", required = true) @PathVariable Long id,
        @RequestBody PurchaseOrder po) {
        return repo.findById(id).map(existing -> {
            existing.setPoNumber(po.getPoNumber());
            existing.setSupplierId(po.getSupplierId());
            existing.setStatus(po.getStatus());
            existing.setOrderedAt(po.getOrderedAt());
            existing.setReceivedAt(po.getReceivedAt());
            existing.setNotes(po.getNotes());
            existing.setCreatedBy(po.getCreatedBy());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete purchase order", description = "Delete a purchase order by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Purchase order deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Purchase order not found")
    })
    public ResponseEntity<Void> delete(
        @Parameter(description = "Purchase Order ID", required = true) @PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
