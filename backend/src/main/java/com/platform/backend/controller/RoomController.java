package com.platform.backend.controller;

import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.AutoSaveRequest;
import com.platform.backend.dto.CreateRoomRequest;
import com.platform.backend.dto.LeaderboardEntry;
import com.platform.backend.dto.RoomUserRequest;
import com.platform.backend.dto.SubmitQuestionRequest;
import com.platform.backend.dto.VerifyInviteRequest;
import com.platform.backend.entity.Problem;
import com.platform.backend.entity.Room;
import com.platform.backend.entity.RoomInvite;
import com.platform.backend.entity.RoomParticipant;
import com.platform.backend.entity.RoomQuestion;
import com.platform.backend.entity.RoomSubmission;
import com.platform.backend.repository.ProblemRepository;
import com.platform.backend.repository.RoomInviteRepository;
import com.platform.backend.repository.RoomParticipantRepository;
import com.platform.backend.repository.RoomQuestionRepository;
import com.platform.backend.repository.RoomRepository;
import com.platform.backend.repository.RoomSubmissionRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.mail.internet.MimeMessage;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = "http://localhost:5173")
public class RoomController {

    private final RoomRepository roomRepository;
    private final RoomQuestionRepository roomQuestionRepository;
    private final RoomParticipantRepository roomParticipantRepository;
    private final RoomSubmissionRepository roomSubmissionRepository;
    private final ProblemRepository problemRepository;
    private final RoomInviteRepository roomInviteRepository;
    private final JavaMailSender mailSender;
    private static final SecureRandom RANDOM = new SecureRandom();

    @Value("${spring.mail.username:}")
    private String fromEmail;

    public RoomController(RoomRepository roomRepository,
                           RoomQuestionRepository roomQuestionRepository,
                           RoomParticipantRepository roomParticipantRepository,
                           RoomSubmissionRepository roomSubmissionRepository,
                           ProblemRepository problemRepository,
                           RoomInviteRepository roomInviteRepository,
                           JavaMailSender mailSender) {
        this.roomRepository = roomRepository;
        this.roomQuestionRepository = roomQuestionRepository;
        this.roomParticipantRepository = roomParticipantRepository;
        this.roomSubmissionRepository = roomSubmissionRepository;
        this.problemRepository = problemRepository;
        this.roomInviteRepository = roomInviteRepository;
        this.mailSender = mailSender;
    }

    private String generateRoomId() {
        String id;
        do {
            id = "RM-" + (100000 + RANDOM.nextInt(900000));
        } while (roomRepository.existsByRoomId(id));
        return id;
    }

    // ===================== CREATE =====================

    @PostMapping
    public ApiResponse<Room> createRoom(@RequestBody CreateRoomRequest request) {
        if (request.getProblemIds() == null || request.getProblemIds().isEmpty()) {
            return ApiResponse.error("Select at least one question for this room");
        }

        Room room = new Room();
        room.setRoomId(generateRoomId());
        room.setName(request.getName());
        room.setDescription(request.getDescription());
        room.setType(request.getType() == null ? "PUBLIC" : request.getType().toUpperCase());
        room.setLanguage(request.getLanguage());
        room.setDifficulty(request.getDifficulty());
        room.setQuestionCount(request.getProblemIds().size());
        room.setDuration(request.getDuration());
        room.setMaxParticipants(request.getMaxParticipants());
        room.setFullScreenRequired(request.isFullScreenRequired());
        room.setCreatorEmail(request.getCreatorEmail());
        room.setCreatorName(request.getCreatorName());
        room.setCreatedAt(LocalDateTime.now());

        if (request.getStartTime() != null && !request.getStartTime().isBlank()) {
            try {
                room.setStartTime(LocalDateTime.parse(request.getStartTime()));
            } catch (Exception ignored) {
                // invalid/optional — leave null, room can be started manually
            }
        }
        room.setStatus(room.getStartTime() != null && room.getStartTime().isAfter(LocalDateTime.now())
                ? "UPCOMING" : "LIVE");

        Room saved = roomRepository.save(room);

        int order = 1;
        for (Long problemId : request.getProblemIds()) {
            RoomQuestion rq = new RoomQuestion();
            rq.setRoomId(saved.getId());
            rq.setQuestionId(problemId);
            rq.setOrderNo(order++);
            roomQuestionRepository.save(rq);
        }

        if (request.getInviteEmails() != null && !request.getInviteEmails().isEmpty()) {
            sendInviteEmails(saved, request.getInviteEmails());
        }

        return ApiResponse.success("Room created", saved);
    }

