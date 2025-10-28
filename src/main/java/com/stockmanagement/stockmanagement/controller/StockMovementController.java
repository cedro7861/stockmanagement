package com.stockmanagement.stockmanagement.controller;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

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

import com.stockmanagement.stockmanagement.model.StockMovement;
import com.stockmanagement.stockmanagement.model.Product;
import com.stockmanagement.stockmanagement.model.Warehouse;
import com.stockmanagement.stockmanagement.model.Inventory;
import com.stockmanagement.stockmanagement.model.InventoryId;
import com.stockmanagement.stockmanagement.repository.StockMovementRepository;
import com.stockmanagement.stockmanagement.repository.ProductRepository;
import com.stockmanagement.stockmanagement.repository.WarehouseRepository;
import com.stockmanagement.stockmanagement.repository.InventoryRepository;

@RestController
@RequestMapping("/api/stock-movements")
@Tag(name = "Stock Movements", description = "Track stock IN/OUT movements and generate reports")
@SecurityRequirement(name = "bearerAuth")
public class StockMovementController {

    private final StockMovementRepository movementRepo;
    private final ProductRepository productRepo;
    private final WarehouseRepository warehouseRepo;
    private final InventoryRepository inventoryRepo;

    public StockMovementController(StockMovementRepository movementRepo, 
                                   ProductRepository productRepo,
                                   WarehouseRepository warehouseRepo,
                                   InventoryRepository inventoryRepo) {
        this.movementRepo = movementRepo;
        this.productRepo = productRepo;
        this.warehouseRepo = warehouseRepo;
        this.inventoryRepo = inventoryRepo;
    }

    @GetMapping
    @Operation(summary = "Get all stock movements", description = "Retrieve all stock movement records")
    @ApiResponse(responseCode = "200", description = "Stock movements retrieved successfully")
    public List<StockMovement> getAll() {
        return movementRepo.findAll();
    }

    @GetMapping("/product/{productId}")
    @Operation(summary = "Get movements by product", description = "Retrieve stock movements for a specific product")
    @ApiResponse(responseCode = "200", description = "Product movements retrieved successfully")
    public List<StockMovement> getByProduct(
        @Parameter(description = "Product ID", required = true) @PathVariable Long productId) {
        return movementRepo.findByProductIdOrderByMovementDateDesc(productId);
    }

    @GetMapping("/warehouse/{warehouseId}")
    @Operation(summary = "Get movements by warehouse", description = "Retrieve stock movements for a specific warehouse")
    @ApiResponse(responseCode = "200", description = "Warehouse movements retrieved successfully")
    public List<StockMovement> getByWarehouse(
        @Parameter(description = "Warehouse ID", required = true) @PathVariable Long warehouseId) {
        return movementRepo.findByWarehouseIdOrderByMovementDateDesc(warehouseId);
    }

    @GetMapping("/range")
    @Operation(summary = "Get movements by date range", description = "Retrieve stock movements within a date range")
    @ApiResponse(responseCode = "200", description = "Date range movements retrieved successfully")
    public List<StockMovement> getByDateRange(
            @Parameter(description = "Start date (ISO format)", required = true) @RequestParam String start,
            @Parameter(description = "End date (ISO format)", required = true) @RequestParam String end) {
        LocalDateTime startDate = LocalDateTime.parse(start);
        LocalDateTime endDate = LocalDateTime.parse(end);
        return movementRepo.findMovementsByDateRange(startDate, endDate);
    }

    @GetMapping("/monthly-report")
    @Operation(summary = "Get monthly stock report", description = "Generate a monthly report of stock movements with statistics")
    @ApiResponse(responseCode = "200", description = "Monthly report generated successfully")
    public ResponseEntity<Map<String, Object>> getMonthlyReport(
            @Parameter(description = "Year (defaults to current year)") @RequestParam(required = false) Integer year,
            @Parameter(description = "Month (1-12, defaults to current month)") @RequestParam(required = false) Integer month) {
        
        YearMonth targetMonth = (year != null && month != null) 
            ? YearMonth.of(year, month)
            : YearMonth.now();
        
        LocalDateTime start = targetMonth.atDay(1).atStartOfDay();
        LocalDateTime end = targetMonth.atEndOfMonth().atTime(23, 59, 59);
        
        List<StockMovement> movements = movementRepo.findMovementsByDateRange(start, end);
        
        Map<String, Object> report = new HashMap<>();
        report.put("year", targetMonth.getYear());
        report.put("month", targetMonth.getMonthValue());
        report.put("monthName", targetMonth.getMonth().toString());
        
        int totalIn = movements.stream()
            .filter(m -> m.getType() == StockMovement.MovementType.IN)
            .mapToInt(StockMovement::getQuantity)
            .sum();
        
        int totalOut = movements.stream()
            .filter(m -> m.getType() == StockMovement.MovementType.OUT)
            .mapToInt(StockMovement::getQuantity)
            .sum();
        
        report.put("totalStockIn", totalIn);
        report.put("totalStockOut", totalOut);
        report.put("netMovement", totalIn - totalOut);
        report.put("totalTransactions", movements.size());
        report.put("movements", movements);
        
        return ResponseEntity.ok(report);
    }

    @PostMapping
    @Operation(summary = "Create stock movement", description = "Record a new stock IN/OUT movement and update inventory")
    @ApiResponse(responseCode = "200", description = "Stock movement created successfully",
        content = @Content(schema = @Schema(implementation = StockMovement.class)))
    public ResponseEntity<StockMovement> create(@RequestBody Map<String, Object> request) {
        Long productId = Long.valueOf(request.get("productId").toString());
        Long warehouseId = Long.valueOf(request.get("warehouseId").toString());
        Integer quantity = Integer.valueOf(request.get("quantity").toString());
        String type = request.get("type").toString();
        String reference = (String) request.get("reference");
        String notes = (String) request.get("notes");
        
        Product product = productRepo.findById(productId)
            .orElseThrow(() -> new RuntimeException("Product not found"));
        Warehouse warehouse = warehouseRepo.findById(warehouseId)
            .orElseThrow(() -> new RuntimeException("Warehouse not found"));
        
        // Create movement record
        StockMovement movement = new StockMovement();
        movement.setProduct(product);
        movement.setWarehouse(warehouse);
        movement.setQuantity(quantity);
        movement.setType(StockMovement.MovementType.valueOf(type));
        movement.setReference(reference);
        movement.setNotes(notes);
        movement.setMovementDate(LocalDateTime.now());
        movement.setCreatedAt(LocalDateTime.now());
        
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
        
        if (type.equals("IN")) {
            inventory.setQuantity(inventory.getQuantity() + quantity);
        } else {
            inventory.setQuantity(Math.max(0, inventory.getQuantity() - quantity));
        }
        
        inventoryRepo.save(inventory);
        
        return ResponseEntity.ok(movementRepo.save(movement));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete stock movement", description = "Delete a stock movement record by ID")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "204", description = "Stock movement deleted successfully"),
        @ApiResponse(responseCode = "404", description = "Stock movement not found")
    })
    public ResponseEntity<Void> delete(
        @Parameter(description = "Movement ID", required = true) @PathVariable Long id) {
        if (!movementRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        movementRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
