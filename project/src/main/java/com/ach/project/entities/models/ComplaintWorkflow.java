package com.ach.project.entities.models;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Table(name = "complaint_workflows")
public class ComplaintWorkflow {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "workflow_id")
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "complaint_id", nullable = false)
    @JsonIgnoreProperties({"asset", "employee"})
    private Complaint complaint;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "empl_id", nullable = false)
    private Employee employee;

    @Column(name = "old_status", length = 30)
    private String oldStatus;

    @Column(name = "current_status", nullable = false, length = 30)
    private String currentStatus;

    @Column(name = "changed_at")
    private LocalDateTime changedAt = LocalDateTime.now();
}
