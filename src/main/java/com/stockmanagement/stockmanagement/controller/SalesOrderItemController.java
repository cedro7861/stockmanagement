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

import com.stockmanagement.stockmanagement.model.SalesOrderItem;
import com.stockmanagement.stockmanagement.repository.SalesOrderItemRepository;

@RestController
@RequestMapping("/api/sales-order-items")
@Tag(name = "Sales Order Items", description = "Manage line items for sales orders")
@SecurityRequirement(name = "bearerAuth")
public class SalesOrderItemController {

    private final SalesOrderItemRepository repo;

    public SalesOrderItemController(SalesOrderItemRepository repo) { this.repo = repo; }

    @GetMapping
    @Operation(summary = "Get all sales order items", description = "Retrieve all sales order items")
    @ApiResponse(responseCode = "200", description = "Sales order items retrieved successfully")
    public List<SalesOrderItem> getAll() { return repo.findAll(); }

    @GetMapping("/{id}")
    @Operation(summary = "Get sales order item by ID", description = "Retrieve a single sales order item by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Sales order item found",
            content = @Content(schema = @Schema(implementation = SalesOrderItem.class))),
        @ApiResponse(responseCode = "404", description = "Sales order item not found",
            content = @Content)
    })
    public ResponseEntity<SalesOrderItem> getOne(
        @Parameter(description = "Sales Order Item ID", required = true) @PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create sales order item", description = "Create a new line item for a sales order")
    @ApiResponse(responseCode = "200", description = "Sales order item created successfully",
        content = @Content(schema = @Schema(implementation = SalesOrderItem.class)))
    public ResponseEntity<SalesOrderItem> create(@RequestBody SalesOrderItem item) {
        if (item.getId() != null) item.setId(null);
        return ResponseEntity.ok(repo.save(item));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update sales order item", description = "Update an existing sales order item by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Sales order item updated successfully",
            content = @Content(schema = @Schema(implementation = SalesOrderItem.class))),
        @ApiResponse(responseCode = "404", description = "Sales order item not found",
            content = @Content)
    })
    public ResponseEntity<SalesOrderItem> update(
        @Parameter(description = "Sales Order Item ID", required = true) @PathVariable Long id,
        @RequestBody SalesOrderItem item) {
        return repo.findById(id).map(existing -> {
            existing.setSalesOrderId(item.getSalesOrderId());
            existing.setProductId(item.getProductId());
            existing.setQuantity(item.getQuantity());
            existing.setUnitPrice(item.getUnitPrice());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete sales order item", description = "Delete a sales order item by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Sales order item deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Sales order item not found")
    })
    public ResponseEntity<Void> delete(
        @Parameter(description = "Sales Order Item ID", required = true) @PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
