package com.taskflow.taskflow_backend.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class ProjectRequest {

    @NotBlank(message = "Project name is required")
    private String name;

    private String description;

    private List<Long> teamMemberIds;

    // Getters and Setters
    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<Long> getTeamMemberIds() {
        return teamMemberIds;
    }

    public void setTeamMemberIds(List<Long> teamMemberIds) {
        this.teamMemberIds = teamMemberIds;
    }
}