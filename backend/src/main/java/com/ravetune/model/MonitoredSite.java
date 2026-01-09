package com.ravetune.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "monitored_sites")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MonitoredSite {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String url;
    
    @Column(name = "site_name")
    private String siteName;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @Column(name = "check_interval_seconds")
    private Integer checkIntervalSeconds = 60;
    
    @Column(name = "last_checked")
    private LocalDateTime lastChecked;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}



