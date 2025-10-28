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

import com.stockmanagement.stockmanagement.model.Supplier;
import com.stockmanagement.stockmanagement.repository.SupplierRepository;

@RestController
@RequestMapping("/api/suppliers")
@Tag(name = "Suppliers", description = "Supplier management endpoints")
@SecurityRequirement(name = "bearerAuth")
public class SupplierController {

    private final SupplierRepository repo;

    public SupplierController(SupplierRepository repo) { this.repo = repo; }

    @GetMapping
    @Operation(summary = "Get all suppliers", description = "Retrieve a list of all suppliers")
    @ApiResponse(responseCode = "200", description = "Suppliers retrieved successfully")
    public List<Supplier> getAll() { return repo.findAll(); }

    @GetMapping("/{id}")
    @Operation(summary = "Get supplier by ID", description = "Retrieve a single supplier by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Supplier found",
            content = @Content(schema = @Schema(implementation = Supplier.class))),
        @ApiResponse(responseCode = "404", description = "Supplier not found",
            content = @Content)
    })
    public ResponseEntity<Supplier> getOne(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create supplier", description = "Create a new supplier")
    @ApiResponse(responseCode = "200", description = "Supplier created successfully",
        content = @Content(schema = @Schema(implementation = Supplier.class)))
    public ResponseEntity<Supplier> create(@RequestBody Supplier s) {
        if (s.getId() != null) s.setId(null);
        return ResponseEntity.ok(repo.save(s));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update supplier", description = "Update an existing supplier by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Supplier updated successfully",
            content = @Content(schema = @Schema(implementation = Supplier.class))),
        @ApiResponse(responseCode = "404", description = "Supplier not found",
            content = @Content)
    })
    public ResponseEntity<Supplier> update(@PathVariable Long id, @RequestBody Supplier s) {
        return repo.findById(id).map(existing -> {
            existing.setName(s.getName());
            existing.setEmail(s.getEmail());
            existing.setPhone(s.getPhone());
            existing.setAddress(s.getAddress());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete supplier", description = "Delete a supplier by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Supplier deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Supplier not found")
    })
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
