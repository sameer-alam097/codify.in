package com.platform.backend.repository;

import com.platform.backend.entity.SupportTicket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {
    List<SupportTicket> findByUserEmailOrderByCreatedAtDesc(String userEmail);

    List<SupportTicket> findAllByOrderByCreatedAtDesc();

    List<SupportTicket> findByStatusOrderByCreatedAtDesc(String status);

    Optional<SupportTicket> findByTicketNumber(String ticketNumber);

    int countByUserEmail(String userEmail);

    int countByStatus(String status);
}
