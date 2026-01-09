import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export interface Keyword {
  id: number
  word: string
  userId: string
  isActive: boolean
  monitoredSites: MonitoredSite[]
  createdAt: string
  updatedAt: string
}

export interface MonitoredSite {
  id: number
  url: string
  siteName: string
  isActive: boolean
  checkIntervalSeconds: number
  lastChecked: string | null
  createdAt: string
}

export interface MatchResult {
  id: number
  keyword: Keyword
  site: MonitoredSite
  url: string
  snippet: string
  matchCount: number
  isNotified: boolean
  foundAt: string
  title: string
}

export interface Ticket {
  id: number
  userId: string
  eventName: string
  eventUrl: string
  venue: string
  eventDate: string
  location: string
  ticketType: string
  price: number
  purchaseDate: string
  qrCode: string
  isUsed: boolean
  positionX: number
  positionY: number
  positionZ: number
  rotationX: number
  rotationY: number
  rotationZ: number
  backgroundImageUrl?: string
}

const userId = 'user1' // In production, get from auth context

export const keywordApi = {
  getAll: () => api.get<Keyword[]>(`/keywords?userId=${userId}`),
  create: (word: string) => api.post<Keyword>(`/keywords?userId=${userId}`, { word }),
  update: (id: number, word?: string, isActive?: boolean) =>
    api.put<Keyword>(`/keywords/${id}?userId=${userId}`, { word, isActive }),
  delete: (id: number) => api.delete(`/keywords/${id}?userId=${userId}`),
  addSite: (keywordId: number, siteId: number) =>
    api.post<Keyword>(`/keywords/${keywordId}/sites/${siteId}?userId=${userId}`),
  removeSite: (keywordId: number, siteId: number) =>
    api.delete<Keyword>(`/keywords/${keywordId}/sites/${siteId}?userId=${userId}`),
}

export const siteApi = {
  getAll: () => api.get<MonitoredSite[]>('/sites'),
  create: (url: string, siteName?: string) =>
    api.post<MonitoredSite>('/sites', { url, siteName }),
  update: (id: number, data: Partial<MonitoredSite>) =>
    api.put<MonitoredSite>(`/sites/${id}`, data),
  delete: (id: number) => api.delete(`/sites/${id}`),
}

export const matchApi = {
  getAll: () => api.get<MatchResult[]>(`/matches?userId=${userId}`),
  getByKeyword: (keywordId: number) =>
    api.get<MatchResult[]>(`/matches/keyword/${keywordId}`),
}

export const ticketApi = {
  getAll: () => api.get<Ticket[]>(`/tickets?userId=${userId}`),
  getActive: () => api.get<Ticket[]>(`/tickets/active?userId=${userId}`),
  create: (ticket: Partial<Ticket>) =>
    api.post<Ticket>(`/tickets?userId=${userId}`, ticket),
  update: (id: number, ticket: Partial<Ticket>) =>
    api.put<Ticket>(`/tickets/${id}`, ticket),
  delete: (id: number) => api.delete(`/tickets/${id}`),
}

export default api



