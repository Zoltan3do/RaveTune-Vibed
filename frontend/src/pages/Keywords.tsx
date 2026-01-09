import { useEffect, useState } from 'react'
import { Plus, X, Globe, Trash2, Power, PowerOff } from 'lucide-react'
import { keywordApi, siteApi } from '../services/api'
import { Keyword, MonitoredSite } from '../services/api'
import { showError } from '../utils/errorHandler'

export default function Keywords() {
  const [keywords, setKeywords] = useState<Keyword[]>([])
  const [sites, setSites] = useState<MonitoredSite[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newKeyword, setNewKeyword] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [keywordsRes, sitesRes] = await Promise.all([
        keywordApi.getAll(),
        siteApi.getAll(),
      ])
      setKeywords(keywordsRes.data)
      setSites(sitesRes.data)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!newKeyword.trim()) return

    try {
      await keywordApi.create(newKeyword.trim())
      setNewKeyword('')
      setShowAddModal(false)
      loadData()
    } catch (error) {
      console.error('Error creating keyword:', error)
      showError('Errore nella creazione della keyword')
    }
  }

  const handleToggle = async (id: number, isActive: boolean) => {
    try {
      await keywordApi.update(id, undefined, !isActive)
      loadData()
    } catch (error) {
      console.error('Error updating keyword:', error)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Sei sicuro di voler eliminare questa keyword?')) return

    try {
      await keywordApi.delete(id)
      loadData()
    } catch (error) {
      console.error('Error deleting keyword:', error)
    }
  }

  const handleAddSite = async (keywordId: number, siteId: number) => {
    try {
      await keywordApi.addSite(keywordId, siteId)
      loadData()
    } catch (error) {
      console.error('Error adding site:', error)
    }
  }

  const handleRemoveSite = async (keywordId: number, siteId: number) => {
    try {
      await keywordApi.removeSite(keywordId, siteId)
      loadData()
    } catch (error) {
      console.error('Error removing site:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Keywords</h1>
          <p className="text-gray-400">Gestisci le parole chiave da monitorare</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={20} />
          <span>Nuova Keyword</span>
        </button>
      </div>

      {keywords.length === 0 ? (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-12 border border-gray-700 text-center">
          <p className="text-gray-400 mb-4">Nessuna keyword configurata</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="text-primary-400 hover:text-primary-300"
          >
            Crea la prima keyword
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {keywords.map((keyword) => (
            <KeywordCard
              key={keyword.id}
              keyword={keyword}
              sites={sites}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onAddSite={handleAddSite}
              onRemoveSite={handleRemoveSite}
            />
          ))}
        </div>
      )}

      {showAddModal && (
        <AddKeywordModal
          value={newKeyword}
          onChange={setNewKeyword}
          onClose={() => {
            setShowAddModal(false)
            setNewKeyword('')
          }}
          onSave={handleCreate}
        />
      )}
    </div>
  )
}

function KeywordCard({
  keyword,
  sites,
  onToggle,
  onDelete,
  onAddSite,
  onRemoveSite,
}: {
  keyword: Keyword
  sites: MonitoredSite[]
  onToggle: (id: number, isActive: boolean) => void
  onDelete: (id: number) => void
  onAddSite: (keywordId: number, siteId: number) => void
  onRemoveSite: (keywordId: number, siteId: number) => void
}) {
  const [showAddSite, setShowAddSite] = useState(false)
  const availableSites = sites.filter(
    (s) => !keyword.monitoredSites.some((ms) => ms.id === s.id)
  )

  return (
    <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div
            className={`px-4 py-2 rounded-lg font-bold ${
              keyword.isActive
                ? 'bg-primary-600 text-white'
                : 'bg-gray-700 text-gray-300'
            }`}
          >
            {keyword.word}
          </div>
          <button
            onClick={() => onToggle(keyword.id, keyword.isActive)}
            className={`p-2 rounded-lg transition-colors ${
              keyword.isActive
                ? 'bg-green-600/20 text-green-400 hover:bg-green-600/30'
                : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
            }`}
            title={keyword.isActive ? 'Disattiva' : 'Attiva'}
          >
            {keyword.isActive ? <Power size={18} /> : <PowerOff size={18} />}
          </button>
        </div>
        <button
          onClick={() => onDelete(keyword.id)}
          className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Siti monitorati:</span>
          {availableSites.length > 0 && (
            <button
              onClick={() => setShowAddSite(!showAddSite)}
              className="text-xs text-primary-400 hover:text-primary-300 flex items-center space-x-1"
            >
              <Plus size={14} />
              <span>Aggiungi sito</span>
            </button>
          )}
        </div>
        {showAddSite && availableSites.length > 0 && (
          <div className="mb-3 p-3 bg-gray-900/50 rounded-lg border border-gray-700">
            <div className="flex flex-wrap gap-2">
              {availableSites.map((site) => (
                <button
                  key={site.id}
                  onClick={() => {
                    onAddSite(keyword.id, site.id)
                    setShowAddSite(false)
                  }}
                  className="text-xs px-3 py-1 bg-primary-600/20 hover:bg-primary-600/30 text-primary-300 rounded-lg transition-colors"
                >
                  + {site.siteName}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {keyword.monitoredSites.length === 0 ? (
            <span className="text-sm text-gray-500">Nessun sito configurato</span>
          ) : (
            keyword.monitoredSites.map((site) => (
              <div
                key={site.id}
                className="flex items-center space-x-2 px-3 py-1 bg-gray-700 rounded-lg"
              >
                <Globe size={14} className="text-gray-400" />
                <span className="text-sm text-gray-300">{site.siteName}</span>
                <button
                  onClick={() => onRemoveSite(keyword.id, site.id)}
                  className="text-red-400 hover:text-red-300"
                >
                  <X size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function AddKeywordModal({
  value,
  onChange,
  onClose,
  onSave,
}: {
  value: string
  onChange: (value: string) => void
  onClose: () => void
  onSave: () => void
}) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full border border-gray-700">
        <h2 className="text-xl font-bold text-white mb-4">Nuova Keyword</h2>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && onSave()}
          placeholder="Inserisci la parola chiave..."
          className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 mb-4"
          autoFocus
        />
        <div className="flex space-x-3">
          <button
            onClick={onSave}
            className="flex-1 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Salva
          </button>
          <button
            onClick={onClose}
            className="flex-1 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Annulla
          </button>
        </div>
      </div>
    </div>
  )
}



