package com.ach.project.service;

import com.ach.project.entities.models.*;
import com.ach.project.entities.repositories.*;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final ComplaintWorkflowRepository workflowRepository;
    private final EmployeeRepository employeeRepository;
    private final AssetRepository assetRepository;
    private final EmailService emailService;

    public ComplaintService(ComplaintRepository complaintRepository,
                            ComplaintWorkflowRepository workflowRepository,
                            EmployeeRepository employeeRepository,
                            AssetRepository assetRepository,
                            EmailService emailService) {
        this.complaintRepository = complaintRepository;
        this.workflowRepository = workflowRepository;
        this.employeeRepository = employeeRepository;
        this.assetRepository = assetRepository;
        this.emailService = emailService;
    }

    public Complaint createComplaint(Long emplId, Long assetId, String title, String description) {
        Employee emp = employeeRepository.findById(emplId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        if (emp.getAccountStatus() != Employee.AccountStatus.APPROVED)
            throw new RuntimeException("Account not approved");

        Asset asset = assetRepository.findById(assetId)
                .orElseThrow(() -> new RuntimeException("Asset not found"));

        Complaint complaint = new Complaint();
        complaint.setTitle(title);
        complaint.setDescription(description);
        complaint.setStatus(Complaint.Status.NEW);
        complaint.setAsset(asset);
        complaint.setEmployee(emp);
        complaint.setCreatedAt(LocalDateTime.now());

        Complaint saved = complaintRepository.save(complaint);

        ComplaintWorkflow wf = new ComplaintWorkflow();
        wf.setComplaint(saved);
        wf.setEmployee(emp);
        wf.setOldStatus(null);
        wf.setCurrentStatus("NEW");
        wf.setChangedAt(LocalDateTime.now());
        workflowRepository.save(wf);

        return saved;
    }

    public Complaint changeStatus(Long complaintId, Long emplId, Complaint.Status newStatus) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        Employee changer = employeeRepository.findById(emplId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        String oldStatus = complaint.getStatus().name();
        complaint.setStatus(newStatus);
        Complaint saved = complaintRepository.save(complaint);

        ComplaintWorkflow wf = new ComplaintWorkflow();
        wf.setComplaint(saved);
        wf.setEmployee(changer);
        wf.setOldStatus(oldStatus);
        wf.setCurrentStatus(newStatus.name());
        wf.setChangedAt(LocalDateTime.now());
        workflowRepository.save(wf);

        try {
            Employee author = saved.getEmployee();
            if (author != null && author.getEmail() != null) {
                emailService.sendEmail(
                        author.getEmail(),
                        "Complaint #" + saved.getId() + " status updated",
                        "Hello " + author.getName() + ",\n\n" +
                                "Your complaint \"" + saved.getTitle() + "\" has been updated.\n\n" +
                                "Previous status: " + oldStatus + "\n" +
                                "New status: " + newStatus.name() + "\n\n" +
                                "Changed by: " + changer.getName() + "\n\n" +
                                "Asset Complaint Hub"
                );
            }
        } catch (Exception ignored) {}

        return saved;
    }

    public Optional<Complaint> getById(Long id) {
        return complaintRepository.findById(id);
    }

    public List<Complaint> getAll() {
        return complaintRepository.findAll();
    }

    public List<Complaint> getByEmployee(Long emplId) {
        return complaintRepository.findByEmployeeId(emplId);
    }

    public List<Complaint> getByAsset(Long assetId) {
        return complaintRepository.findByAssetId(assetId);
    }

    public List<Complaint> getByStatus(Complaint.Status status) {
        return complaintRepository.findByStatus(status);
    }

    public List<Complaint> getByDepartment(Long deptId) {
        return complaintRepository.findByEmployeeDepartmentId(deptId);
    }

    public List<Complaint> getByEmployeeAndStatus(Long emplId, Complaint.Status status) {
        return complaintRepository.findByEmployeeIdAndStatus(emplId, status);
    }

    public List<Complaint> searchByTitle(String title) {
        return complaintRepository.findByTitleContainingIgnoreCase(title);
    }

    public long countByStatus(Complaint.Status status) {
        return complaintRepository.countByStatus(status);
    }

    public long countByEmployee(Long emplId) {
        return complaintRepository.countByEmployeeId(emplId);
    }

    public long countByEmployeeAndStatus(Long emplId, Complaint.Status status) {
        return complaintRepository.countByEmployeeIdAndStatus(emplId, status);
    }

    public long countByDepartment(Long deptId) {
        return complaintRepository.countByEmployeeDepartmentId(deptId);
    }

    public long countByDepartmentAndStatus(Long deptId, Complaint.Status status) {
        return complaintRepository.countByEmployeeDepartmentIdAndStatus(deptId, status);
    }

    public void deleteComplaint(Long id) {
        if (!complaintRepository.existsById(id))
            throw new RuntimeException("Complaint not found");
        complaintRepository.deleteById(id);
    }

    public List<Complaint> transferComplaintsWithAsset(Long assetId, Long newEmplId, Long changerEmplId) {
        Employee newOwner = employeeRepository.findById(newEmplId)
                .orElseThrow(() -> new RuntimeException("New employee not found"));

        Employee changer = employeeRepository.findById(changerEmplId)
                .orElseThrow(() -> new RuntimeException("Changer employee not found"));

        Asset asset = assetRepository.findById(assetId)
                .orElseThrow(() -> new RuntimeException("Asset not found"));

        List<Complaint> complaints = complaintRepository.findByAssetId(assetId);

        for (Complaint c : complaints) {
            transferOneComplaint(c, newOwner, changer, asset.getName());
        }

        return complaintRepository.findByAssetId(assetId);
    }

    public Complaint transferSingleComplaint(Long complaintId, Long newEmplId, Long changerEmplId) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        Employee newOwner = employeeRepository.findById(newEmplId)
                .orElseThrow(() -> new RuntimeException("New employee not found"));

        Employee changer = employeeRepository.findById(changerEmplId)
                .orElseThrow(() -> new RuntimeException("Changer employee not found"));

        String assetName = complaint.getAsset() != null ? complaint.getAsset().getName() : "Unknown";
        transferOneComplaint(complaint, newOwner, changer, assetName);

        return complaintRepository.findById(complaintId).orElse(complaint);
    }

    private void transferOneComplaint(Complaint c, Employee newOwner, Employee changer, String assetName) {
        Employee oldOwner = c.getEmployee();
        c.setEmployee(newOwner);
        complaintRepository.save(c);

        ComplaintWorkflow wf = new ComplaintWorkflow();
        wf.setComplaint(c);
        wf.setEmployee(changer);
        wf.setOldStatus(c.getStatus().name());
        wf.setCurrentStatus(c.getStatus().name());
        wf.setChangedAt(LocalDateTime.now());
        workflowRepository.save(wf);

        try {
            if (newOwner.getEmail() != null) {
                emailService.sendEmail(
                        newOwner.getEmail(),
                        "Complaint #" + c.getId() + " transferred to you",
                        "Hello " + newOwner.getName() + ",\n\n" +
                                "Complaint \"" + c.getTitle() + "\" for asset \"" + assetName +
                                "\" has been transferred to you from " + (oldOwner != null ? oldOwner.getName() : "Unknown") + ".\n\n" +
                                "You can now view and track this complaint, including all previous comments.\n\n" +
                                "Transferred by: " + changer.getName() + "\n\n" +
                                "Asset Complaint Hub"
                );
            }
        } catch (Exception ignored) {}
    }
}
