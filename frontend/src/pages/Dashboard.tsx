import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Globe, Ticket as TicketIcon, TrendingUp, Clock } from 'lucide-react'
import { keywordApi, matchApi, ticketApi } from '../services/api'
import { Keyword, MatchResult, Ticket } from '../services/api'
import { format } from 'date-fns'
import { it } from 'date-fns/locale'
import TicketCard3D from '../components/TicketCard3D'

export default function Dashboard() {
  const [keywords, setKeywords] = useState<Keyword[]>([])
  const [matches, setMatches] = useState<MatchResult[]>([])
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [keywordsRes, matchesRes, ticketsRes] = await Promise.all([
        keywordApi.getAll(),
        matchApi.getAll(),
        ticketApi.getAll(),
      ])
      setKeywords(keywordsRes.data)
      setMatches(matchesRes.data.slice(0, 5))
      setTickets(ticketsRes.data.slice(0, 5))
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  const activeKeywords = keywords.filter((k) => k.isActive).length
  const totalMatches = matches.length
  const activeTickets = tickets.filter((t) => !t.isUsed).length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-gray-400">Panoramica del monitoraggio eventi</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Search}
          label="Keywords Attive"
          value={activeKeywords}
          color="bg-blue-500"
          link="/keywords"
        />
        <StatCard
          icon={TrendingUp}
          label="Match Trovati"
          value={totalMatches}
          color="bg-green-500"
          link="/matches"
        />
        <StatCard
          icon={Globe}
          label="Siti Monitorati"
          value={keywords.reduce((acc, k) => acc + k.monitoredSites.length, 0)}
          color="bg-purple-500"
          link="/sites"
        />
        <StatCard
          icon={TicketIcon}
          label="Ticket Attivi"
          value={activeTickets}
          color="bg-orange-500"
          link="/tickets"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentMatches matches={matches} />
        <RecentTickets tickets={tickets} />
      </div>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
  link,
}: {
  icon: any
  label: string
  value: number
  color: string
  link: string
}) {
  return (
    <Link to={link}>
      <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700 hover:border-primary-500 transition-colors">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">{label}</p>
            <p className="text-3xl font-bold text-white">{value}</p>
          </div>
          <div className={`${color} p-3 rounded-lg`}>
            <Icon className="text-white" size={24} />
          </div>
        </div>
      </div>
    </Link>
  )
}

function RecentMatches({ matches }: { matches: MatchResult[] }) {
  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">Match Recenti</h2>
        <Link
          to="/matches"
          className="text-primary-400 hover:text-primary-300 text-sm"
        >
          Vedi tutti
        </Link>
      </div>
      <div className="space-y-3">
        {matches.length === 0 ? (
          <p className="text-gray-400 text-center py-4">Nessun match trovato</p>
        ) : (
          matches.map((match) => (
            <div
              key={match.id}
              className="bg-gray-900/50 rounded-lg p-4 border border-gray-700"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-white font-medium mb-1">{match.title}</p>
                  <p className="text-gray-400 text-sm mb-2 line-clamp-2">
                    {match.snippet}
                  </p>
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span className="flex items-center">
                      <Clock size={12} className="mr-1" />
                      {format(new Date(match.foundAt), 'dd MMM yyyy, HH:mm', {
                        locale: it,
                      })}
                    </span>
                    <span>{match.site.siteName}</span>
                  </div>
                </div>
                <a
                  href={match.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-400 hover:text-primary-300 ml-4"
                >
                  →
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function RecentTickets({ tickets }: { tickets: Ticket[] }) {
  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-white">Ticket Recenti</h2>
        <Link
          to="/tickets"
          className="text-primary-400 hover:text-primary-300 text-sm"
        >
          Vedi tutti
        </Link>
      </div>
      <div className="space-y-4">
        {tickets.length === 0 ? (
          <p className="text-gray-400 text-center py-4">Nessun ticket acquistato</p>
        ) : (
          tickets.map((ticket) => (
            <Link key={ticket.id} to="/tickets">
              <TicketCard3D
                ticket={ticket}
                size="small"
                className="w-full"
              />
            </Link>
          ))
        )}
      </div>
    </div>
  )
}


