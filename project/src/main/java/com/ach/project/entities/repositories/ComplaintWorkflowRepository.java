package com.ach.project.entities.repositories;

import com.ach.project.entities.models.ComplaintWorkflow;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComplaintWorkflowRepository extends JpaRepository<ComplaintWorkflow, Long> {

    List<ComplaintWorkflow> findByComplaintIdOrderByChangedAtAsc(Long complaintId);

    long countByComplaintId(Long complaintId);
}
