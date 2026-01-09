// Utility function to generate a hash from a string (for consistent image selection)
export function hashString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return Math.abs(hash)
}

// Utility function to get image URL based on event name or custom URL
export function getEventImageUrl(eventName: string, customUrl?: string): string {
  // If custom URL is provided, use it
  if (customUrl && customUrl.trim()) {
    return customUrl.trim()
  }
  
  // Otherwise, generate from event name
  const cleanName = eventName.toLowerCase().trim()
  
  // Generate a seed from the event name for consistent images
  const seed = hashString(cleanName) % 1000
  
  // Use Picsum Photos with seed for consistent, CORS-friendly images
  // This gives the same image for the same event name
  return `https://picsum.photos/seed/${cleanName}-${seed}/400/600`
}

