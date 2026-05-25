package com.ach.project.entities.repositories;

import com.ach.project.entities.models.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    List<Complaint> findByEmployeeId(Long emplId);

    List<Complaint> findByAssetId(Long assetId);

    List<Complaint> findByStatus(Complaint.Status status);

    List<Complaint> findByEmployeeIdAndStatus(Long emplId, Complaint.Status status);

    List<Complaint> findByEmployeeDepartmentId(Long deptId);

    List<Complaint> findByTitleContainingIgnoreCase(String title);

    long countByStatus(Complaint.Status status);

    long countByEmployeeId(Long emplId);

    long countByEmployeeIdAndStatus(Long emplId, Complaint.Status status);

    long countByEmployeeDepartmentId(Long deptId);

    long countByEmployeeDepartmentIdAndStatus(Long deptId, Complaint.Status status);
}
