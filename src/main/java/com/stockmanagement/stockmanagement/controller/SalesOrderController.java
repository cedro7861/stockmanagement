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

import com.stockmanagement.stockmanagement.model.SalesOrder;
import com.stockmanagement.stockmanagement.repository.SalesOrderRepository;

@RestController
@RequestMapping("/api/sales-orders")
@Tag(name = "Sales Orders", description = "Manage sales orders to customers")
@SecurityRequirement(name = "bearerAuth")
public class SalesOrderController {

    private final SalesOrderRepository repo;

    public SalesOrderController(SalesOrderRepository repo) { this.repo = repo; }

    @GetMapping
    @Operation(summary = "Get all sales orders", description = "Retrieve all sales orders")
    @ApiResponse(responseCode = "200", description = "Sales orders retrieved successfully")
    public List<SalesOrder> getAll() { return repo.findAll(); }

    @GetMapping("/{id}")
    @Operation(summary = "Get sales order by ID", description = "Retrieve a single sales order by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Sales order found",
            content = @Content(schema = @Schema(implementation = SalesOrder.class))),
        @ApiResponse(responseCode = "404", description = "Sales order not found",
            content = @Content)
    })
    public ResponseEntity<SalesOrder> getOne(
        @Parameter(description = "Sales Order ID", required = true) @PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create sales order", description = "Create a new sales order")
    @ApiResponse(responseCode = "200", description = "Sales order created successfully",
        content = @Content(schema = @Schema(implementation = SalesOrder.class)))
    public ResponseEntity<SalesOrder> create(@RequestBody SalesOrder so) {
        if (so.getId() != null) so.setId(null);
        return ResponseEntity.ok(repo.save(so));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update sales order", description = "Update an existing sales order by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Sales order updated successfully",
            content = @Content(schema = @Schema(implementation = SalesOrder.class))),
        @ApiResponse(responseCode = "404", description = "Sales order not found",
            content = @Content)
    })
    public ResponseEntity<SalesOrder> update(
        @Parameter(description = "Sales Order ID", required = true) @PathVariable Long id,
        @RequestBody SalesOrder so) {
        return repo.findById(id).map(existing -> {
            existing.setSoNumber(so.getSoNumber());
            existing.setCustomerId(so.getCustomerId());
            existing.setStatus(so.getStatus());
            existing.setOrderedAt(so.getOrderedAt());
            existing.setFulfilledAt(so.getFulfilledAt());
            existing.setNotes(so.getNotes());
            existing.setCreatedBy(so.getCreatedBy());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete sales order", description = "Delete a sales order by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Sales order deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Sales order not found")
    })
    public ResponseEntity<Void> delete(
        @Parameter(description = "Sales Order ID", required = true) @PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
