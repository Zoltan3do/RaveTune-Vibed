package com.ravetune.controller;

import com.ravetune.model.MatchResult;
import com.ravetune.repository.MatchResultRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MatchResultController {
    
    private final MatchResultRepository matchResultRepository;
    
    @GetMapping
    public ResponseEntity<List<MatchResult>> getUserMatches(
            @RequestParam(defaultValue = "user1") String userId) {
        return ResponseEntity.ok(matchResultRepository.findByUserIdOrderByFoundAtDesc(userId));
    }
    
    @GetMapping("/keyword/{keywordId}")
    public ResponseEntity<List<MatchResult>> getKeywordMatches(@PathVariable Long keywordId) {
        return ResponseEntity.ok(matchResultRepository.findByKeywordIdOrderByFoundAtDesc(keywordId));
    }
}



