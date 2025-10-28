package com.stockmanagement.stockmanagement.model;

import jakarta.persistence.*;

@Entity
@Table(name = "inventory")
public class Inventory {

    @EmbeddedId
    private InventoryId id;

    @Column(nullable = false)
    private Integer quantity = 0;

    public Inventory() {}

    public Inventory(InventoryId id, Integer quantity) {
        this.id = id;
        this.quantity = quantity;
    }

    public InventoryId getId() { return id; }
    public void setId(InventoryId id) { this.id = id; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
}
