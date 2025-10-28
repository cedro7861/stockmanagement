package com.stockmanagement.stockmanagement.model;

import java.time.LocalDateTime;

import com.stockmanagement.stockmanagement.model.enums.SOStatus;

import jakarta.persistence.*;

@Entity
@Table(name = "sales_orders")
public class SalesOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "so_number", nullable = false, unique = true)
    private String soNumber;

    @Column(name = "customer_id")
    private Long customerId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SOStatus status = SOStatus.DRAFT;

    @Column(name = "ordered_at")
    private LocalDateTime orderedAt;

    @Column(name = "fulfilled_at")
    private LocalDateTime fulfilledAt;

    private String notes;

    @Column(name = "created_by")
    private Long createdBy;

    public SalesOrder() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getSoNumber() { return soNumber; }
    public void setSoNumber(String soNumber) { this.soNumber = soNumber; }
    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public SOStatus getStatus() { return status; }
    public void setStatus(SOStatus status) { this.status = status; }
    public LocalDateTime getOrderedAt() { return orderedAt; }
    public void setOrderedAt(LocalDateTime orderedAt) { this.orderedAt = orderedAt; }
    public LocalDateTime getFulfilledAt() { return fulfilledAt; }
    public void setFulfilledAt(LocalDateTime fulfilledAt) { this.fulfilledAt = fulfilledAt; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public Long getCreatedBy() { return createdBy; }
    public void setCreatedBy(Long createdBy) { this.createdBy = createdBy; }
}
