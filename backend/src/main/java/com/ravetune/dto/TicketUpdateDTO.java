package com.ravetune.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class TicketUpdateDTO {
    @NotBlank(message = "Event name cannot be blank")
    private String eventName;
    private String eventUrl;
    private String venue;
    private LocalDateTime eventDate;
    private String location;
    private String ticketType;
    @PositiveOrZero(message = "Price must be positive or zero")
    private Double price;
    private Boolean isUsed;
    private String qrCode;
    
    // 3D visualization properties
    private Double positionX;
    private Double positionY;
    private Double positionZ;
    private Double rotationX;
    private Double rotationY;
    private Double rotationZ;
    
    // Background image
    private String backgroundImageUrl;
}

