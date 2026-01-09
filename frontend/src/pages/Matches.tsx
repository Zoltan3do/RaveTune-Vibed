import { useEffect, useState } from 'react'
import { ExternalLink, Clock, Search, Globe } from 'lucide-react'
import { matchApi } from '../services/api'
import { MatchResult } from '../services/api'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'
import { connectWebSocket, disconnectWebSocket } from '../services/websocket'

export default function Matches() {
  const [matches, setMatches] = useState<MatchResult[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>('all')

  useEffect(() => {
    loadMatches()

    // Connect WebSocket for real-time notifications
    const cleanup = connectWebSocket('user1', (newMatch) => {
      setMatches((prev) => [newMatch, ...prev])
    })

    return () => {
      cleanup()
    }
  }, [])

  const loadMatches = async () => {
    try {
      const res = await matchApi.getAll()
      setMatches(res.data)
    } catch (error) {
      console.error('Error loading matches:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredMatches =
    filter === 'all'
      ? matches
      : matches.filter((m) => m.keyword.word.toLowerCase().includes(filter.toLowerCase()))

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  const uniqueKeywords = Array.from(new Set(matches.map((m) => m.keyword.word)))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Match Trovati</h1>
          <p className="text-gray-400">Risultati del monitoraggio in tempo reale</p>
        </div>
        {uniqueKeywords.length > 0 && (
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary-500"
          >
            <option value="all">Tutte le keyword</option>
            {uniqueKeywords.map((keyword) => (
              <option key={keyword} value={keyword}>
                {keyword}
              </option>
            ))}
          </select>
        )}
      </div>

      {filteredMatches.length === 0 ? (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-12 border border-gray-700 text-center">
          <p className="text-gray-400 mb-4">Nessun match trovato</p>
          <p className="text-gray-500 text-sm">
            I risultati appariranno qui quando le tue keyword verranno trovate sui siti monitorati
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredMatches.map((match) => (
            <div
              key={match.id}
              className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700 hover:border-primary-500 transition-colors"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="px-3 py-1 bg-primary-600/20 text-primary-300 rounded-lg text-sm font-medium flex items-center space-x-1">
                      <Search size={14} />
                      <span>{match.keyword.word}</span>
                    </div>
                    <div className="px-3 py-1 bg-gray-700 text-gray-300 rounded-lg text-sm flex items-center space-x-1">
                      <Globe size={14} />
                      <span>{match.site.siteName}</span>
                    </div>
                  </div>
                  <h3 className="text-white font-semibold text-lg mb-2">{match.title}</h3>
                  <p className="text-gray-400 text-sm mb-3 line-clamp-3">{match.snippet}</p>
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span className="flex items-center">
                      <Clock size={12} className="mr-1" />
                      {format(new Date(match.foundAt), 'dd MMM yyyy, HH:mm', { locale: it })}
                    </span>
                    <span>Match: {match.matchCount}</span>
                  </div>
                </div>
                <a
                  href={match.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-4 p-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  <ExternalLink size={18} />
                  <span className="hidden sm:inline">Apri</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}



