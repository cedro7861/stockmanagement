package com.stockmanagement.stockmanagement.controller;

import java.util.List;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.stockmanagement.stockmanagement.model.Warehouse;
import com.stockmanagement.stockmanagement.repository.WarehouseRepository;

@RestController
@RequestMapping("/api/warehouses")
@Tag(name = "Warehouses", description = "Warehouse management endpoints")
@SecurityRequirement(name = "bearerAuth")
public class WarehouseController {

    private final WarehouseRepository repo;

    public WarehouseController(WarehouseRepository repo) { this.repo = repo; }

    @GetMapping
    @Operation(summary = "Get all warehouses", description = "Retrieve a list of all warehouses")
    @ApiResponse(responseCode = "200", description = "Warehouses retrieved successfully")
    public List<Warehouse> getAll() { return repo.findAll(); }

    @GetMapping("/{id}")
    @Operation(summary = "Get warehouse by ID", description = "Retrieve a single warehouse by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Warehouse found",
            content = @Content(schema = @Schema(implementation = Warehouse.class))),
        @ApiResponse(responseCode = "404", description = "Warehouse not found",
            content = @Content)
    })
    public ResponseEntity<Warehouse> getOne(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create warehouse", description = "Create a new warehouse")
    @ApiResponse(responseCode = "200", description = "Warehouse created successfully",
        content = @Content(schema = @Schema(implementation = Warehouse.class)))
    public ResponseEntity<Warehouse> create(@RequestBody Warehouse w) {
        if (w.getId() != null) w.setId(null);
        return ResponseEntity.ok(repo.save(w));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update warehouse", description = "Update an existing warehouse by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Warehouse updated successfully",
            content = @Content(schema = @Schema(implementation = Warehouse.class))),
        @ApiResponse(responseCode = "404", description = "Warehouse not found",
            content = @Content)
    })
    public ResponseEntity<Warehouse> update(@PathVariable Long id, @RequestBody Warehouse w) {
        return repo.findById(id).map(existing -> {
            existing.setName(w.getName());
            existing.setLocation(w.getLocation());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete warehouse", description = "Delete a warehouse by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Warehouse deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Warehouse not found")
    })
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
