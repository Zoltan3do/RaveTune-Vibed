package com.ravetune.repository;

import com.ravetune.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    
    List<Ticket> findByUserIdOrderByEventDateDesc(String userId);
    
    List<Ticket> findByUserIdAndIsUsedFalse(String userId);
}



