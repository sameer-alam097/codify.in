package com.platform.backend.controller;

import com.platform.backend.dto.ApiResponse;
import com.platform.backend.dto.CreateTicketRequest;
import com.platform.backend.dto.TicketReplyRequest;
import com.platform.backend.dto.TicketReplyResponse;
import com.platform.backend.dto.TicketResponse;
import com.platform.backend.dto.TicketStatusRequest;
import com.platform.backend.dto.TicketSummaryResponse;
import com.platform.backend.entity.Role;
import com.platform.backend.entity.SupportTicket;
import com.platform.backend.entity.TicketReply;
import com.platform.backend.entity.User;
import com.platform.backend.repository.SupportTicketRepository;
import com.platform.backend.repository.TicketReplyRepository;
import com.platform.backend.repository.UserRepository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

// User-raised support tickets, with an admin-facing side to view every
// ticket and reply. A ticket gets a friendly reference like SUP-2026-000082
// the moment it's created; the admin dashboard lists every ticket across
// every user, newest first, with an unread/open count.
@RestController
@RequestMapping("/api/support")
@CrossOrigin(origins = "http://localhost:5173")
public class SupportController {

    private final SupportTicketRepository ticketRepository;
    private final TicketReplyRepository replyRepository;
    private final UserRepository userRepository;

    public SupportController(SupportTicketRepository ticketRepository,
                              TicketReplyRepository replyRepository,
                              UserRepository userRepository) {
        this.ticketRepository = ticketRepository;
        this.replyRepository = replyRepository;
        this.userRepository = userRepository;
    }

    private String generateTicketNumber() {
        int year = LocalDateTime.now().getYear();
        long sequence = ticketRepository.count() + 1;
        String candidate = String.format("SUP-%d-%06d", year, sequence);
        // Extremely unlikely to collide, but guard against it anyway
        // (e.g. if older tickets were deleted).
        while (ticketRepository.findByTicketNumber(candidate).isPresent()) {
            sequence++;
            candidate = String.format("SUP-%d-%06d", year, sequence);
        }
        return candidate;
    }

    private TicketSummaryResponse toSummary(SupportTicket ticket) {
        List<TicketReply> replies = replyRepository.findByTicketIdOrderByCreatedAtAsc(ticket.getId());
        String lastActivityBy = ticket.getUserName();
        LocalDateTime lastActivityAt = ticket.getCreatedAt();
        if (!replies.isEmpty()) {
            TicketReply last = replies.get(replies.size() - 1);
            lastActivityBy = last.getSenderName();
            lastActivityAt = last.getCreatedAt();
        }
        return new TicketSummaryResponse(
                ticket.getId(), ticket.getTicketNumber(), ticket.getTitle(), ticket.getCategory(),
                ticket.getPriority(), ticket.getStatus(), ticket.getUserEmail(), ticket.getUserName(),
                ticket.getCreatedAt(), ticket.getUpdatedAt(), lastActivityBy, lastActivityAt
        );
    }

    private TicketResponse toResponse(SupportTicket ticket) {
        List<TicketReplyResponse> replies = replyRepository.findByTicketIdOrderByCreatedAtAsc(ticket.getId())
                .stream()
                .map(reply -> new TicketReplyResponse(
                        reply.getId(), reply.getSenderEmail(), reply.getSenderName(), reply.getSenderRole(),
                        reply.getMessage(), reply.getCreatedAt()
                ))
                .collect(Collectors.toList());

        return new TicketResponse(
                ticket.getId(), ticket.getTicketNumber(), ticket.getTitle(), ticket.getCategory(),
                ticket.getDescription(), ticket.getPriority(), ticket.getStatus(), ticket.getUserEmail(),
                ticket.getUserName(), ticket.getCreatedAt(), ticket.getUpdatedAt(), ticket.getClosedAt(), replies
        );
    }

    // Create a new ticket (user)
    @PostMapping("/tickets")
    public ApiResponse<TicketResponse> createTicket(@RequestBody CreateTicketRequest request) {
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            return ApiResponse.error("Ticket title is required");
        }
        if (request.getDescription() == null || request.getDescription().isBlank()) {
            return ApiResponse.error("Please describe the issue");
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        LocalDateTime now = LocalDateTime.now();

        SupportTicket ticket = new SupportTicket();
        ticket.setTicketNumber(generateTicketNumber());
        ticket.setTitle(request.getTitle().trim());
        ticket.setCategory(request.getCategory() == null || request.getCategory().isBlank()
                ? "General" : request.getCategory().trim());
        ticket.setDescription(request.getDescription().trim());
        ticket.setPriority(request.getPriority() == null || request.getPriority().isBlank()
                ? "MEDIUM" : request.getPriority().trim().toUpperCase());
        ticket.setStatus("OPEN");
        ticket.setUserEmail(user.getEmail());
        ticket.setUserName(user.getName());
        ticket.setCreatedAt(now);
        ticket.setUpdatedAt(now);

        SupportTicket saved = ticketRepository.save(ticket);

        return ApiResponse.success("Ticket raised — you'll get updates here.", toResponse(saved));
    }

