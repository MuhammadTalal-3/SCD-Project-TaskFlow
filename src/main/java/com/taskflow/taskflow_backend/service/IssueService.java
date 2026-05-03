package com.taskflow.taskflow_backend.service;

import com.taskflow.taskflow_backend.dto.IssueRequest;
import com.taskflow.taskflow_backend.model.*;
import com.taskflow.taskflow_backend.repository.IssueRepository;
import com.taskflow.taskflow_backend.repository.ProjectRepository;
import com.taskflow.taskflow_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class IssueService {

    private final IssueRepository issueRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    @Autowired
    public IssueService(IssueRepository issueRepository,
                        ProjectRepository projectRepository,
                        UserRepository userRepository) {
        this.issueRepository = issueRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
    }

    public Issue createIssue(IssueRequest request, Long creatorId) {
        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new RuntimeException("Project not found"));
        User creator = userRepository.findById(creatorId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Issue issue = new Issue();
        issue.setTitle(request.getTitle());
        issue.setDescription(request.getDescription());
        issue.setAdminFeedback(request.getAdminFeedback());
        issue.setType(IssueType.valueOf(request.getType()));

        if (request.getStatus() != null) {
            issue.setStatus(IssueStatus.valueOf(request.getStatus()));
        } else {
            issue.setStatus(IssueStatus.TODO);
        }

        if (request.getPriority() != null) {
            issue.setPriority(Priority.valueOf(request.getPriority()));
        } else {
            issue.setPriority(Priority.MEDIUM);
        }

        issue.setProject(project);
        issue.setCreatedBy(creator);

        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new RuntimeException("Assignee not found"));
            issue.setAssignee(assignee);
        }

        return issueRepository.save(issue);
    }

    public List<Issue> getAllIssues() {
        return issueRepository.findAll();
    }

    public List<Issue> getIssuesByUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return issueRepository.findByAssignee(user);
    }

    public List<Issue> getIssuesSortedByPriority() {
        List<Issue> issues = issueRepository.findAll();
        return issues.stream()
                .sorted(Comparator.comparingInt(i -> {
                    switch (i.getPriority()) {
                        case CRITICAL: return 0;
                        case HIGH: return 1;
                        case MEDIUM: return 2;
                        case LOW: return 3;
                        default: return 4;
                    }
                }))
                .collect(Collectors.toList());
    }

    public Issue getIssueById(Long id) {
        return issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found"));
    }

    public Issue updateIssue(Long id, IssueRequest request) {
        Issue issue = getIssueById(id);
        issue.setTitle(request.getTitle());
        issue.setDescription(request.getDescription());

        if (request.getAdminFeedback() != null) {
            issue.setAdminFeedback(request.getAdminFeedback());
        }
        if (request.getType() != null) {
            issue.setType(IssueType.valueOf(request.getType()));
        }
        if (request.getStatus() != null) {
            issue.setStatus(IssueStatus.valueOf(request.getStatus()));
        }
        if (request.getPriority() != null) {
            issue.setPriority(Priority.valueOf(request.getPriority()));
        }
        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new RuntimeException("Assignee not found"));
            issue.setAssignee(assignee);
        }

        return issueRepository.save(issue);
    }

    public void deleteIssue(Long id) {
        issueRepository.deleteById(id);
    }

    public Issue updateIssueStatus(Long id, String status) {
        Issue issue = getIssueById(id);
        issue.setStatus(IssueStatus.valueOf(status));
        return issueRepository.save(issue);
    }

    public Issue addAdminFeedback(Long id, String feedback) {
        Issue issue = getIssueById(id);
        issue.setAdminFeedback(feedback);
        return issueRepository.save(issue);
    }

    public Issue updatePriority(Long id, String priority) {
        Issue issue = getIssueById(id);
        issue.setPriority(Priority.valueOf(priority));
        return issueRepository.save(issue);
    }
}