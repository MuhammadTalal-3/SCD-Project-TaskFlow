package com.taskflow.taskflow_backend.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String name;

    @JsonIgnore
    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String role;

    @JsonIgnore
    @OneToMany(mappedBy = "assignee", cascade = CascadeType.ALL)
    private List<Issue> assignedIssues = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "createdBy")
    private List<Project> createdProjects = new ArrayList<>();

    @ManyToMany(mappedBy = "teamMembers")
    @JsonIgnore
    private List<Project> projects = new ArrayList<>();

    // Constructors
    public User() {}

    public User(String email, String name, String password, String role) {
        this.email = email;
        this.name = name;
        this.password = password;
        this.role = role;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public List<Issue> getAssignedIssues() { return assignedIssues; }
    public void setAssignedIssues(List<Issue> assignedIssues) { this.assignedIssues = assignedIssues; }

    public List<Project> getCreatedProjects() { return createdProjects; }
    public void setCreatedProjects(List<Project> createdProjects) { this.createdProjects = createdProjects; }

    public List<Project> getProjects() { return projects; }
    public void setProjects(List<Project> projects) { this.projects = projects; }
}