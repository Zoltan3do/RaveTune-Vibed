package com.ravetune.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "match_results")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MatchResult {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "keyword_id", nullable = false)
    private Keyword keyword;
    
    @ManyToOne
    @JoinColumn(name = "site_id", nullable = false)
    private MonitoredSite site;
    
    @Column(nullable = false, length = 2000)
    private String url;
    
    @Column(length = 5000)
    private String snippet;
    
    @Column(name = "match_count")
    private Integer matchCount = 1;
    
    @Column(name = "is_notified")
    private Boolean isNotified = false;
    
    @Column(name = "found_at")
    private LocalDateTime foundAt = LocalDateTime.now();
    
    @Column(name = "title")
    private String title;
}



