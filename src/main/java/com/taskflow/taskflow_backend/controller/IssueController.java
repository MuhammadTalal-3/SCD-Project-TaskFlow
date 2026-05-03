package com.taskflow.taskflow_backend.controller;

import com.taskflow.taskflow_backend.dto.IssueRequest;
import com.taskflow.taskflow_backend.model.Issue;
import com.taskflow.taskflow_backend.security.UserPrincipal;
import com.taskflow.taskflow_backend.service.IssueService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/issues")
public class IssueController {

    private final IssueService issueService;

    @Autowired
    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    @PostMapping
    public ResponseEntity<Issue> createIssue(@Valid @RequestBody IssueRequest request,
                                             @AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(issueService.createIssue(request, currentUser.getId()));
    }

    @GetMapping
    public ResponseEntity<List<Issue>> getAllIssues() {
        return ResponseEntity.ok(issueService.getAllIssues());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Issue>> getUserIssues(@PathVariable Long userId) {
        return ResponseEntity.ok(issueService.getIssuesByUser(userId));
    }

    @GetMapping("/my-issues")
    public ResponseEntity<List<Issue>> getMyIssues(@AuthenticationPrincipal UserPrincipal currentUser) {
        return ResponseEntity.ok(issueService.getIssuesByUser(currentUser.getId()));
    }

    @GetMapping("/sorted")
    public ResponseEntity<List<Issue>> getIssuesSortedByPriority() {
        return ResponseEntity.ok(issueService.getIssuesSortedByPriority());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Issue> getIssueById(@PathVariable Long id) {
        return ResponseEntity.ok(issueService.getIssueById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Issue> updateIssue(@PathVariable Long id, @Valid @RequestBody IssueRequest request) {
        return ResponseEntity.ok(issueService.updateIssue(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteIssue(@PathVariable Long id) {
        issueService.deleteIssue(id);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Issue> updateIssueStatus(@PathVariable Long id, @RequestParam String status) {
        return ResponseEntity.ok(issueService.updateIssueStatus(id, status));
    }

    @PatchMapping("/{id}/feedback")
    public ResponseEntity<Issue> addAdminFeedback(@PathVariable Long id, @RequestParam String feedback) {
        return ResponseEntity.ok(issueService.addAdminFeedback(id, feedback));
    }

    @PatchMapping("/{id}/priority")
    public ResponseEntity<Issue> updatePriority(@PathVariable Long id, @RequestParam String priority) {
        return ResponseEntity.ok(issueService.updatePriority(id, priority));
    }
}