package com.ravetune.service;

import com.ravetune.model.MonitoredSite;
import com.ravetune.repository.MonitoredSiteRepository;
import com.ravetune.service.WebScrapingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class MonitoredSiteService {
    
    private final MonitoredSiteRepository siteRepository;
    private final WebScrapingService scrapingService;
    
    public List<MonitoredSite> getAllActiveSites() {
        return siteRepository.findByIsActiveTrue();
    }
    
    public MonitoredSite createSite(String url, String siteName) {
        // Normalize URL
        if (!url.startsWith("http://") && !url.startsWith("https://")) {
            url = "https://" + url;
        }
        
        // Check if URL is valid
        if (!scrapingService.isValidUrl(url)) {
            throw new IllegalArgumentException("Invalid URL: " + url);
        }
        
        // Check if site already exists
        Optional<MonitoredSite> existing = siteRepository.findByUrl(url);
        if (existing.isPresent()) {
            return existing.get();
        }
        
        MonitoredSite site = new MonitoredSite();
        site.setUrl(url);
        site.setSiteName(siteName != null ? siteName : extractSiteName(url));
        site.setIsActive(true);
        site.setCheckIntervalSeconds(60);
        
        return siteRepository.save(site);
    }
    
    public Optional<MonitoredSite> getSiteById(Long id) {
        return siteRepository.findById(id);
    }
    
    public MonitoredSite updateSite(Long id, String url, String siteName, Boolean isActive, Integer interval) {
        Optional<MonitoredSite> optional = siteRepository.findById(id);
        
        if (optional.isPresent()) {
            MonitoredSite site = optional.get();
            if (url != null) site.setUrl(url);
            if (siteName != null) site.setSiteName(siteName);
            if (isActive != null) site.setIsActive(isActive);
            if (interval != null) site.setCheckIntervalSeconds(interval);
            return siteRepository.save(site);
        }
        
        return null;
    }
    
    public void deleteSite(Long id) {
        siteRepository.deleteById(id);
    }
    
    private String extractSiteName(String url) {
        try {
            String domain = new java.net.URL(url).getHost();
            return domain.replaceFirst("^www\\.", "");
        } catch (Exception e) {
            return url;
        }
    }
}



