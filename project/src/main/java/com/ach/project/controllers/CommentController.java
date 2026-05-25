package com.ach.project.controllers;

import com.ach.project.service.ComplaintCommentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/comments")
public class CommentController {

    public static class CommentRequest {
        public Long complaintId;
        public Long emplId;
        public String message;
    }

    private final ComplaintCommentService commentService;

    public CommentController(ComplaintCommentService commentService) {
        this.commentService = commentService;
    }

    @GetMapping("/complaint/{complaintId}")
    public ResponseEntity<?> getByComplaint(@PathVariable Long complaintId) {
        return ResponseEntity.ok(commentService.getByComplaint(complaintId));
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody CommentRequest req) {
        try {
            return ResponseEntity.ok(
                    commentService.addComment(req.complaintId, req.emplId, req.message)
            );
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body("{\"error\":\"" + e.getMessage() + "\"}");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            commentService.deleteComment(id);
            return ResponseEntity.ok("{\"message\":\"Comment deleted\"}");
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body("{\"error\":\"Comment not found\"}");
        }
    }
}
