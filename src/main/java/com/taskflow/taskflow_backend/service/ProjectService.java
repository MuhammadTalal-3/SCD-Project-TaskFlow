package com.taskflow.taskflow_backend.service;

import com.taskflow.taskflow_backend.dto.ProjectRequest;
import com.taskflow.taskflow_backend.model.Project;
import com.taskflow.taskflow_backend.model.User;
import com.taskflow.taskflow_backend.repository.ProjectRepository;
import com.taskflow.taskflow_backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    @Autowired
    public ProjectService(ProjectRepository projectRepository, UserRepository userRepository) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
    }

    public Project createProject(ProjectRequest request, Long creatorId) {
        User creator = userRepository.findById(creatorId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Project project = new Project();
        project.setName(request.getName());
        project.setDescription(request.getDescription());
        project.setCreatedBy(creator);

        if (request.getTeamMemberIds() != null) {
            List<User> teamMembers = userRepository.findAllById(request.getTeamMemberIds());
            project.setTeamMembers(teamMembers);
        }

        return projectRepository.save(project);
    }

    public List<Project> getUserProjects(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Project> createdProjects = projectRepository.findByCreatedBy(user);
        List<Project> memberProjects = projectRepository.findProjectsByTeamMember(user);

        createdProjects.addAll(memberProjects);
        return createdProjects.stream().distinct().collect(Collectors.toList());
    }

    public Project getProjectById(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found"));
    }

    public Project updateProject(Long id, ProjectRequest request) {
        Project project = getProjectById(id);
        project.setName(request.getName());
        project.setDescription(request.getDescription());

        if (request.getTeamMemberIds() != null) {
            List<User> teamMembers = userRepository.findAllById(request.getTeamMemberIds());
            project.setTeamMembers(teamMembers);
        }

        return projectRepository.save(project);
    }

    public void deleteProject(Long id) {
        projectRepository.deleteById(id);
    }

    public Project addTeamMember(Long projectId, Long userId) {
        Project project = getProjectById(projectId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!project.getTeamMembers().contains(user)) {
            project.getTeamMembers().add(user);
            project = projectRepository.save(project);
        }

        return project;
    }
}