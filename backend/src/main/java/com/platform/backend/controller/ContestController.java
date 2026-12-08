package com.platform.backend.controller;

import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.ContestStatus;
import com.platform.backend.dto.CreateContestRequest;
import com.platform.backend.dto.RejectContestRequest;
import com.platform.backend.dto.RoomUserRequest;
import com.platform.backend.dto.UpdateContestDatesRequest;
import com.platform.backend.entity.Certificate;
import com.platform.backend.entity.Contest;
import com.platform.backend.entity.ContestParticipant;
import com.platform.backend.entity.Problem;
import com.platform.backend.entity.Submission;
import com.platform.backend.repository.CertificateRepository;
import com.platform.backend.repository.ContestParticipantRepository;
import com.platform.backend.repository.ContestRepository;
import com.platform.backend.repository.ProblemRepository;
import com.platform.backend.repository.SubmissionRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/contests")
@CrossOrigin(origins = "http://localhost:5173")
public class ContestController {

    private final ContestRepository contestRepository;
    private final ContestParticipantRepository contestParticipantRepository;
    private final SubmissionRepository submissionRepository;
    private final ProblemRepository problemRepository;
    private final CertificateRepository certificateRepository;

    public ContestController(ContestRepository contestRepository,
                              ContestParticipantRepository contestParticipantRepository,
                              SubmissionRepository submissionRepository,
                              ProblemRepository problemRepository,
                              CertificateRepository certificateRepository) {
        this.contestRepository = contestRepository;
        this.contestParticipantRepository = contestParticipantRepository;
        this.submissionRepository = submissionRepository;
        this.problemRepository = problemRepository;
        this.certificateRepository = certificateRepository;
    }

    // ===================== ADMIN: create / list all / delete =====================

    @PostMapping("/admin")
    public ApiResponse<Contest> createContest(@RequestBody CreateContestRequest request) {
        Contest contest = buildContestFromRequest(request);
        contest.setStatus("APPROVED"); // admin-created contests go live immediately, no approval needed
        Contest saved = contestRepository.save(contest);
        return ApiResponse.success("Contest created", saved);
    }

    @GetMapping("/admin")
    public ApiResponse<List<Contest>> getAllContests() {
        List<Contest> all = contestRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(c -> !"PENDING".equals(c.getStatus()))
                .collect(Collectors.toList());
        return ApiResponse.success("Contests fetched", all);
    }

    @DeleteMapping("/admin/{id}")
    public ApiResponse<String> deleteContest(@PathVariable Long id) {
        if (!contestRepository.existsById(id)) {
            return ApiResponse.error("Contest not found");
        }
        contestRepository.deleteById(id);
        return ApiResponse.success("Contest deleted", "ok");
    }

    // ===================== ADMIN: review user-submitted contest requests =====================

    @GetMapping("/admin/requests")
    public ApiResponse<List<Contest>> getPendingRequests() {
        List<Contest> pending = contestRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(c -> "PENDING".equals(c.getStatus()))
                .collect(Collectors.toList());
        return ApiResponse.success("Pending requests fetched", pending);
    }

    @PostMapping("/admin/requests/{id}/approve")
    public ApiResponse<Contest> approveRequest(@PathVariable Long id) {
        Optional<Contest> contestOpt = contestRepository.findById(id);
        if (contestOpt.isEmpty()) {
            return ApiResponse.error("Request not found");
        }
        Contest contest = contestOpt.get();
        contest.setStatus("APPROVED");
        Contest saved = contestRepository.save(contest);
        return ApiResponse.success("Contest approved — it's now live", saved);
    }

    @PostMapping("/admin/requests/{id}/reject")
    public ApiResponse<Contest> rejectRequest(@PathVariable Long id, @RequestBody RejectContestRequest request) {
        Optional<Contest> contestOpt = contestRepository.findById(id);
        if (contestOpt.isEmpty()) {
            return ApiResponse.error("Request not found");
        }
        Contest contest = contestOpt.get();
        contest.setStatus("REJECTED");
        contest.setRejectionReason(request.getReason());
        Contest saved = contestRepository.save(contest);
        return ApiResponse.success("Request rejected", saved);
    }

    // ===================== USER: request a new contest =====================

    @PostMapping("/request")
    public ApiResponse<Contest> requestContest(@RequestBody CreateContestRequest request) {
        if (request.getHostName() == null || request.getHostName().isBlank()
                || request.getHostEmail() == null || request.getHostEmail().isBlank()) {
            return ApiResponse.error("Host name and email are required");
        }
        Contest contest = buildContestFromRequest(request);
        contest.setStatus("PENDING"); // waits for an admin to approve before it goes live
        Contest saved = contestRepository.save(contest);
        return ApiResponse.success("Contest request submitted — an admin will review it shortly", saved);
    }

