package com.ach.project.service;

import com.ach.project.entities.models.*;
import com.ach.project.entities.repositories.*;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ComplaintCommentService {

    private final ComplaintCommentRepository commentRepository;
    private final ComplaintRepository complaintRepository;
    private final EmployeeRepository employeeRepository;

    public ComplaintCommentService(ComplaintCommentRepository commentRepository,
                                   ComplaintRepository complaintRepository,
                                   EmployeeRepository employeeRepository) {
        this.commentRepository = commentRepository;
        this.complaintRepository = complaintRepository;
        this.employeeRepository = employeeRepository;
    }

    public ComplaintComment addComment(Long complaintId, Long emplId, String message) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        Employee employee = employeeRepository.findById(emplId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        ComplaintComment comment = new ComplaintComment();
        comment.setComplaint(complaint);
        comment.setEmployee(employee);
        comment.setMessage(message);
        comment.setCreatedAt(LocalDateTime.now());

        return commentRepository.save(comment);
    }

    public List<ComplaintComment> getByComplaint(Long complaintId) {
        return commentRepository.findByComplaintIdOrderByCreatedAtAsc(complaintId);
    }

    public Optional<ComplaintComment> getById(Long id) {
        return commentRepository.findById(id);
    }

    public void deleteComment(Long id) {
        if (!commentRepository.existsById(id))
            throw new RuntimeException("Comment not found");
        commentRepository.deleteById(id);
    }
}
