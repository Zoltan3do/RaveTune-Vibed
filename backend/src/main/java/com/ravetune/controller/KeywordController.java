package com.ravetune.controller;

import com.ravetune.model.Keyword;
import com.ravetune.service.KeywordService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/keywords")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class KeywordController {
    
    private final KeywordService keywordService;
    
    @GetMapping
    public ResponseEntity<List<Keyword>> getUserKeywords(
            @RequestParam(defaultValue = "user1") String userId) {
        return ResponseEntity.ok(keywordService.getUserKeywords(userId));
    }
    
    @PostMapping
    public ResponseEntity<Keyword> createKeyword(
            @RequestBody KeywordRequest request,
            @RequestParam(defaultValue = "user1") String userId) {
        Keyword keyword = keywordService.createKeyword(request.word, userId);
        return ResponseEntity.ok(keyword);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Keyword> getKeyword(
            @PathVariable Long id,
            @RequestParam(defaultValue = "user1") String userId) {
        return keywordService.getKeywordById(id, userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Keyword> updateKeyword(
            @PathVariable Long id,
            @RequestBody KeywordRequest request,
            @RequestParam(defaultValue = "user1") String userId) {
        Keyword keyword = keywordService.updateKeyword(id, userId, request.word, request.isActive);
        return keyword != null ? ResponseEntity.ok(keyword) : ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteKeyword(
            @PathVariable Long id,
            @RequestParam(defaultValue = "user1") String userId) {
        keywordService.deleteKeyword(id, userId);
        return ResponseEntity.noContent().build();
    }
    
    @PostMapping("/{keywordId}/sites/{siteId}")
    public ResponseEntity<Keyword> addSiteToKeyword(
            @PathVariable Long keywordId,
            @PathVariable Long siteId,
            @RequestParam(defaultValue = "user1") String userId) {
        Keyword keyword = keywordService.addSiteToKeyword(keywordId, userId, siteId);
        return keyword != null ? ResponseEntity.ok(keyword) : ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{keywordId}/sites/{siteId}")
    public ResponseEntity<Keyword> removeSiteFromKeyword(
            @PathVariable Long keywordId,
            @PathVariable Long siteId,
            @RequestParam(defaultValue = "user1") String userId) {
        Keyword keyword = keywordService.removeSiteFromKeyword(keywordId, userId, siteId);
        return keyword != null ? ResponseEntity.ok(keyword) : ResponseEntity.notFound().build();
    }
    
    public static class KeywordRequest {
        public String word;
        public Boolean isActive;
    }
}