    // Every contest request this user has submitted, whatever the current status
    // (pending / approved / rejected), so they can track it.
    @GetMapping("/my-requests/{email}")
    public ApiResponse<List<Contest>> getMyRequests(@PathVariable String email) {
        List<Contest> mine = contestRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(c -> email.equalsIgnoreCase(c.getCreatedByEmail()))
                .collect(Collectors.toList());
        return ApiResponse.success("Your contest requests fetched", mine);
    }

    // A user can withdraw their own request, but only while it hasn't gone
    // live yet — once a contest is APPROVED, people may already be relying
    // on it (joined, solving problems), so only an admin can remove it then.
    @DeleteMapping("/my-requests/{id}/{email}")
    public ApiResponse<String> deleteMyRequest(@PathVariable Long id, @PathVariable String email) {
        Optional<Contest> contestOpt = contestRepository.findById(id);
        if (contestOpt.isEmpty()) {
            return ApiResponse.error("Contest not found");
        }
        Contest contest = contestOpt.get();
        if (contest.getCreatedByEmail() == null || !contest.getCreatedByEmail().equalsIgnoreCase(email)) {
            return ApiResponse.error("You can only delete contests you requested yourself");
        }
        if ("APPROVED".equals(contest.getStatus())) {
            return ApiResponse.error("This contest is already live — ask an admin to remove it");
        }
        contestRepository.deleteById(id);
        return ApiResponse.success("Request deleted", "ok");
    }

    // The person who requested the contest can shorten or extend its schedule
    // any time — even after it's live — since changing a date doesn't touch
    // anyone's submissions or scores the way deleting the contest would.
    @PostMapping("/my-requests/{id}/{email}/dates")
    public ApiResponse<Contest> updateMyRequestDates(@PathVariable Long id, @PathVariable String email,
                                                       @RequestBody UpdateContestDatesRequest request) {
        Optional<Contest> contestOpt = contestRepository.findById(id);
        if (contestOpt.isEmpty()) {
            return ApiResponse.error("Contest not found");
        }
        Contest contest = contestOpt.get();
        if (contest.getCreatedByEmail() == null || !contest.getCreatedByEmail().equalsIgnoreCase(email)) {
            return ApiResponse.error("You can only edit contests you requested yourself");
        }
        if ("REJECTED".equals(contest.getStatus())) {
            return ApiResponse.error("This request was rejected — it can't be rescheduled");
        }

        if (request.getStartsAt() != null) {
            try {
                contest.setStartsAt(request.getStartsAt().isBlank() ? null : LocalDateTime.parse(request.getStartsAt()));
            } catch (Exception e) {
                return ApiResponse.error("Invalid start date/time");
            }
        }
        if (request.getExpiresAt() != null) {
            try {
                contest.setExpiresAt(request.getExpiresAt().isBlank() ? null : LocalDateTime.parse(request.getExpiresAt()));
            } catch (Exception e) {
                return ApiResponse.error("Invalid expiry date/time");
            }
        }

        Contest saved = contestRepository.save(contest);
        return ApiResponse.success("Dates updated", saved);
    }

    private Contest buildContestFromRequest(CreateContestRequest request) {
        Contest contest = new Contest();
        contest.setTitle(request.getTitle());
        contest.setDescription(request.getDescription());
        contest.setProblemIds(request.getProblemIds() == null ? "" :
                request.getProblemIds().stream().map(String::valueOf).collect(Collectors.joining(",")));
        contest.setMinScore(request.getMinScore() == null ? 0 : request.getMinScore());
        contest.setCertificateTitle(request.getCertificateTitle());
        contest.setCertificateDescription(request.getCertificateDescription());
        contest.setCreatedByEmail(request.getCreatedByEmail());
        contest.setHostName(request.getHostName());
        contest.setHostEmail(request.getHostEmail());
        contest.setCompanyName(request.getCompanyName());
        contest.setCreatedAt(LocalDateTime.now());

        if (request.getStartsAt() != null && !request.getStartsAt().isBlank()) {
            try {
                contest.setStartsAt(LocalDateTime.parse(request.getStartsAt()));
            } catch (Exception ignored) {
                // leave null — treated as already-started/no scheduled start
            }
        }

        if (request.getExpiresAt() != null && !request.getExpiresAt().isBlank()) {
            try {
                contest.setExpiresAt(LocalDateTime.parse(request.getExpiresAt()));
            } catch (Exception ignored) {
                // leave null — treated as never-expiring
            }
        }

        return contest;
    }

    // ===================== USER: browse / join / status / claim =====================

