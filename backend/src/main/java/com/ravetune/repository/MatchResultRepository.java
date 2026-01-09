package com.ravetune.repository;

import com.ravetune.model.MatchResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MatchResultRepository extends JpaRepository<MatchResult, Long> {
    
    List<MatchResult> findByKeywordIdOrderByFoundAtDesc(Long keywordId);
    
    @Query("SELECT mr FROM MatchResult mr WHERE mr.keyword.userId = :userId ORDER BY mr.foundAt DESC")
    List<MatchResult> findByUserIdOrderByFoundAtDesc(String userId);
    
    List<MatchResult> findByFoundAtAfter(LocalDateTime after);
    
    long countByKeywordId(Long keywordId);
}