    // My tickets (user)
    @GetMapping("/tickets/my")
    public ApiResponse<List<TicketSummaryResponse>> getMyTickets(@RequestParam String email) {
        List<TicketSummaryResponse> tickets = ticketRepository.findByUserEmailOrderByCreatedAtDesc(email)
                .stream()
                .map(this::toSummary)
                .collect(Collectors.toList());
        return ApiResponse.success("Tickets fetched", tickets);
    }

    // All tickets (admin), optional ?status=OPEN|CLOSED filter
    @GetMapping("/tickets")
    public ApiResponse<List<TicketSummaryResponse>> getAllTickets(
            @RequestParam(required = false) String status) {
        List<SupportTicket> tickets = (status == null || status.isBlank())
                ? ticketRepository.findAllByOrderByCreatedAtDesc()
                : ticketRepository.findByStatusOrderByCreatedAtDesc(status.toUpperCase());

        List<TicketSummaryResponse> response = tickets.stream()
                .map(this::toSummary)
                .collect(Collectors.toList());
        return ApiResponse.success("Tickets fetched", response);
    }

    // Open-ticket count for the admin sidebar badge
    @GetMapping("/tickets/open-count")
    public ApiResponse<Integer> getOpenCount() {
        return ApiResponse.success("Count fetched", ticketRepository.countByStatus("OPEN"));
    }

    // One ticket with its full reply thread (user who owns it, or an admin)
    @GetMapping("/tickets/{id}")
    public ApiResponse<TicketResponse> getTicket(@PathVariable Long id, @RequestParam String email) {
        SupportTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        Optional<User> requester = userRepository.findByEmail(email);
        boolean isAdmin = requester.isPresent() && requester.get().getRole() == Role.ADMIN;
        boolean isOwner = ticket.getUserEmail().equalsIgnoreCase(email);

        if (!isAdmin && !isOwner) {
            return ApiResponse.error("You don't have access to this ticket");
        }

        return ApiResponse.success("Ticket fetched", toResponse(ticket));
    }

    // Reply on a ticket — either the ticket owner or an admin
    @PostMapping("/tickets/{id}/reply")
    public ApiResponse<TicketResponse> reply(@PathVariable Long id, @RequestBody TicketReplyRequest request) {
        if (request.getMessage() == null || request.getMessage().isBlank()) {
            return ApiResponse.error("Reply can't be empty");
        }

        SupportTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        User sender = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean isAdmin = sender.getRole() == Role.ADMIN;
        boolean isOwner = ticket.getUserEmail().equalsIgnoreCase(sender.getEmail());

        if (!isAdmin && !isOwner) {
            return ApiResponse.error("You don't have access to this ticket");
        }
        if ("CLOSED".equals(ticket.getStatus())) {
            return ApiResponse.error("This ticket is closed. Raise a new ticket if you still need help.");
        }

        TicketReply reply = new TicketReply();
        reply.setTicketId(ticket.getId());
        reply.setSenderEmail(sender.getEmail());
        reply.setSenderName(sender.getName());
        reply.setSenderRole(isAdmin ? "ADMIN" : "USER");
        reply.setMessage(request.getMessage().trim());
        reply.setCreatedAt(LocalDateTime.now());
        replyRepository.save(reply);

        ticket.setUpdatedAt(LocalDateTime.now());
        ticketRepository.save(ticket);

        return ApiResponse.success("Reply sent", toResponse(ticket));
    }

    // Close a ticket — owner or admin
    @PostMapping("/tickets/{id}/close")
    public ApiResponse<TicketResponse> closeTicket(@PathVariable Long id, @RequestBody TicketStatusRequest request) {
        SupportTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        Optional<User> requester = userRepository.findByEmail(request.getEmail());
        boolean isAdmin = requester.isPresent() && requester.get().getRole() == Role.ADMIN;
        boolean isOwner = ticket.getUserEmail().equalsIgnoreCase(request.getEmail());

        if (!isAdmin && !isOwner) {
            return ApiResponse.error("You don't have access to this ticket");
        }

        ticket.setStatus("CLOSED");
        ticket.setClosedAt(LocalDateTime.now());
        ticket.setUpdatedAt(LocalDateTime.now());
        ticketRepository.save(ticket);

        return ApiResponse.success("Ticket closed", toResponse(ticket));
    }

    // Reopen a closed ticket — owner or admin
    @PostMapping("/tickets/{id}/reopen")
    public ApiResponse<TicketResponse> reopenTicket(@PathVariable Long id, @RequestBody TicketStatusRequest request) {
        SupportTicket ticket = ticketRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Ticket not found"));

        Optional<User> requester = userRepository.findByEmail(request.getEmail());
        boolean isAdmin = requester.isPresent() && requester.get().getRole() == Role.ADMIN;
        boolean isOwner = ticket.getUserEmail().equalsIgnoreCase(request.getEmail());

        if (!isAdmin && !isOwner) {
            return ApiResponse.error("You don't have access to this ticket");
        }

        ticket.setStatus("OPEN");
        ticket.setClosedAt(null);
        ticket.setUpdatedAt(LocalDateTime.now());
        ticketRepository.save(ticket);

        return ApiResponse.success("Ticket reopened", toResponse(ticket));
    }
}