    @GetMapping("/active")
    public ApiResponse<List<Contest>> getActiveContests() {
        List<Contest> active = contestRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(c -> "APPROVED".equals(c.getStatus()))
                .filter(c -> c.getExpiresAt() == null || c.getExpiresAt().isAfter(LocalDateTime.now()))
                .collect(Collectors.toList());
        return ApiResponse.success("Active contests fetched", active);
    }

    @GetMapping("/{id}")
    public ApiResponse<Contest> getContest(@PathVariable Long id) {
        Optional<Contest> contestOpt = contestRepository.findById(id);
        if (contestOpt.isEmpty()) {
            return ApiResponse.error("Contest not found");
        }
        return ApiResponse.success("Contest fetched", contestOpt.get());
    }

    @GetMapping("/{id}/problems")
    public ApiResponse<List<Problem>> getContestProblems(@PathVariable Long id) {
        Optional<Contest> contestOpt = contestRepository.findById(id);
        if (contestOpt.isEmpty()) {
            return ApiResponse.error("Contest not found");
        }
        List<Long> problemIds = parseProblemIds(contestOpt.get());
        List<Problem> problems = problemIds.stream()
                .map(pid -> problemRepository.findById(pid).orElse(null))
                .filter(p -> p != null)
                .collect(Collectors.toList());
        return ApiResponse.success("Problems fetched", problems);
    }

    @PostMapping("/{id}/join")
    public ApiResponse<ContestParticipant> joinContest(@PathVariable Long id, @RequestBody RoomUserRequest request) {
        Optional<Contest> contestOpt = contestRepository.findById(id);
        if (contestOpt.isEmpty()) {
            return ApiResponse.error("Contest not found");
        }
        Contest contest = contestOpt.get();
        if (contest.getExpiresAt() != null && contest.getExpiresAt().isBefore(LocalDateTime.now())) {
            return ApiResponse.error("This contest has expired");
        }
        if (contest.getStartsAt() != null && contest.getStartsAt().isAfter(LocalDateTime.now())) {
            return ApiResponse.error("This contest hasn't started yet");
        }

        Optional<ContestParticipant> existing = contestParticipantRepository.findByContestIdAndUserEmail(id, request.getEmail());
        if (existing.isPresent()) {
            return ApiResponse.success("Already joined", existing.get());
        }

        ContestParticipant participant = new ContestParticipant();
        participant.setContestId(id);
        participant.setUserEmail(request.getEmail());
        participant.setUserName(request.getName());
        participant.setJoinedAt(LocalDateTime.now());

        ContestParticipant saved = contestParticipantRepository.save(participant);
        return ApiResponse.success("Joined contest", saved);
    }

    @GetMapping("/{id}/status/{email}")
    public ApiResponse<ContestStatus> getStatus(@PathVariable Long id, @PathVariable String email) {
        Optional<Contest> contestOpt = contestRepository.findById(id);
        if (contestOpt.isEmpty()) {
            return ApiResponse.error("Contest not found");
        }
        Contest contest = contestOpt.get();

        ContestStatus status = new ContestStatus();
        Optional<ContestParticipant> participantOpt = contestParticipantRepository.findByContestIdAndUserEmail(id, email);
        status.setJoined(participantOpt.isPresent());
        status.setCertificateClaimed(participantOpt.map(ContestParticipant::isCertificateClaimed).orElse(false));
        status.setExpired(contest.getExpiresAt() != null && contest.getExpiresAt().isBefore(LocalDateTime.now()));

        List<Long> problemIds = parseProblemIds(contest);
        status.setTotalProblems(problemIds.size());

        List<Submission> accepted = submissionRepository.findByUserEmailAndVerdictAndProblemIdIn(email, "ACCEPTED", problemIds);
        // Only submissions made AFTER joining count — solving a problem before you
        // even entered the contest shouldn't give free credit.
        LocalDateTime joinedAt = participantOpt.map(ContestParticipant::getJoinedAt).orElse(null);
        if (joinedAt != null) {
            accepted = accepted.stream()
                    .filter(s -> s.getCreatedAt() != null && !s.getCreatedAt().isBefore(joinedAt))
                    .collect(Collectors.toList());
        } else {
            accepted = List.of(); // not joined yet — no score to show
        }

        // one best (highest-point) submission counted per problem, so resubmitting never inflates the score
        List<Submission> bestPerProblem = accepted.stream()
                .collect(Collectors.toMap(Submission::getProblemId, s -> s, (a, b) -> a.getPoints() >= b.getPoints() ? a : b))
                .values().stream().collect(Collectors.toList());

        int score = bestPerProblem.stream().mapToInt(s -> s.getPoints() == null ? 0 : s.getPoints()).sum();
        status.setScore(score);
        status.setSolved(bestPerProblem.size());
        status.setSolvedProblemIds(bestPerProblem.stream().map(Submission::getProblemId).collect(Collectors.toList()));
        status.setViolationCount(participantOpt.map(ContestParticipant::getViolationCount).orElse(0));

        int minScore = contest.getMinScore() == null ? 0 : contest.getMinScore();
        status.setEligibleForCertificate(score >= minScore && !status.isCertificateClaimed());

        return ApiResponse.success("Status fetched", status);
    }

