package com.taskflow.taskflow_backend;


import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class TaskFlowApplication {
	public static void main(String[] args) {
		SpringApplication.run(TaskFlowApplication.class, args);
		System.out.println("TaskFlow Backend Started Successfully!");
	}
}
