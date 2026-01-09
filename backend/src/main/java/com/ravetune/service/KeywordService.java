package com.ravetune.service;

import com.ravetune.model.Keyword;
import com.ravetune.model.MonitoredSite;
import com.ravetune.repository.KeywordRepository;
import com.ravetune.repository.MonitoredSiteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class KeywordService {
    
    private final KeywordRepository keywordRepository;
    private final MonitoredSiteRepository siteRepository;
    private final CrawlerService crawlerService;
    
    public List<Keyword> getUserKeywords(String userId) {
        return keywordRepository.findByUserIdAndIsActiveTrue(userId);
    }
    
    public Keyword createKeyword(String word, String userId) {
        Keyword keyword = new Keyword();
        keyword.setWord(word);
        keyword.setUserId(userId);
        keyword.setIsActive(true);
        return keywordRepository.save(keyword);
    }
    
    public Optional<Keyword> getKeywordById(Long id, String userId) {
        return keywordRepository.findByIdAndUserId(id, userId);
    }
    
    @Transactional
    public Keyword updateKeyword(Long id, String userId, String word, Boolean isActive) {
        Optional<Keyword> optional = keywordRepository.findByIdAndUserId(id, userId);
        
        if (optional.isPresent()) {
            Keyword keyword = optional.get();
            if (word != null) keyword.setWord(word);
            if (isActive != null) keyword.setIsActive(isActive);
            return keywordRepository.save(keyword);
        }
        
        return null;
    }
    
    @Transactional
    public void deleteKeyword(Long id, String userId) {
        Optional<Keyword> optional = keywordRepository.findByIdAndUserId(id, userId);
        optional.ifPresent(keyword -> {
            keyword.setIsActive(false);
            keywordRepository.save(keyword);
        });
    }
    
    @Transactional
    public Keyword addSiteToKeyword(Long keywordId, String userId, Long siteId) {
        Optional<Keyword> keywordOpt = keywordRepository.findByIdAndUserId(keywordId, userId);
        Optional<MonitoredSite> siteOpt = siteRepository.findById(siteId);
        
        if (keywordOpt.isPresent() && siteOpt.isPresent()) {
            Keyword keyword = keywordOpt.get();
            MonitoredSite site = siteOpt.get();
            
            if (!keyword.getMonitoredSites().contains(site)) {
                keyword.getMonitoredSites().add(site);
                keyword = keywordRepository.save(keyword);
                
                // Trigger immediate crawl - load sites before passing to async method
                List<MonitoredSite> sites = new ArrayList<>(keyword.getMonitoredSites());
                crawlerService.crawlKeywordAsync(
                    keyword.getId(), 
                    keyword.getWord(), 
                    keyword.getUserId(), 
                    sites
                );
            }
            
            return keyword;
        }
        
        return null;
    }
    
    @Transactional
    public Keyword removeSiteFromKeyword(Long keywordId, String userId, Long siteId) {
        Optional<Keyword> keywordOpt = keywordRepository.findByIdAndUserId(keywordId, userId);
        
        if (keywordOpt.isPresent()) {
            Keyword keyword = keywordOpt.get();
            keyword.getMonitoredSites().removeIf(site -> site.getId().equals(siteId));
            return keywordRepository.save(keyword);
        }
        
        return null;
    }
}



