package com.platform.backend.controller;

import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.ProblemRequest;
import com.platform.backend.entity.Difficulty;
import com.platform.backend.entity.Problem;
import com.platform.backend.repository.ProblemRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/admin/problems")
@CrossOrigin(origins = "http://localhost:5173")
public class ProblemController {
    private final ProblemRepository problemRepository;

    public ProblemController(ProblemRepository problemRepository) {
        this.problemRepository = problemRepository;
    }

    // Get all problems (used by both Admin Problem Management and User Problems page)
    @GetMapping
    public ApiResponse<List<Problem>> getAllProblems() {
        List<Problem> problems = problemRepository.findAll();
        return ApiResponse.success("Problems fetched successfully", problems);
    }

    // Create a new problem
    @PostMapping
    public ApiResponse<Problem> createProblem(@RequestBody ProblemRequest request) {
        Problem problem = new Problem();
        problem.setTitle(request.getTitle());
        problem.setTopic(request.getTopic());
        problem.setDifficulty(Difficulty.valueOf(request.getDifficulty().toUpperCase()));
        problem.setDescription(request.getDescription());
        problem.setConstraints(request.getConstraints());
        problem.setSampleInput(request.getSampleInput());
        problem.setSampleOutput(request.getSampleOutput());
        problem.setExplanation(request.getExplanation());
        problem.setHint(request.getHint());
        problem.setEditorial(request.getEditorial());
        problem.setTestCases(request.getTestCases());
        problem.setTimeLimitSeconds(request.getTimeLimitSeconds());
        problem.setPoints(request.getPoints());
        problem.setCreatedAt(LocalDateTime.now());

        Problem savedProblem = problemRepository.save(problem);
        return ApiResponse.success("Problem created successfully", savedProblem);
    }

    // Edit an existing problem
    @PutMapping("/{id}")
    public ApiResponse<Problem> updateProblem(@PathVariable Long id, @RequestBody ProblemRequest request) {
        Problem problem = problemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Problem not found"));

        problem.setTitle(request.getTitle());
        problem.setTopic(request.getTopic());
        problem.setDifficulty(Difficulty.valueOf(request.getDifficulty().toUpperCase()));
        problem.setDescription(request.getDescription());
        problem.setConstraints(request.getConstraints());
        problem.setSampleInput(request.getSampleInput());
        problem.setSampleOutput(request.getSampleOutput());
        problem.setExplanation(request.getExplanation());
        problem.setHint(request.getHint());
        problem.setEditorial(request.getEditorial());
        problem.setTestCases(request.getTestCases());
        problem.setTimeLimitSeconds(request.getTimeLimitSeconds());
        problem.setPoints(request.getPoints());

        Problem updatedProblem = problemRepository.save(problem);
        return ApiResponse.success("Problem updated successfully", updatedProblem);
    }

    // Delete a problem
    @DeleteMapping("/{id}")
    public ApiResponse<String> deleteProblem(@PathVariable Long id) {
        problemRepository.deleteById(id);
        return ApiResponse.success("Problem deleted successfully", null);
    }
}
