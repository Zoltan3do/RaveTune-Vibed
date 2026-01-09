package com.ravetune.service;

import com.ravetune.model.Keyword;
import com.ravetune.model.MatchResult;
import com.ravetune.model.MonitoredSite;
import com.ravetune.repository.KeywordRepository;
import com.ravetune.repository.MatchResultRepository;
import com.ravetune.repository.MonitoredSiteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;

@Service
@RequiredArgsConstructor
@Slf4j
public class CrawlerService {
    
    private final KeywordRepository keywordRepository;
    private final MonitoredSiteRepository siteRepository;
    private final MatchResultRepository matchResultRepository;
    private final WebScrapingService scrapingService;
    private final SimpMessagingTemplate messagingTemplate;
    
    @Scheduled(fixedDelayString = "${crawler.default-interval-seconds:60}000")
    @Transactional(readOnly = true)
    public void crawlAllActiveKeywords() {
        log.info("Starting scheduled crawl for all active keywords");
        
        List<Keyword> activeKeywords = keywordRepository.findActiveKeywordsWithSites();
        
        for (Keyword keyword : activeKeywords) {
            // Load sites collection before passing to async method
            List<MonitoredSite> sites = new ArrayList<>(keyword.getMonitoredSites());
            crawlKeywordAsync(keyword.getId(), keyword.getWord(), keyword.getUserId(), sites);
        }
    }
    
    @Async("taskExecutor")
    public CompletableFuture<Void> crawlKeywordAsync(Long keywordId, String keywordWord, String userId, List<MonitoredSite> sites) {
        log.debug("Crawling keyword: {}", keywordWord);
        
        // Create a new Keyword object for reference (without lazy loading)
        Keyword keyword = new Keyword();
        keyword.setId(keywordId);
        keyword.setWord(keywordWord);
        keyword.setUserId(userId);
        
        for (MonitoredSite site : sites) {
            if (!site.getIsActive()) {
                continue;
            }
            
            try {
                // Check if it's time to crawl this site
                if (shouldCrawlSite(site)) {
                    List<MatchResult> results = scrapingService.searchKeywordOnSite(keyword, site);
                    
                    for (MatchResult result : results) {
                        // Check if this result already exists
                        if (!resultExists(result, keywordId)) {
                            matchResultRepository.save(result);
                            
                            // Send real-time notification
                            sendNotification(userId, result);
                            
                            log.info("New match found: {} on {}", keywordWord, site.getUrl());
                        }
                    }
                    
                    // Update last checked time
                    site.setLastChecked(LocalDateTime.now());
                    siteRepository.save(site);
                    
                    // Add delay to respect rate limits
                    Thread.sleep(1000);
                }
            } catch (Exception e) {
                log.error("Error crawling site {} for keyword {}: {}", 
                    site.getUrl(), keywordWord, e.getMessage());
            }
        }
        
        return CompletableFuture.completedFuture(null);
    }
    
    private boolean shouldCrawlSite(MonitoredSite site) {
        if (site.getLastChecked() == null) {
            return true;
        }
        
        LocalDateTime nextCheck = site.getLastChecked()
            .plusSeconds(site.getCheckIntervalSeconds());
        
        return LocalDateTime.now().isAfter(nextCheck);
    }
    
    private boolean resultExists(MatchResult result, Long keywordId) {
        List<MatchResult> recentResults = matchResultRepository.findByFoundAtAfter(
            LocalDateTime.now().minusHours(24)
        );
        return recentResults.stream()
            .anyMatch(existing -> 
                existing.getUrl().equals(result.getUrl()) &&
                existing.getKeyword().getId().equals(keywordId)
            );
    }
    
    private void sendNotification(String userId, MatchResult result) {
        try {
            messagingTemplate.convertAndSend(
                "/topic/notifications/" + userId,
                result
            );
        } catch (Exception e) {
            log.error("Error sending notification: {}", e.getMessage());
        }
    }
}

