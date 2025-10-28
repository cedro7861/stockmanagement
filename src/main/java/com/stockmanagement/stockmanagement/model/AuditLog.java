package com.stockmanagement.stockmanagement.model;

import java.time.LocalDateTime;

import com.stockmanagement.stockmanagement.model.enums.AuditAction;

import jakarta.persistence.*;

@Entity
@Table(name = "audit_log")
public class AuditLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String entity;

    @Column(name = "entity_id", nullable = false)
    private Long entityId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AuditAction action;

    // Persist JSON as string (DB column type JSON compatible)
    @Column(name = "changes_json", columnDefinition = "TEXT")
    private String changesJson;

    @Column(name = "acted_by")
    private Long actedBy;

    @Column(name = "acted_at")
    private LocalDateTime actedAt = LocalDateTime.now();

    public AuditLog() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getEntity() { return entity; }
    public void setEntity(String entity) { this.entity = entity; }
    public Long getEntityId() { return entityId; }
    public void setEntityId(Long entityId) { this.entityId = entityId; }
    public AuditAction getAction() { return action; }
    public void setAction(AuditAction action) { this.action = action; }
    public String getChangesJson() { return changesJson; }
    public void setChangesJson(String changesJson) { this.changesJson = changesJson; }
    public Long getActedBy() { return actedBy; }
    public void setActedBy(Long actedBy) { this.actedBy = actedBy; }
    public LocalDateTime getActedAt() { return actedAt; }
    public void setActedAt(LocalDateTime actedAt) { this.actedAt = actedAt; }
}
