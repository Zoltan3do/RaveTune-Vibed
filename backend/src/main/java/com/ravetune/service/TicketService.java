package com.ravetune.service;

import com.ravetune.dto.TicketUpdateDTO;
import com.ravetune.model.Ticket;
import com.ravetune.repository.TicketRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TicketService {
    
    private final TicketRepository ticketRepository;
    
    public List<Ticket> getUserTickets(String userId) {
        if (userId == null || userId.trim().isEmpty()) {
            throw new IllegalArgumentException("User ID cannot be null or empty");
        }
        return ticketRepository.findByUserIdOrderByEventDateDesc(userId);
    }
    
    public List<Ticket> getUserActiveTickets(String userId) {
        if (userId == null || userId.trim().isEmpty()) {
            throw new IllegalArgumentException("User ID cannot be null or empty");
        }
        return ticketRepository.findByUserIdAndIsUsedFalse(userId);
    }
    
    @Transactional
    public Ticket createTicket(Ticket ticket) {
        if (ticket == null) {
            throw new IllegalArgumentException("Ticket cannot be null");
        }
        if (ticket.getEventName() == null || ticket.getEventName().trim().isEmpty()) {
            throw new IllegalArgumentException("Event name is required");
        }
        if (ticket.getUserId() == null || ticket.getUserId().trim().isEmpty()) {
            throw new IllegalArgumentException("User ID is required");
        }
        
        // Set default values if not provided
        if (ticket.getPurchaseDate() == null) {
            ticket.setPurchaseDate(LocalDateTime.now());
        }
        if (ticket.getIsUsed() == null) {
            ticket.setIsUsed(false);
        }
        if (ticket.getPositionX() == null) ticket.setPositionX(0.0);
        if (ticket.getPositionY() == null) ticket.setPositionY(0.0);
        if (ticket.getPositionZ() == null) ticket.setPositionZ(0.0);
        if (ticket.getRotationX() == null) ticket.setRotationX(0.0);
        if (ticket.getRotationY() == null) ticket.setRotationY(0.0);
        if (ticket.getRotationZ() == null) ticket.setRotationZ(0.0);
        
        return ticketRepository.save(ticket);
    }
    
    public Optional<Ticket> getTicketById(Long id) {
        if (id == null) {
            throw new IllegalArgumentException("Ticket ID cannot be null");
        }
        return ticketRepository.findById(id);
    }
    
    @Transactional
    public Ticket updateTicket(Long id, TicketUpdateDTO ticketData) {
        if (id == null) {
            throw new IllegalArgumentException("Ticket ID cannot be null");
        }
        if (ticketData == null) {
            throw new IllegalArgumentException("Ticket data cannot be null");
        }
        
        Optional<Ticket> optional = ticketRepository.findById(id);
        
        if (optional.isEmpty()) {
            return null;
        }
        
        Ticket ticket = optional.get();
        
        // Update fields only if provided in DTO
        if (ticketData.getEventName() != null) {
            if (ticketData.getEventName().trim().isEmpty()) {
                throw new IllegalArgumentException("Event name cannot be empty");
            }
            ticket.setEventName(ticketData.getEventName());
        }
        
        // Allow setting to null for optional fields
        ticket.setEventUrl(ticketData.getEventUrl());
        ticket.setVenue(ticketData.getVenue());
        ticket.setLocation(ticketData.getLocation());
        ticket.setTicketType(ticketData.getTicketType());
        ticket.setBackgroundImageUrl(ticketData.getBackgroundImageUrl());
        
        if (ticketData.getEventDate() != null) {
            ticket.setEventDate(ticketData.getEventDate());
        }
        
        if (ticketData.getPrice() != null) {
            if (ticketData.getPrice() < 0) {
                throw new IllegalArgumentException("Price cannot be negative");
            }
            ticket.setPrice(ticketData.getPrice());
        }
        
        if (ticketData.getIsUsed() != null) {
            ticket.setIsUsed(ticketData.getIsUsed());
        }
        
        if (ticketData.getQrCode() != null) {
            ticket.setQrCode(ticketData.getQrCode());
        }
        
        // 3D position updates - allow null to reset to default
        if (ticketData.getPositionX() != null) {
            ticket.setPositionX(ticketData.getPositionX());
        }
        if (ticketData.getPositionY() != null) {
            ticket.setPositionY(ticketData.getPositionY());
        }
        if (ticketData.getPositionZ() != null) {
            ticket.setPositionZ(ticketData.getPositionZ());
        }
        
        // 3D rotation updates
        if (ticketData.getRotationX() != null) {
            ticket.setRotationX(ticketData.getRotationX());
        }
        if (ticketData.getRotationY() != null) {
            ticket.setRotationY(ticketData.getRotationY());
        }
        if (ticketData.getRotationZ() != null) {
            ticket.setRotationZ(ticketData.getRotationZ());
        }
        
        return ticketRepository.save(ticket);
    }
    
    // Overloaded method for backward compatibility with Ticket object
    @Transactional
    public Ticket updateTicket(Long id, Ticket ticketData) {
        if (id == null) {
            throw new IllegalArgumentException("Ticket ID cannot be null");
        }
        if (ticketData == null) {
            throw new IllegalArgumentException("Ticket data cannot be null");
        }
        
        Optional<Ticket> optional = ticketRepository.findById(id);
        
        if (optional.isEmpty()) {
            return null;
        }
        
        Ticket ticket = optional.get();
        
        // Update fields only if provided
        if (ticketData.getEventName() != null) {
            if (ticketData.getEventName().trim().isEmpty()) {
                throw new IllegalArgumentException("Event name cannot be empty");
            }
            ticket.setEventName(ticketData.getEventName());
        }
        
        if (ticketData.getEventUrl() != null) {
            ticket.setEventUrl(ticketData.getEventUrl());
        }
        if (ticketData.getVenue() != null) {
            ticket.setVenue(ticketData.getVenue());
        }
        if (ticketData.getLocation() != null) {
            ticket.setLocation(ticketData.getLocation());
        }
        if (ticketData.getTicketType() != null) {
            ticket.setTicketType(ticketData.getTicketType());
        }
        if (ticketData.getBackgroundImageUrl() != null) {
            ticket.setBackgroundImageUrl(ticketData.getBackgroundImageUrl());
        }
        
        if (ticketData.getEventDate() != null) {
            ticket.setEventDate(ticketData.getEventDate());
        }
        
        if (ticketData.getPrice() != null) {
            if (ticketData.getPrice() < 0) {
                throw new IllegalArgumentException("Price cannot be negative");
            }
            ticket.setPrice(ticketData.getPrice());
        }
        
        if (ticketData.getIsUsed() != null) {
            ticket.setIsUsed(ticketData.getIsUsed());
        }
        
        if (ticketData.getQrCode() != null) {
            ticket.setQrCode(ticketData.getQrCode());
        }
        
        // 3D position updates
        if (ticketData.getPositionX() != null) {
            ticket.setPositionX(ticketData.getPositionX());
        }
        if (ticketData.getPositionY() != null) {
            ticket.setPositionY(ticketData.getPositionY());
        }
        if (ticketData.getPositionZ() != null) {
            ticket.setPositionZ(ticketData.getPositionZ());
        }
        
        // 3D rotation updates
        if (ticketData.getRotationX() != null) {
            ticket.setRotationX(ticketData.getRotationX());
        }
        if (ticketData.getRotationY() != null) {
            ticket.setRotationY(ticketData.getRotationY());
        }
        if (ticketData.getRotationZ() != null) {
            ticket.setRotationZ(ticketData.getRotationZ());
        }
        
        return ticketRepository.save(ticket);
    }
    
    @Transactional
    public void deleteTicket(Long id) {
        if (id == null) {
            throw new IllegalArgumentException("Ticket ID cannot be null");
        }
        if (!ticketRepository.existsById(id)) {
            throw new IllegalArgumentException("Ticket with ID " + id + " does not exist");
        }
        ticketRepository.deleteById(id);
    }
    
    public boolean existsById(Long id) {
        if (id == null) {
            return false;
        }
        return ticketRepository.existsById(id);
    }
}