    // ===================== ANTI-CHEAT: fullscreen violations in the protected Contest Room =====================

    @PostMapping("/{id}/violation")
    public ApiResponse<ContestParticipant> reportViolation(@PathVariable Long id, @RequestBody RoomUserRequest request) {
        Optional<ContestParticipant> participantOpt = contestParticipantRepository.findByContestIdAndUserEmail(id, request.getEmail());
        if (participantOpt.isEmpty()) {
            return ApiResponse.error("You haven't joined this contest");
        }
        ContestParticipant participant = participantOpt.get();
        participant.setViolationCount(participant.getViolationCount() + 1);
        ContestParticipant saved = contestParticipantRepository.save(participant);
        return ApiResponse.success("Violation recorded", saved);
    }

    @PostMapping("/{id}/claim-certificate")
    public ApiResponse<Certificate> claimCertificate(@PathVariable Long id, @RequestBody RoomUserRequest request) {
        Optional<Contest> contestOpt = contestRepository.findById(id);
        if (contestOpt.isEmpty()) {
            return ApiResponse.error("Contest not found");
        }
        Contest contest = contestOpt.get();

        if (contest.getExpiresAt() != null && contest.getExpiresAt().isBefore(LocalDateTime.now())) {
            return ApiResponse.error("This contest has expired — certificates can no longer be claimed");
        }

        Optional<ContestParticipant> participantOpt = contestParticipantRepository.findByContestIdAndUserEmail(id, request.getEmail());
        if (participantOpt.isEmpty()) {
            return ApiResponse.error("Join the contest before claiming a certificate");
        }
        ContestParticipant participant = participantOpt.get();
        if (participant.isCertificateClaimed()) {
            return ApiResponse.error("You've already claimed this certificate");
        }

        // Re-verify the score server-side — never trust the client
        List<Long> problemIds = parseProblemIds(contest);
        List<Submission> accepted = submissionRepository.findByUserEmailAndVerdictAndProblemIdIn(request.getEmail(), "ACCEPTED", problemIds);
        accepted = accepted.stream()
                .filter(s -> s.getCreatedAt() != null && !s.getCreatedAt().isBefore(participant.getJoinedAt()))
                .collect(Collectors.toList());
        List<Submission> bestPerProblem = accepted.stream()
                .collect(Collectors.toMap(Submission::getProblemId, s -> s, (a, b) -> a.getPoints() >= b.getPoints() ? a : b))
                .values().stream().collect(Collectors.toList());
        int score = bestPerProblem.stream().mapToInt(s -> s.getPoints() == null ? 0 : s.getPoints()).sum();

        int minScore = contest.getMinScore() == null ? 0 : contest.getMinScore();
        if (score < minScore) {
            return ApiResponse.error("You haven't reached the required score yet (" + score + "/" + minScore + ")");
        }

        Certificate certificate = new Certificate();
        certificate.setUserEmail(participant.getUserEmail());
        // Use the name captured at JOIN time (not whatever's in the request body /
        // localStorage right now) so the certificate always matches what the user
        // entered when they joined the contest — even if they edit their profile
        // name afterwards.
        certificate.setUserName(participant.getUserName());
        certificate.setMilestoneKey("CONTEST_" + contest.getId());
        certificate.setMilestoneTitle(contest.getCertificateTitle() != null ? contest.getCertificateTitle() : contest.getTitle());
        certificate.setMilestoneDescription(contest.getCertificateDescription());
        certificate.setVerificationId("CDFY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        certificate.setIssuedAt(LocalDateTime.now());
        Certificate savedCertificate = certificateRepository.save(certificate);

        participant.setCertificateClaimed(true);
        contestParticipantRepository.save(participant);

        return ApiResponse.success("Certificate claimed", savedCertificate);
    }

    private List<Long> parseProblemIds(Contest contest) {
        List<Long> ids = new ArrayList<>();
        if (contest.getProblemIds() == null) return ids;
        for (String part : contest.getProblemIds().split(",")) {
            String trimmed = part.trim();
            if (!trimmed.isEmpty()) {
                try {
                    ids.add(Long.parseLong(trimmed));
                } catch (NumberFormatException ignored) {
                    // skip malformed entries
                }
            }
        }
        return ids;
    }
}