    private void sendInviteEmails(Room room, List<String> emails) {
        for (String rawEmail : emails) {
            String email = rawEmail == null ? "" : rawEmail.trim();
            if (email.isEmpty()) continue;

            String secretKey = generateSecretKey();
            RoomInvite invite = new RoomInvite();
            invite.setRoomId(room.getId());
            invite.setEmail(email);
            invite.setSecretKey(secretKey);
            invite.setCreatedAt(LocalDateTime.now());
            roomInviteRepository.save(invite);

            try {
                String joinUrl = "http://localhost:5173/user/rooms/" + room.getRoomId();

                String startLine = room.getStartTime() != null
                        ? "Starts " + room.getStartTime()
                        : "Starts as soon as you enter — no fixed time";

                MimeMessage mimeMessage = mailSender.createMimeMessage();
                // IMPORTANT: must construct with multipart=true (the 3-arg
                // constructor below) to be allowed to call setText(plain, html)
                // with both a plain-text and an HTML version. The old 2-arg
                // constructor (MimeMessage, encoding) creates a NON-multipart
                // message, so setText(plain, html) throws a MessagingException
                // at send time — which was being silently swallowed by the
                // catch block below, so invites looked like they worked but
                // no email ever went out.
                MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");
                helper.setFrom(fromEmail);
                helper.setTo(email);
                helper.setSubject("You're invited: " + room.getName() + " — Codify.in");
                helper.setText(
                        buildInviteEmailPlainText(room, startLine, joinUrl, secretKey),
                        buildInviteEmailHtml(room, startLine, joinUrl, secretKey)
                );
                mailSender.send(mimeMessage);
            } catch (Exception e) {
                // Don't let one bad email address (or a mail-server hiccup) fail room creation —
                // but log it loudly so a real SMTP/config problem doesn't go unnoticed.
                System.err.println("[RoomController] Failed to send invite email to " + email + ": " + e.getMessage());
                e.printStackTrace();
            }
        }
    }

