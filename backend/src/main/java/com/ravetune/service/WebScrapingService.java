package com.ravetune.service;

import com.ravetune.model.Keyword;
import com.ravetune.model.MatchResult;
import com.ravetune.model.MonitoredSite;
import lombok.extern.slf4j.Slf4j;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URL;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

@Service
@Slf4j
public class WebScrapingService {
    
    @Value("${crawler.user-agent:Mozilla/5.0}")
    private String userAgent;
    
    @Value("${crawler.timeout-ms:10000}")
    private int timeoutMs;
    
    @Value("${crawler.max-pages-per-site:20}")
    private int maxPagesPerSite;
    
    @Value("${crawler.max-depth:2}")
    private int maxDepth;
    
    public List<MatchResult> searchKeywordOnSite(Keyword keyword, MonitoredSite site) {
        List<MatchResult> results = new ArrayList<>();
        Set<String> visitedUrls = new HashSet<>();
        Set<String> urlsToVisit = new HashSet<>();
        urlsToVisit.add(site.getUrl());
        
        String searchWord = keyword.getWord().toLowerCase();
        String baseUrl = normalizeUrl(site.getUrl());
        
        log.debug("Searching keyword '{}' on site: {} (max pages: {}, max depth: {})", 
                keyword.getWord(), site.getUrl(), maxPagesPerSite, maxDepth);
        
        int depth = 0;
        while (!urlsToVisit.isEmpty() && visitedUrls.size() < maxPagesPerSite && depth <= maxDepth) {
            Set<String> nextLevelUrls = new HashSet<>();
            
            for (String url : urlsToVisit) {
                if (visitedUrls.contains(url) || visitedUrls.size() >= maxPagesPerSite) {
                    continue;
                }
                
                visitedUrls.add(url);
                
                try {
                    // Add delay to respect rate limits
                    if (visitedUrls.size() > 1) {
                        Thread.sleep(500);
                    }
                    
                    Document doc = Jsoup.connect(url)
                            .userAgent(userAgent)
                            .timeout(timeoutMs)
                            .followRedirects(true)
                            .get();
                    
                    // Search for keyword in current page
                    String bodyText = doc.body().text().toLowerCase();
                    int matchCount = countMatches(bodyText, searchWord);
                    
                    if (matchCount > 0) {
                        MatchResult result = new MatchResult();
                        result.setKeyword(keyword);
                        result.setSite(site);
                        result.setUrl(url);
                        result.setTitle(doc.title());
                        result.setMatchCount(matchCount);
                        result.setSnippet(extractSnippet(doc, searchWord));
                        result.setFoundAt(LocalDateTime.now());
                        result.setIsNotified(false);
                        
                        results.add(result);
                        log.debug("Found match on: {}", url);
                    }
                    
                    // Collect internal links for next level (only if not at max depth)
                    if (depth < maxDepth) {
                        Elements links = doc.select("a[href]");
                        for (Element link : links) {
                            String href = link.absUrl("href");
                            String normalizedHref = normalizeUrl(href);
                            
                            // Only include links from the same domain
                            if (normalizedHref.startsWith(baseUrl) 
                                    && !visitedUrls.contains(normalizedHref)
                                    && !normalizedHref.contains("#")
                                    && !normalizedHref.contains("?")
                                    && !normalizedHref.endsWith(".pdf")
                                    && !normalizedHref.endsWith(".jpg")
                                    && !normalizedHref.endsWith(".png")
                                    && !normalizedHref.endsWith(".gif")
                                    && !normalizedHref.endsWith(".zip")) {
                                
                                nextLevelUrls.add(normalizedHref);
                            }
                        }
                    }
                    
                } catch (IOException e) {
                    log.warn("Failed to scrape URL: {} - {}", url, e.getMessage());
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    log.warn("Crawling interrupted");
                    break;
                }
            }
            
            urlsToVisit = nextLevelUrls;
            depth++;
        }
        
        log.info("Crawled {} pages, found {} matches for keyword '{}' on site {}", 
                visitedUrls.size(), results.size(), keyword.getWord(), site.getUrl());
        
        return results;
    }
    
    private String normalizeUrl(String url) {
        try {
            URL urlObj = new URL(url);
            String normalized = urlObj.getProtocol() + "://" + urlObj.getHost();
            if (urlObj.getPort() != -1 && urlObj.getPort() != urlObj.getDefaultPort()) {
                normalized += ":" + urlObj.getPort();
            }
            String path = urlObj.getPath();
            if (path != null && !path.isEmpty()) {
                // Remove trailing slash
                if (path.endsWith("/") && path.length() > 1) {
                    path = path.substring(0, path.length() - 1);
                }
                normalized += path;
            }
            return normalized;
        } catch (Exception e) {
            return url;
        }
    }
    
    private int countMatches(String text, String word) {
        int count = 0;
        int index = 0;
        String lowerText = text.toLowerCase();
        String lowerWord = word.toLowerCase();
        
        while ((index = lowerText.indexOf(lowerWord, index)) != -1) {
            count++;
            index += lowerWord.length();
        }
        
        return count;
    }
    
    private String extractSnippet(Document doc, String searchWord) {
        String text = doc.body().text();
        int index = text.toLowerCase().indexOf(searchWord.toLowerCase());
        
        if (index == -1) {
            return text.length() > 200 ? text.substring(0, 200) + "..." : text;
        }
        
        int start = Math.max(0, index - 100);
        int end = Math.min(text.length(), index + searchWord.length() + 100);
        
        String snippet = text.substring(start, end);
        return snippet.replaceAll("(?i)" + Pattern.quote(searchWord), "**" + searchWord + "**");
    }
    
    public boolean isValidUrl(String url) {
        try {
            new URL(url).toURI();
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}



