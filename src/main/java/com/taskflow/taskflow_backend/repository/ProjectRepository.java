package com.taskflow.taskflow_backend.repository;


import com.taskflow.taskflow_backend.model.Project;
import com.taskflow.taskflow_backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByCreatedBy(User user);

    @Query("SELECT p FROM Project p JOIN p.teamMembers t WHERE t = :user")
    List<Project> findProjectsByTeamMember(User user);
}