    private String escapeHtml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }

    private String buildInviteEmailPlainText(Room room, String startLine, String joinUrl, String secretKey) {
        return "You've been invited to a coding assessment on Codify.in.\n\n" +
                "Assessment: " + room.getName() + "\n" +
                (room.getDescription() != null ? room.getDescription() + "\n" : "") +
                "\n" +
                startLine + "\n" +
                "Duration: " + room.getDuration() + " minutes\n" +
                "Language: " + room.getLanguage() + "\n\n" +
                "Join here: " + joinUrl + "\n" +
                "Or use Room ID: " + room.getRoomId() + "\n\n" +
                "Your secret key (you'll need this to verify your identity): " + secretKey + "\n\n" +
                "Good luck!";
    }

    private String buildInviteEmailHtml(Room room, String startLine, String joinUrl, String secretKey) {
        String assessmentName = escapeHtml(room.getName());
        String description = room.getDescription() != null ? escapeHtml(room.getDescription()) : null;
        String duration = escapeHtml(String.valueOf(room.getDuration()));
        String language = escapeHtml(room.getLanguage());
        String roomId = escapeHtml(room.getRoomId());
        String safeJoinUrl = escapeHtml(joinUrl);
        String safeSecretKey = escapeHtml(secretKey);
        String safeStartLine = escapeHtml(startLine);

        return "<!DOCTYPE html>" +
        "<html lang=\"en\"><head><meta charset=\"UTF-8\">" +
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">" +
        "<title>Codify.in Invite</title></head>" +
        "<body style=\"margin:0;padding:0;background-color:#0d0d0d;font-family:'Segoe UI',Helvetica,Arial,sans-serif;\">" +
        "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color:#0d0d0d;padding:32px 16px;\">" +
        "<tr><td align=\"center\">" +
        "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"max-width:560px;background-color:#161616;border:1px solid #2b2b2b;border-radius:14px;overflow:hidden;\">" +

          // Header
          "<tr><td style=\"padding:28px 32px 20px 32px;border-bottom:1px solid #232323;\">" +
            "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\"><tr>" +
              "<td>" +
                "<span style=\"font-size:20px;font-weight:700;color:#ffffff;letter-spacing:-0.3px;\">Codify<span style=\"color:#a3e635;\">.in</span></span>" +
              "</td>" +
              "<td align=\"right\">" +
                "<span style=\"display:inline-block;background-color:#1f2914;color:#a3e635;font-size:11px;font-weight:600;letter-spacing:0.5px;text-transform:uppercase;padding:5px 10px;border-radius:20px;border:1px solid #33421d;\">Assessment Invite</span>" +
              "</td>" +
            "</tr></table>" +
          "</td></tr>" +

          // Body intro
          "<tr><td style=\"padding:28px 32px 8px 32px;\">" +
            "<p style=\"margin:0 0 6px 0;color:#8a8a8a;font-size:13px;\">You've been invited to a coding assessment</p>" +
            "<h1 style=\"margin:0;color:#ffffff;font-size:24px;font-weight:700;line-height:1.3;\">" + assessmentName + "</h1>" +
            (description != null
                ? "<p style=\"margin:12px 0 0 0;color:#b3b3b3;font-size:14px;line-height:1.6;\">" + description + "</p>"
                : "") +
          "</td></tr>" +

          // Details card
          "<tr><td style=\"padding:20px 32px 4px 32px;\">" +
            "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color:#0f0f0f;border:1px solid #262626;border-radius:10px;\">" +
              detailRow("Starts", safeStartLine, true) +
              detailRow("Duration", duration + " minutes", false) +
              detailRow("Language", language, false) +
            "</table>" +
          "</td></tr>" +

          // CTA button
          "<tr><td style=\"padding:28px 32px 8px 32px;\" align=\"center\">" +
            "<a href=\"" + safeJoinUrl + "\" target=\"_blank\" " +
            "style=\"display:inline-block;width:100%;max-width:496px;box-sizing:border-box;background-color:#a3e635;color:#0a0a0a;text-decoration:none;font-size:15px;font-weight:700;text-align:center;padding:14px 0;border-radius:8px;\">" +
            "Join Assessment →</a>" +
          "</td></tr>" +

          // Room ID fallback
          "<tr><td style=\"padding:6px 32px 4px 32px;\" align=\"center\">" +
            "<p style=\"margin:0;color:#6b6b6b;font-size:12px;\">Or enter this Room ID manually:</p>" +
            "<p style=\"margin:6px 0 0 0;font-family:'JetBrains Mono',Consolas,monospace;font-size:16px;font-weight:600;letter-spacing:2px;color:#e5e5e5;background-color:#0f0f0f;border:1px solid #262626;border-radius:6px;padding:8px 14px;display:inline-block;\">" + roomId + "</p>" +
          "</td></tr>" +

          // Secret key callout
          "<tr><td style=\"padding:22px 32px 4px 32px;\">" +
            "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"background-color:#1f2914;border:1px solid #33421d;border-radius:10px;\">" +
              "<tr><td style=\"padding:16px 18px;\">" +
                "<p style=\"margin:0 0 6px 0;color:#a3e635;font-size:12px;font-weight:700;letter-spacing:0.5px;text-transform:uppercase;\">Your Secret Key</p>" +
                "<p style=\"margin:0 0 4px 0;font-family:'JetBrains Mono',Consolas,monospace;font-size:20px;font-weight:700;letter-spacing:4px;color:#ffffff;\">" + safeSecretKey + "</p>" +
                "<p style=\"margin:0;color:#8fa876;font-size:12px;\">You'll need this to verify your identity before the assessment starts.</p>" +
              "</td></tr>" +
            "</table>" +
          "</td></tr>" +

          // Footer
          "<tr><td style=\"padding:30px 32px 28px 32px;\">" +
            "<p style=\"margin:0;color:#ffffff;font-size:14px;font-weight:600;\">Good luck! 🚀</p>" +
            "<hr style=\"border:none;border-top:1px solid #232323;margin:20px 0;\">" +
            "<p style=\"margin:0;color:#5f5f5f;font-size:11px;line-height:1.6;\">This is an automated invite from Codify.in. If you weren't expecting this, you can safely ignore this email.</p>" +
          "</td></tr>" +

        "</table>" +
        "</td></tr>" +
        "</table>" +
        "</body></html>";
    }

    private String detailRow(String label, String value, boolean first) {
        String borderTop = first ? "" : "border-top:1px solid #1f1f1f;";
        return "<tr><td style=\"padding:13px 18px;" + borderTop + "\">" +
                "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\"><tr>" +
                "<td style=\"color:#8a8a8a;font-size:13px;\">" + label + "</td>" +
                "<td align=\"right\" style=\"color:#e5e5e5;font-size:13px;font-weight:600;\">" + value + "</td>" +
                "</tr></table></td></tr>";
    }

    private String generateSecretKey() {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous 0/O/1/I
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 6; i++) {
            sb.append(chars.charAt(RANDOM.nextInt(chars.length())));
        }
        return sb.toString();
    }

    // Only rooms sent via email invite require identity verification before joining
    @GetMapping("/{roomId}/requires-verification")
    public ApiResponse<Boolean> requiresVerification(@PathVariable String roomId) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        boolean hasInvites = roomInviteRepository.countByRoomId(roomOpt.get().getId()) > 0;
        return ApiResponse.success("Checked", hasInvites);
    }

    @PostMapping("/{roomId}/verify-invite")
    public ApiResponse<String> verifyInvite(@PathVariable String roomId, @RequestBody VerifyInviteRequest request) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Optional<RoomInvite> inviteOpt = roomInviteRepository.findByRoomIdAndEmail(roomOpt.get().getId(), request.getEmail());
        if (inviteOpt.isEmpty()) {
            return ApiResponse.error("This email wasn't invited to this assessment");
        }
        RoomInvite invite = inviteOpt.get();
        if (!invite.getSecretKey().equalsIgnoreCase(request.getSecretKey() == null ? "" : request.getSecretKey().trim())) {
            return ApiResponse.error("Incorrect secret key");
        }

        invite.setVerified(true);
        roomInviteRepository.save(invite);
        return ApiResponse.success("Identity verified", "ok");
    }

    // ===================== DISCOVER / INFO =====================

    @GetMapping("/public")
    public ApiResponse<List<Room>> getPublicRooms() {
        return ApiResponse.success("Public rooms fetched", roomRepository.findByTypeOrderByCreatedAtDesc("PUBLIC"));
    }

    @GetMapping("/mine/{email}")
    public ApiResponse<List<Room>> getMyRooms(@PathVariable String email) {
        return ApiResponse.success("Your rooms fetched", roomRepository.findByCreatorEmailOrderByCreatedAtDesc(email));
    }

    // Pre-join info screen: name, creator, questions, language, difficulty, duration, participants
    // If a fixed-schedule room's time window has passed but no one ever
    // clicked "End Room", flip its status so the leaderboard/UI reflect reality.
    private Room refreshStatusIfExpired(Room room) {
        if (room.getStartTime() != null
                && !"COMPLETED".equals(room.getStatus())
                && !"EXPIRED".equals(room.getStatus())) {
            LocalDateTime scheduledEnd = room.getStartTime().plusMinutes(room.getDuration() == null ? 30 : room.getDuration());
            if (LocalDateTime.now().isAfter(scheduledEnd)) {
                room.setStatus("EXPIRED");
                room = roomRepository.save(room);

                // Finalize anyone still mid-attempt so scores/leaderboard are accurate
                List<RoomParticipant> participants = roomParticipantRepository.findByRoomIdOrderByJoinedAtAsc(room.getId());
                for (RoomParticipant p : participants) {
                    if (p.getSubmittedAt() == null && p.isAttempted()) {
                        finalizeSubmission(p, room);
                    }
                }
            }
        }
        return room;
    }

    @GetMapping("/code/{roomId}")
    public ApiResponse<Map<String, Object>> getRoomInfo(@PathVariable String roomId) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Room room = refreshStatusIfExpired(roomOpt.get());
        Map<String, Object> info = new HashMap<>();
        info.put("room", room);
        info.put("participantCount", roomParticipantRepository.countByRoomId(room.getId()));
        return ApiResponse.success("Room info fetched", info);
    }

    // ===================== JOIN (registers interest, does NOT start the timer) =====================

    @PostMapping("/{roomId}/join")
    public ApiResponse<RoomParticipant> joinRoom(@PathVariable String roomId, @RequestBody RoomUserRequest request) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Room room = roomOpt.get();

        if ("COMPLETED".equals(room.getStatus()) || "EXPIRED".equals(room.getStatus())) {
            return ApiResponse.error("This room is no longer accepting participants");
        }

        Optional<RoomParticipant> existing = roomParticipantRepository.findByRoomIdAndUserEmail(room.getId(), request.getEmail());
        if (existing.isPresent()) {
            if (existing.get().getSubmittedAt() != null) {
                return ApiResponse.error("You have already attempted this room.");
            }
            return ApiResponse.success("Already registered", existing.get());
        }

        int currentCount = roomParticipantRepository.countByRoomId(room.getId());
        if (room.getMaxParticipants() != null && currentCount >= room.getMaxParticipants()) {
            return ApiResponse.error("This room is full");
        }

        RoomParticipant participant = new RoomParticipant();
        participant.setRoomId(room.getId());
        participant.setUserEmail(request.getEmail());
        participant.setUserName(request.getName());
        participant.setJoinedAt(LocalDateTime.now());
        participant.setAttempted(false);
        participant.setScore(0);
        participant.setViolationCount(0);

        RoomParticipant saved = roomParticipantRepository.save(participant);
        return ApiResponse.success("Joined room", saved);
    }

    // ===================== ENTER EXAM MODE (timer starts HERE, one-attempt lock enforced HERE) =====================

    @PostMapping("/{roomId}/enter")
    public ApiResponse<RoomParticipant> enterExam(@PathVariable String roomId, @RequestBody RoomUserRequest request) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Room room = roomOpt.get();

        Optional<RoomParticipant> participantOpt = roomParticipantRepository.findByRoomIdAndUserEmail(room.getId(), request.getEmail());
        if (participantOpt.isEmpty()) {
            return ApiResponse.error("Join the room before entering the exam");
        }
        RoomParticipant participant = participantOpt.get();

        if (participant.getSubmittedAt() != null) {
            return ApiResponse.error("You have already attempted this room.");
        }

        // Already started and still within time — this is a resume (e.g. accidental refresh), not a new attempt
        if (participant.isAttempted() && participant.getEndsAt() != null) {
            if (participant.getEndsAt().isBefore(LocalDateTime.now())) {
                finalizeSubmission(participant, room);
                return ApiResponse.error("You have already attempted this room.");
            }
            return ApiResponse.success("Resuming exam", participant);
        }

        int durationMinutes = room.getDuration() == null ? 30 : room.getDuration();

        if (room.getStartTime() != null) {
            // Fixed schedule — everyone's exam ends at the SAME clock time,
            // no matter when they individually walked in.
            if (LocalDateTime.now().isBefore(room.getStartTime())) {
                return ApiResponse.error("This room hasn't started yet. It starts at " + room.getStartTime());
            }
            LocalDateTime scheduledEnd = room.getStartTime().plusMinutes(durationMinutes);
            if (!scheduledEnd.isAfter(LocalDateTime.now())) {
                return ApiResponse.error("This room's time window has already ended");
            }
            participant.setStartedAt(LocalDateTime.now());
            participant.setEndsAt(scheduledEnd);
        } else {
            // No fixed schedule — self-paced, timer starts the moment THIS
            // participant enters and they get the full duration.
            participant.setStartedAt(LocalDateTime.now());
            participant.setEndsAt(LocalDateTime.now().plusMinutes(durationMinutes));
        }

        participant.setAttempted(true);
        RoomParticipant saved = roomParticipantRepository.save(participant);
        return ApiResponse.success("Exam started", saved);
    }

    // ===================== QUESTIONS (only meaningful once exam has started) =====================

    @GetMapping("/{roomId}/questions")
    public ApiResponse<List<Problem>> getRoomQuestions(@PathVariable String roomId) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        List<RoomQuestion> roomQuestions = roomQuestionRepository.findByRoomIdOrderByOrderNoAsc(roomOpt.get().getId());
        List<Problem> problems = roomQuestions.stream()
                .map(rq -> problemRepository.findById(rq.getQuestionId()).orElse(null))
                .filter(p -> p != null)
                .collect(Collectors.toList());
        return ApiResponse.success("Questions fetched", problems);
    }

    @GetMapping("/{roomId}/my-submissions/{email}")
    public ApiResponse<List<RoomSubmission>> getMySubmissions(@PathVariable String roomId, @PathVariable String email) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        return ApiResponse.success("Submissions fetched",
                roomSubmissionRepository.findByRoomIdAndUserEmail(roomOpt.get().getId(), email));
    }

    // ===================== AUTOSAVE (draft — code/language/marked, no scoring) =====================

    @PostMapping("/{roomId}/autosave")
    public ApiResponse<String> autoSave(@PathVariable String roomId, @RequestBody AutoSaveRequest request) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Room room = roomOpt.get();

        Optional<RoomParticipant> participantOpt = roomParticipantRepository.findByRoomIdAndUserEmail(room.getId(), request.getEmail());
        if (participantOpt.isEmpty() || participantOpt.get().getSubmittedAt() != null) {
            return ApiResponse.error("No active attempt to save");
        }
        if (participantOpt.get().getEndsAt() != null && participantOpt.get().getEndsAt().isBefore(LocalDateTime.now())) {
            return ApiResponse.error("Time is up");
        }

        RoomSubmission submission = roomSubmissionRepository
                .findByRoomIdAndUserEmailAndQuestionId(room.getId(), request.getEmail(), request.getQuestionId())
                .orElseGet(() -> {
                    RoomSubmission fresh = new RoomSubmission();
                    fresh.setRoomId(room.getId());
                    fresh.setUserEmail(request.getEmail());
                    fresh.setQuestionId(request.getQuestionId());
                    return fresh;
                });

        submission.setCode(request.getCode());
        submission.setLanguage(request.getLanguage());
        if (request.getMarkedForReview() != null) {
            submission.setMarkedForReview(request.getMarkedForReview());
        }
        if ("UNATTEMPTED".equals(submission.getStatus())) {
            submission.setStatus("ANSWERED");
        }
        roomSubmissionRepository.save(submission);

        return ApiResponse.success("Saved", "ok");
    }

    // ===================== SUBMIT ONE QUESTION (finalizes verdict + marks for that question) =====================

    @PostMapping("/{roomId}/submit-question")
    public ApiResponse<RoomSubmission> submitQuestion(@PathVariable String roomId, @RequestBody SubmitQuestionRequest request) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Room room = roomOpt.get();

        Optional<RoomParticipant> participantOpt = roomParticipantRepository.findByRoomIdAndUserEmail(room.getId(), request.getEmail());
        if (participantOpt.isEmpty() || participantOpt.get().getSubmittedAt() != null) {
            return ApiResponse.error("No active attempt");
        }
        if (participantOpt.get().getEndsAt() != null && participantOpt.get().getEndsAt().isBefore(LocalDateTime.now())) {
            return ApiResponse.error("Time is up");
        }

        RoomSubmission submission = roomSubmissionRepository
                .findByRoomIdAndUserEmailAndQuestionId(room.getId(), request.getEmail(), request.getQuestionId())
                .orElseGet(() -> {
                    RoomSubmission fresh = new RoomSubmission();
                    fresh.setRoomId(room.getId());
                    fresh.setUserEmail(request.getEmail());
                    fresh.setQuestionId(request.getQuestionId());
                    return fresh;
                });

        submission.setCode(request.getCode());
        submission.setLanguage(request.getLanguage());
        submission.setStatus(request.getStatus());
        submission.setMarks(request.getMarks() == null ? 0 : request.getMarks());
        submission.setSubmittedAt(LocalDateTime.now());

        RoomSubmission saved = roomSubmissionRepository.save(submission);
        return ApiResponse.success("Question submitted", saved);
    }

    // ===================== FINISH EXAM (manual submit, timer-end, exit, or violation limit) =====================

    @PostMapping("/{roomId}/finish")
    public ApiResponse<RoomParticipant> finishExam(@PathVariable String roomId, @RequestBody RoomUserRequest request) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Room room = roomOpt.get();

        Optional<RoomParticipant> participantOpt = roomParticipantRepository.findByRoomIdAndUserEmail(room.getId(), request.getEmail());
        if (participantOpt.isEmpty()) {
            return ApiResponse.error("You haven't joined this room");
        }
        RoomParticipant participant = participantOpt.get();

        if (participant.getSubmittedAt() != null) {
            return ApiResponse.success("Already submitted", participant);
        }

        finalizeSubmission(participant, room);
        return ApiResponse.success("Exam submitted", participant);
    }

    private void finalizeSubmission(RoomParticipant participant, Room room) {
        List<RoomSubmission> submissions = roomSubmissionRepository.findByRoomIdAndUserEmail(room.getId(), participant.getUserEmail());
        int totalScore = submissions.stream()
                .filter(s -> "ACCEPTED".equals(s.getStatus()))
                .mapToInt(s -> s.getMarks() == null ? 0 : s.getMarks())
                .sum();

        participant.setScore(totalScore);
        participant.setSubmittedAt(LocalDateTime.now());
        if (participant.getStartedAt() != null) {
            participant.setTimeTakenSeconds((int) ChronoUnit.SECONDS.between(participant.getStartedAt(), participant.getSubmittedAt()));
        }
        roomParticipantRepository.save(participant);
    }

    // ===================== ANTI-CHEAT: fullscreen violations (2 warnings, 3rd = auto-submit) =====================

    @PostMapping("/{roomId}/violation")
    public ApiResponse<RoomParticipant> reportViolation(@PathVariable String roomId, @RequestBody RoomUserRequest request) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Room room = roomOpt.get();

        Optional<RoomParticipant> participantOpt = roomParticipantRepository.findByRoomIdAndUserEmail(room.getId(), request.getEmail());
        if (participantOpt.isEmpty()) {
            return ApiResponse.error("You haven't joined this room");
        }
        RoomParticipant participant = participantOpt.get();
        if (participant.getSubmittedAt() != null) {
            return ApiResponse.success("Already submitted", participant);
        }

        participant.setViolationCount(participant.getViolationCount() + 1);
        roomParticipantRepository.save(participant);

        if (participant.getViolationCount() >= 3) {
            finalizeSubmission(participant, room);
        }

        return ApiResponse.success("Violation recorded", participant);
    }

    // ===================== LEADERBOARD (public — viewable with just the Room ID) =====================

    @GetMapping("/{roomId}/leaderboard")
    public ApiResponse<List<LeaderboardEntry>> getLeaderboard(@PathVariable String roomId) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Room room = roomOpt.get();

        List<RoomParticipant> participants = roomParticipantRepository.findByRoomIdOrderByScoreDescTimeTakenSecondsAsc(room.getId());

        List<LeaderboardEntry> entries = new ArrayList<>();
        int rank = 1;
        for (RoomParticipant p : participants) {
            if (p.getSubmittedAt() == null) continue; // only finished attempts appear on the board
            if (room.getCreatorEmail() != null && room.getCreatorEmail().equalsIgnoreCase(p.getUserEmail())) continue; // host isn't a participant

            List<RoomSubmission> submissions = roomSubmissionRepository.findByRoomIdAndUserEmail(room.getId(), p.getUserEmail());
            int solved = (int) submissions.stream().filter(s -> "ACCEPTED".equals(s.getStatus())).count();
            int attempted = (int) submissions.stream().filter(s -> !"UNATTEMPTED".equals(s.getStatus())).count();
            double accuracy = attempted == 0 ? 0 : Math.round((solved * 10000.0 / attempted)) / 100.0;

            entries.add(new LeaderboardEntry(rank++, p.getUserName(), p.getScore(), solved, accuracy, p.getTimeTakenSeconds(), true));
        }

        return ApiResponse.success("Leaderboard fetched", entries);
    }

    // ===================== HOST CONTROLS =====================

    @GetMapping("/{roomId}/participants")
    public ApiResponse<List<RoomParticipant>> getParticipants(@PathVariable String roomId) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Room room = roomOpt.get();
        List<RoomParticipant> participants = roomParticipantRepository.findByRoomIdOrderByJoinedAtAsc(room.getId());
        if (room.getCreatorEmail() != null) {
            participants = participants.stream()
                    .filter(p -> !room.getCreatorEmail().equalsIgnoreCase(p.getUserEmail()))
                    .collect(Collectors.toList());
        }
        return ApiResponse.success("Participants fetched", participants);
    }

    @PostMapping("/{roomId}/start")
    public ApiResponse<Room> startRoom(@PathVariable String roomId, @RequestParam String email) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Room room = roomOpt.get();
        if (!room.getCreatorEmail().equals(email)) {
            return ApiResponse.error("Only the room creator can start this room");
        }
        room.setStatus("LIVE");
        return ApiResponse.success("Room started", roomRepository.save(room));
    }

    @PostMapping("/{roomId}/end")
    public ApiResponse<Room> endRoom(@PathVariable String roomId, @RequestParam String email) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Room room = roomOpt.get();
        if (!room.getCreatorEmail().equals(email)) {
            return ApiResponse.error("Only the room creator can end this room");
        }
        room.setStatus("COMPLETED");
        roomRepository.save(room);

        // Force-finalize anyone still mid-attempt so scores/leaderboard are accurate
        List<RoomParticipant> participants = roomParticipantRepository.findByRoomIdOrderByJoinedAtAsc(room.getId());
        for (RoomParticipant p : participants) {
            if (p.getSubmittedAt() == null && p.isAttempted()) {
                finalizeSubmission(p, room);
            }
        }

        return ApiResponse.success("Room ended", room);
    }

    @DeleteMapping("/{roomId}")
    @org.springframework.transaction.annotation.Transactional
    public ApiResponse<String> deleteRoom(@PathVariable String roomId, @RequestParam String email) {
        try {
            Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
            if (roomOpt.isEmpty()) {
                return ApiResponse.error("No room found with that ID");
            }
            Room room = roomOpt.get();
            if (!room.getCreatorEmail().trim().equalsIgnoreCase(email.trim())) {
                return ApiResponse.error("Only the room creator can delete this room");
            }

            roomSubmissionRepository.deleteByRoomId(room.getId());
            roomParticipantRepository.deleteByRoomId(room.getId());
            roomQuestionRepository.deleteByRoomId(room.getId());
            roomRepository.delete(room);

            return ApiResponse.success("Room deleted", "ok");
        } catch (Exception e) {
            e.printStackTrace();
            return ApiResponse.error("Delete failed: " + e.getMessage());
        }
    }

    @GetMapping("/{roomId}/export")
    public ApiResponse<String> exportResults(@PathVariable String roomId, @RequestParam String email) {
        Optional<Room> roomOpt = roomRepository.findByRoomId(roomId);
        if (roomOpt.isEmpty()) {
            return ApiResponse.error("No room found with that ID");
        }
        Room room = roomOpt.get();
        if (!room.getCreatorEmail().equals(email)) {
            return ApiResponse.error("Only the room creator can export results");
        }

        List<RoomParticipant> participants = roomParticipantRepository.findByRoomIdOrderByScoreDescTimeTakenSecondsAsc(room.getId());
        StringBuilder csv = new StringBuilder("Name,Email,Score,Attempted,Submitted,TimeTakenSeconds,Violations\n");
        for (RoomParticipant p : participants) {
            csv.append(String.join(",",
                    safe(p.getUserName()), safe(p.getUserEmail()), String.valueOf(p.getScore()),
                    String.valueOf(p.isAttempted()), String.valueOf(p.getSubmittedAt() != null),
                    String.valueOf(p.getTimeTakenSeconds() == null ? "" : p.getTimeTakenSeconds()),
                    String.valueOf(p.getViolationCount())));
            csv.append("\n");
        }

        return ApiResponse.success("Export ready", csv.toString());
    }

    private String safe(String value) {
        return value == null ? "" : value.replace(",", " ");
    }
}
