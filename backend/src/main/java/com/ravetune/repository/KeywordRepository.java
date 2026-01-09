package com.ravetune.repository;

import com.ravetune.model.Keyword;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface KeywordRepository extends JpaRepository<Keyword, Long> {
    
    List<Keyword> findByUserIdAndIsActiveTrue(String userId);
    
    List<Keyword> findByIsActiveTrue();
    
    Optional<Keyword> findByIdAndUserId(Long id, String userId);
    
    @Query("SELECT DISTINCT k FROM Keyword k LEFT JOIN FETCH k.monitoredSites WHERE k.isActive = true AND SIZE(k.monitoredSites) > 0")
    List<Keyword> findActiveKeywordsWithSites();
}



