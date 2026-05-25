package com.ach.project.controllers;

import com.ach.project.entities.models.Complaint;
import com.ach.project.entities.repositories.ComplaintWorkflowRepository;
import com.ach.project.service.ComplaintService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/complaints")
public class ComplaintController {

    public static class CreateComplaintRequest {
        public Long emplId;
        public Long assetId;
        public String title;
        public String description;
    }

    public static class ChangeStatusRequest {
        public Long emplId;
        public String status;
    }

    private final ComplaintService complaintService;
    private final ComplaintWorkflowRepository workflowRepository;

    public ComplaintController(ComplaintService complaintService,
                               ComplaintWorkflowRepository workflowRepository) {
        this.complaintService = complaintService;
        this.workflowRepository = workflowRepository;
    }

    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(complaintService.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return complaintService.getById(id)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(404).body("{\"error\":\"Complaint not found\"}"));
    }

    @GetMapping("/employee/{emplId}")
    public ResponseEntity<?> getByEmployee(@PathVariable Long emplId) {
        return ResponseEntity.ok(complaintService.getByEmployee(emplId));
    }

    @GetMapping("/asset/{assetId}")
    public ResponseEntity<?> getByAsset(@PathVariable Long assetId) {
        return ResponseEntity.ok(complaintService.getByAsset(assetId));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<?> getByStatus(@PathVariable Complaint.Status status) {
        return ResponseEntity.ok(complaintService.getByStatus(status));
    }

    @GetMapping("/department/{deptId}")
    public ResponseEntity<?> getByDepartment(@PathVariable Long deptId) {
        return ResponseEntity.ok(complaintService.getByDepartment(deptId));
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchByTitle(@RequestParam String title) {
        return ResponseEntity.ok(complaintService.searchByTitle(title));
    }

    @GetMapping("/{id}/workflow")
    public ResponseEntity<?> getWorkflow(@PathVariable Long id) {
        return ResponseEntity.ok(workflowRepository.findByComplaintIdOrderByChangedAtAsc(id));
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getGlobalStats() {
        Map<String, Long> stats = new HashMap<>();
        for (Complaint.Status s : Complaint.Status.values()) {
            stats.put(s.name(), complaintService.countByStatus(s));
        }
        stats.put("TOTAL", complaintService.getAll().stream().count());
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/stats/employee/{emplId}")
    public ResponseEntity<?> getEmployeeStats(@PathVariable Long emplId) {
        Map<String, Long> stats = new HashMap<>();
        for (Complaint.Status s : Complaint.Status.values()) {
            stats.put(s.name(), complaintService.countByEmployeeAndStatus(emplId, s));
        }
        stats.put("TOTAL", complaintService.countByEmployee(emplId));
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/stats/department/{deptId}")
    public ResponseEntity<?> getDepartmentStats(@PathVariable Long deptId) {
        Map<String, Long> stats = new HashMap<>();
        for (Complaint.Status s : Complaint.Status.values()) {
            stats.put(s.name(), complaintService.countByDepartmentAndStatus(deptId, s));
        }
        stats.put("TOTAL", complaintService.countByDepartment(deptId));
        return ResponseEntity.ok(stats);
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody CreateComplaintRequest req) {
        try {
            Complaint complaint = complaintService.createComplaint(
                    req.emplId, req.assetId, req.title, req.description
            );
            return ResponseEntity.ok(complaint);
        } catch (RuntimeException e) {
            String msg = e.getMessage();
            if (msg.contains("not found"))
                return ResponseEntity.status(404).body("{\"error\":\"" + msg + "\"}");
            if (msg.contains("not approved"))
                return ResponseEntity.status(403).body("{\"error\":\"" + msg + "\"}");
            return ResponseEntity.status(500).body("{\"error\":\"" + msg + "\"}");
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> changeStatus(@PathVariable Long id, @RequestBody ChangeStatusRequest req) {
        try {
            Complaint.Status newStatus = Complaint.Status.valueOf(req.status);
            return ResponseEntity.ok(complaintService.changeStatus(id, req.emplId, newStatus));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body("{\"error\":\"Invalid status\"}");
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            complaintService.deleteComplaint(id);
            return ResponseEntity.ok("{\"message\":\"Complaint deleted\"}");
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body("{\"error\":\"Complaint not found\"}");
        }
    }

    @PutMapping("/transfer")
    public ResponseEntity<?> transferComplaints(@RequestBody TransferRequest req) {
        try {
            return ResponseEntity.ok(complaintService.transferComplaintsWithAsset(req.assetId, req.newEmplId, req.changerEmplId));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    @PutMapping("/{id}/transfer")
    public ResponseEntity<?> transferSingleComplaint(@PathVariable Long id, @RequestBody SingleTransferRequest req) {
        try {
            return ResponseEntity.ok(complaintService.transferSingleComplaint(id, req.newEmplId, req.changerEmplId));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    public static class TransferRequest {
        public Long assetId;
        public Long newEmplId;
        public Long changerEmplId;
    }

    public static class SingleTransferRequest {
        public Long newEmplId;
        public Long changerEmplId;
    }
}
