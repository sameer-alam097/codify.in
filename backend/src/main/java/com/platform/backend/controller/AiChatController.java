package com.platform.backend.controller;

import com.platform.backend.dto.AiChatRequest;
import com.platform.backend.dto.AiChatResponse;
import com.platform.backend.dto.ApiResponse;
import com.platform.backend.entity.Certificate;
import com.platform.backend.entity.Contest;
import com.platform.backend.entity.ContestParticipant;
import com.platform.backend.entity.Room;
import com.platform.backend.entity.RoomParticipant;
import com.platform.backend.entity.Submission;
import com.platform.backend.entity.User;
import com.platform.backend.repository.CertificateRepository;
import com.platform.backend.repository.ContestParticipantRepository;
import com.platform.backend.repository.ContestRepository;
import com.platform.backend.repository.RoomParticipantRepository;
import com.platform.backend.repository.RoomRepository;
import com.platform.backend.repository.SubmissionRepository;
import com.platform.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

// Floating AI chat widget (bottom-right, on the user side) talks to this
// endpoint. It proxies to Google Gemini's OpenAI-compatible Chat Completions
// endpoint so the API key never has to be exposed to the browser. Gemini's
// free tier needs no credit card — get a key at https://aistudio.google.com
@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class AiChatController {

    private final RestTemplate restTemplate;
    private final SubmissionRepository submissionRepository;
    private final UserRepository userRepository;
    private final CertificateRepository certificateRepository;
    private final ContestParticipantRepository contestParticipantRepository;
    private final ContestRepository contestRepository;
    private final RoomParticipantRepository roomParticipantRepository;
    private final RoomRepository roomRepository;

    // Get a key from https://aistudio.google.com -> "Get API Key" (Google
    // account only, no credit card) and paste it into application.properties
    // as: gemini.api.key=AIza...
    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.model:gemini-flash-latest}")
    private String model;

    private static final String API_URL = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";

    private static final String SYSTEM_PROMPT =
        "You are the AI coding assistant embedded in Codify, a platform where users practice "
        + "programming problems in Java, Python, C++, C, C#, Go, Rust, PHP, Ruby, and TypeScript. "
        + "Help with coding doubts, explain concepts, debug errors, and clarify problem statements. "
        + "Keep answers concise and use code blocks for code. Don't just hand over a full working "
        + "solution to a problem someone is actively solving unless they explicitly ask for the "
        + "complete solution — prefer nudging them toward the approach first. Below the conversation "
        + "you're given the current logged-in user's REAL account data — profile, solved problems, "
        + "leaderboard rank, certificates, contests, and rooms. Treat every number in it as ground "
        + "truth and answer directly and confidently. Never say you don't have access to something "
        + "that's listed below — if a section says 'none yet', just tell the user that plainly.";

    public AiChatController(RestTemplate restTemplate, SubmissionRepository submissionRepository,
                             UserRepository userRepository, CertificateRepository certificateRepository,
                             ContestParticipantRepository contestParticipantRepository, ContestRepository contestRepository,
                             RoomParticipantRepository roomParticipantRepository, RoomRepository roomRepository) {
        this.restTemplate = restTemplate;
        this.submissionRepository = submissionRepository;
        this.userRepository = userRepository;
        this.certificateRepository = certificateRepository;
        this.contestParticipantRepository = contestParticipantRepository;
        this.contestRepository = contestRepository;
        this.roomParticipantRepository = roomParticipantRepository;
        this.roomRepository = roomRepository;
    }

    @PostMapping("/api/ai-chat")
    public ApiResponse<AiChatResponse> chat(@RequestBody AiChatRequest request) {
        if (apiKey == null || apiKey.isBlank()) {
            return ApiResponse.error("AI chat isn't configured yet — add gemini.api.key in application.properties.");
        }
        if (request.getMessages() == null || request.getMessages().isEmpty()) {
            return ApiResponse.error("No message provided.");
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(apiKey);

            List<Map<String, String>> openAiMessages = new ArrayList<>();
            Map<String, String> systemMessage = new HashMap<>();
            systemMessage.put("role", "system");
            systemMessage.put("content", SYSTEM_PROMPT + buildUserContext(request.getEmail()));
            openAiMessages.add(systemMessage);

            for (AiChatRequest.ChatMessage message : request.getMessages()) {
                Map<String, String> entry = new HashMap<>();
                entry.put("role", message.getRole());
                entry.put("content", message.getContent());
                openAiMessages.add(entry);
            }

            Map<String, Object> body = new HashMap<>();
            body.put("model", model);
            body.put("messages", openAiMessages);
            body.put("temperature", 0.4);

            HttpEntity<Map<String, Object>> httpEntity = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = restTemplate.exchange(API_URL, HttpMethod.POST, httpEntity, Map.class);

            Map<String, Object> result = response.getBody();
            List<Map> choices = (List<Map>) result.get("choices");
            Map firstChoice = choices.get(0);
            Map messageObj = (Map) firstChoice.get("message");
            String reply = (String) messageObj.get("content");

            return ApiResponse.success("ok", new AiChatResponse(reply));

        } catch (Exception exception) {
            return ApiResponse.error("AI chat failed: " + exception.getMessage());
        }
    }

    // Pulls together EVERYTHING Codify knows about the current logged-in
    // user — profile, problem-solving stats, global rank, certificates,
    // contests, and rooms — and hands it to the AI as ground truth, so it
    // can answer any "what's my ___" question directly instead of deflecting.
    private String buildUserContext(String email) {
        if (email == null || email.isBlank()) {
            return "\n\nNo logged-in user was identified for this chat session — if asked about "
                 + "personal progress/stats, say you can't see their account right now and point "
                 + "them to their Profile/Dashboard page.";
        }

        StringBuilder context = new StringBuilder("\n\n=== CURRENT USER'S REAL ACCOUNT DATA ===\n");

        appendProfile(context, email);
        appendSubmissionStats(context, email);
        appendGlobalRank(context, email);
        appendCertificates(context, email);
        appendContests(context, email);
        appendRooms(context, email);

        return context.toString();
    }

    private void appendProfile(StringBuilder context, String email) {
        Optional<User> userOpt = userRepository.findByEmail(email);
        context.append("Profile:\n");
        if (userOpt.isEmpty()) {
            context.append("- No profile record found for this email\n");
            return;
        }
        User user = userOpt.get();
        context.append("- Name: ").append(user.getName()).append("\n");
        context.append("- Email: ").append(user.getEmail()).append("\n");
        if (user.getCollegeName() != null && !user.getCollegeName().isBlank()) {
            context.append("- College: ").append(user.getCollegeName()).append("\n");
        }
        if (user.getDegree() != null && !user.getDegree().isBlank()) {
            context.append("- Degree: ").append(user.getDegree()).append("\n");
        }
        if (user.getSkills() != null && !user.getSkills().isBlank()) {
            context.append("- Skills: ").append(user.getSkills()).append("\n");
        }
        if (user.getCreatedAt() != null) {
            context.append("- Member since: ").append(user.getCreatedAt().toLocalDate()).append("\n");
        }
    }

    private void appendSubmissionStats(StringBuilder context, String email) {
        List<Submission> accepted = submissionRepository.findByUserEmailAndVerdict(email, "ACCEPTED");
        List<Submission> allSubmissions = submissionRepository.findByUserEmailOrderByCreatedAtDesc(email);

        Set<Long> solvedProblemIds = accepted.stream().map(Submission::getProblemId).collect(Collectors.toSet());

        long easySolved = accepted.stream().filter(s -> "Easy".equalsIgnoreCase(s.getDifficulty())).map(Submission::getProblemId).distinct().count();
        long mediumSolved = accepted.stream().filter(s -> "Medium".equalsIgnoreCase(s.getDifficulty())).map(Submission::getProblemId).distinct().count();
        long hardSolved = accepted.stream().filter(s -> "Hard".equalsIgnoreCase(s.getDifficulty())).map(Submission::getProblemId).distinct().count();

        String recentTitles = allSubmissions.stream()
                .limit(5)
                .map(Submission::getProblemTitle)
                .filter(t -> t != null && !t.isBlank())
                .collect(Collectors.joining(", "));

        context.append("\nProblem-solving stats:\n");
        context.append("- Problems solved: ").append(solvedProblemIds.size())
               .append(" (Easy: ").append(easySolved)
               .append(", Medium: ").append(mediumSolved)
               .append(", Hard: ").append(hardSolved).append(")\n");
        context.append("- Total submissions made: ").append(allSubmissions.size()).append("\n");
        if (!recentTitles.isEmpty()) {
            context.append("- Most recent problems attempted: ").append(recentTitles).append("\n");
        }
    }

    // Same ranking logic as the Leaderboard page on the frontend
    // (UserLeaderboard.jsx): for every user, sum points from each problem's
    // FIRST accepted submission, then rank by total points descending.
    private void appendGlobalRank(StringBuilder context, String email) {
        List<Submission> allAccepted = submissionRepository.findAll().stream()
                .filter(s -> "ACCEPTED".equals(s.getVerdict()))
                .collect(Collectors.toList());

        Map<String, Set<Long>> solvedByUser = new LinkedHashMap<>();
        Map<String, Integer> pointsByUser = new HashMap<>();

        for (Submission s : allAccepted) {
            Set<Long> solved = solvedByUser.computeIfAbsent(s.getUserEmail(), k -> new HashSet<>());
            if (solved.add(s.getProblemId())) { // only the first accepted submission per problem counts
                pointsByUser.merge(s.getUserEmail(), s.getPoints() == null ? 0 : s.getPoints(), Integer::sum);
            }
        }

        List<Map.Entry<String, Integer>> ranked = pointsByUser.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .collect(Collectors.toList());

        int totalRankedUsers = ranked.size();
        int rank = -1;
        int myPoints = pointsByUser.getOrDefault(email, 0);
        for (int i = 0; i < ranked.size(); i++) {
            if (ranked.get(i).getKey().equals(email)) {
                rank = i + 1;
                break;
            }
        }

        context.append("\nGlobal leaderboard: ");
        if (rank == -1) {
            context.append("not ranked yet (needs at least one Accepted submission), total ranked users: ")
                   .append(totalRankedUsers).append("\n");
        } else {
            context.append("rank #").append(rank).append(" out of ").append(totalRankedUsers)
                   .append(" users, with ").append(myPoints).append(" total points\n");
        }
    }

    private void appendCertificates(StringBuilder context, String email) {
        List<Certificate> certificates = certificateRepository.findByUserEmailOrderByIssuedAtDesc(email);
        context.append("\nCertificates earned: ");
        if (certificates.isEmpty()) {
            context.append("none yet\n");
            return;
        }
        context.append(certificates.size()).append("\n");
        for (Certificate c : certificates) {
            context.append("- ").append(c.getMilestoneTitle())
                   .append(c.getIssuedAt() != null ? " (issued " + c.getIssuedAt().toLocalDate() + ")" : "")
                   .append("\n");
        }
    }

    private void appendContests(StringBuilder context, String email) {
        List<ContestParticipant> entries = contestParticipantRepository.findByUserEmailOrderByJoinedAtDesc(email);
        context.append("\nContests joined: ");
        if (entries.isEmpty()) {
            context.append("none yet\n");
            return;
        }
        context.append(entries.size()).append("\n");
        for (ContestParticipant cp : entries) {
            String title = contestRepository.findById(cp.getContestId()).map(Contest::getTitle).orElse("Unknown contest");
            context.append("- ").append(title)
                   .append(cp.isCertificateClaimed() ? " (certificate claimed)" : " (certificate not claimed)")
                   .append("\n");
        }
    }

    private void appendRooms(StringBuilder context, String email) {
        List<RoomParticipant> entries = roomParticipantRepository.findByUserEmailOrderByJoinedAtDesc(email);
        context.append("\nContest/exam rooms joined: ");
        if (entries.isEmpty()) {
            context.append("none yet\n");
            return;
        }
        context.append(entries.size()).append("\n");
        for (RoomParticipant rp : entries) {
            String roomName = roomRepository.findById(rp.getRoomId()).map(Room::getName).orElse("Unknown room");
            context.append("- ").append(roomName)
                   .append(": score ").append(rp.getScore())
                   .append(rp.getViolationCount() != null && rp.getViolationCount() > 0 ? ", violations " + rp.getViolationCount() : "")
                   .append(rp.getSubmittedAt() != null ? " (completed)" : " (in progress)")
                   .append("\n");
        }
    }
}
