package com.ach.project.service;

import com.ach.project.entities.models.Complaint;
import com.ach.project.entities.models.Employee;
import com.ach.project.entities.repositories.ComplaintRepository;
import com.ach.project.entities.repositories.EmployeeRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TimerService {

    private final EmployeeRepository employeeRepository;
    private final ComplaintRepository complaintRepository;
    private final EmailService emailService;

    public TimerService(EmployeeRepository employeeRepository,
                        ComplaintRepository complaintRepository,
                        EmailService emailService) {
        this.employeeRepository = employeeRepository;
        this.complaintRepository = complaintRepository;
        this.emailService = emailService;
    }

    @Scheduled(cron = "0 0 8 * * *")
    public void sendDailyStatsToUsers() {
        List<Employee> activeUsers = employeeRepository.findByRole(Employee.Role.USER)
                .stream()
                .filter(e -> Boolean.TRUE.equals(e.getIsActive()))
                .toList();

        for (Employee user : activeUsers) {
            try {
                sendStatsEmail(user);
            } catch (Exception ignored) {}
        }
    }

    private void sendStatsEmail(Employee user) {
        List<Complaint> complaints = complaintRepository.findByEmployeeId(user.getId());

        if (complaints.isEmpty()) return;

        long total = complaints.size();
        long newCount = complaints.stream().filter(c -> c.getStatus() == Complaint.Status.NEW).count();
        long inReview = complaints.stream().filter(c -> c.getStatus() == Complaint.Status.IN_REVIEW).count();
        long inProgress = complaints.stream().filter(c -> c.getStatus() == Complaint.Status.IN_PROGRESS).count();
        long resolved = complaints.stream().filter(c -> c.getStatus() == Complaint.Status.RESOLVED).count();
        long closed = complaints.stream().filter(c -> c.getStatus() == Complaint.Status.CLOSED).count();
        long rejected = complaints.stream().filter(c -> c.getStatus() == Complaint.Status.REJECTED).count();

        long activeCount = newCount + inReview + inProgress;

        String subject = "Daily Complaint Summary - " + activeCount + " active complaint(s)";

        String message = "Hello " + user.getName() + ",\n\n" +
                "Here is your daily complaint summary:\n\n" +
                "Total complaints: " + total + "\n" +
                "  NEW: " + newCount + "\n" +
                "  IN_REVIEW: " + inReview + "\n" +
                "  IN_PROGRESS: " + inProgress + "\n" +
                "  RESOLVED: " + resolved + "\n" +
                "  CLOSED: " + closed + "\n" +
                "  REJECTED: " + rejected + "\n\n" +
                "Active complaints requiring attention: " + activeCount + "\n\n" +
                "Log in to Asset Complaint Hub to view details.\n\n" +
                "Asset Complaint Hub";

        emailService.sendEmail(user.getEmail(), subject, message);
    }
}
