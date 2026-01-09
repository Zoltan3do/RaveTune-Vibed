package com.ravetune.controller;

import com.ravetune.model.MonitoredSite;
import com.ravetune.service.MonitoredSiteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sites")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MonitoredSiteController {
    
    private final MonitoredSiteService siteService;
    
    @GetMapping
    public ResponseEntity<List<MonitoredSite>> getAllSites() {
        return ResponseEntity.ok(siteService.getAllActiveSites());
    }
    
    @PostMapping
    public ResponseEntity<MonitoredSite> createSite(@RequestBody SiteRequest request) {
        try {
            MonitoredSite site = siteService.createSite(request.url, request.siteName);
            return ResponseEntity.ok(site);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<MonitoredSite> getSite(@PathVariable Long id) {
        return siteService.getSiteById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<MonitoredSite> updateSite(
            @PathVariable Long id,
            @RequestBody SiteRequest request) {
        MonitoredSite site = siteService.updateSite(
            id, request.url, request.siteName, request.isActive, request.checkIntervalSeconds);
        return site != null ? ResponseEntity.ok(site) : ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSite(@PathVariable Long id) {
        siteService.deleteSite(id);
        return ResponseEntity.noContent().build();
    }
    
    public static class SiteRequest {
        public String url;
        public String siteName;
        public Boolean isActive;
        public Integer checkIntervalSeconds;
    }
}



