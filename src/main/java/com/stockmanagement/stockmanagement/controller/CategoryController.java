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

import com.stockmanagement.stockmanagement.model.Category;
import com.stockmanagement.stockmanagement.repository.CategoryRepository;

@RestController
@RequestMapping("/api/categories")
@Tag(name = "Categories", description = "Product category management endpoints")
@SecurityRequirement(name = "bearerAuth")
public class CategoryController {

    private final CategoryRepository repo;

    public CategoryController(CategoryRepository repo) { this.repo = repo; }

    @GetMapping
    @Operation(summary = "Get all categories", description = "Retrieve a list of all product categories")
    @ApiResponse(responseCode = "200", description = "Categories retrieved successfully")
    public List<Category> getAll() { return repo.findAll(); }

    @GetMapping("/{id}")
    @Operation(summary = "Get category by ID", description = "Retrieve a single category by its ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Category found",
            content = @Content(schema = @Schema(implementation = Category.class))),
        @ApiResponse(responseCode = "404", description = "Category not found",
            content = @Content)
    })
    public ResponseEntity<Category> getOne(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @Operation(summary = "Create category", description = "Create a new product category")
    @ApiResponse(responseCode = "200", description = "Category created successfully",
        content = @Content(schema = @Schema(implementation = Category.class)))
    public ResponseEntity<?> create(@RequestBody Category c) {
        if (c.getId() != null) c.setId(null);
        return ResponseEntity.ok(repo.save(c));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update category", description = "Update an existing category by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Category updated successfully",
            content = @Content(schema = @Schema(implementation = Category.class))),
        @ApiResponse(responseCode = "404", description = "Category not found",
            content = @Content)
    })
    public ResponseEntity<Category> update(@PathVariable Long id, @RequestBody Category c) {
        return repo.findById(id).map(existing -> {
            existing.setName(c.getName());
            existing.setDescription(c.getDescription());
            return ResponseEntity.ok(repo.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete category", description = "Delete a category by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Category deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Category not found")
    })
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
