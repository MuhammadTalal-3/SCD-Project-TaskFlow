package com.taskflow.taskflow_backend.repository;



import com.taskflow.taskflow_backend.model.Issue;
import com.taskflow.taskflow_backend.model.Project;
import com.taskflow.taskflow_backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface IssueRepository extends JpaRepository<Issue, Long> {
    List<Issue> findByProject(Project project);
    List<Issue> findByAssignee(User assignee);
    List<Issue> findByProjectAndAssignee(Project project, User assignee);

    @Query("SELECT i FROM Issue i WHERE " +
            "(:status IS NULL OR i.status = :status) AND " +
            "(:priority IS NULL OR i.priority = :priority) AND " +
            "(:assigneeId IS NULL OR i.assignee.id = :assigneeId)")
    List<Issue> filterIssues(@Param("status") String status,
                             @Param("priority") String priority,
                             @Param("assigneeId") Long assigneeId);
}