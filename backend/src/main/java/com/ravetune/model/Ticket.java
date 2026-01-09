package com.ravetune.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "tickets")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Ticket {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id")
    private String userId;
    
    @Column(nullable = false)
    @NotBlank(message = "Event name is required")
    private String eventName;
    
    @Column(length = 2000)
    private String eventUrl;
    
    @Column
    private String venue;
    
    @Column(name = "event_date")
    private LocalDateTime eventDate;
    
    @Column
    private String location;
    
    @Column(name = "ticket_type")
    private String ticketType;
    
    @Column(name = "price")
    private Double price;
    
    @Column(name = "purchase_date")
    private LocalDateTime purchaseDate = LocalDateTime.now();
    
    @Column(name = "qr_code")
    private String qrCode;
    
    @Column(name = "is_used")
    private Boolean isUsed = false;
    
    // 3D visualization properties
    @Column(name = "position_x")
    private Double positionX = 0.0;
    
    @Column(name = "position_y")
    private Double positionY = 0.0;
    
    @Column(name = "position_z")
    private Double positionZ = 0.0;
    
    @Column(name = "rotation_x")
    private Double rotationX = 0.0;
    
    @Column(name = "rotation_y")
    private Double rotationY = 0.0;
    
    @Column(name = "rotation_z")
    private Double rotationZ = 0.0;
    
    @Column(name = "background_image_url", length = 2000)
    private String backgroundImageUrl;
}



