package com.ravetune.repository;

import com.ravetune.model.MonitoredSite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MonitoredSiteRepository extends JpaRepository<MonitoredSite, Long> {
    
    Optional<MonitoredSite> findByUrl(String url);
    
    java.util.List<MonitoredSite> findByIsActiveTrue();
}



