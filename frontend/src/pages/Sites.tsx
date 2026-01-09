import { useEffect, useState } from 'react'
import { Plus, Trash2, ExternalLink } from 'lucide-react'
import { siteApi } from '../services/api'
import { MonitoredSite } from '../services/api'
import { showError } from '../utils/errorHandler'

export default function Sites() {
  const [sites, setSites] = useState<MonitoredSite[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newSite, setNewSite] = useState({ url: '', siteName: '' })

  useEffect(() => {
    loadSites()
  }, [])

  const loadSites = async () => {
    try {
      const res = await siteApi.getAll()
      setSites(res.data)
    } catch (error) {
      console.error('Error loading sites:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!newSite.url.trim()) return

    try {
      await siteApi.create(newSite.url.trim(), newSite.siteName.trim() || undefined)
      setNewSite({ url: '', siteName: '' })
      setShowAddModal(false)
      loadSites()
    } catch (error) {
      console.error('Error creating site:', error)
      showError('Errore nella creazione del sito. Verifica che l\'URL sia valido.')
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Sei sicuro di voler eliminare questo sito?')) return

    try {
      await siteApi.delete(id)
      loadSites()
    } catch (error) {
      console.error('Error deleting site:', error)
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
          <h1 className="text-3xl font-bold text-white mb-2">Siti Monitorati</h1>
          <p className="text-gray-400">Gestisci i siti web da monitorare</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={20} />
          <span>Nuovo Sito</span>
        </button>
      </div>

      {sites.length === 0 ? (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-12 border border-gray-700 text-center">
          <p className="text-gray-400 mb-4">Nessun sito configurato</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="text-primary-400 hover:text-primary-300"
          >
            Aggiungi il primo sito
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sites.map((site) => (
            <div
              key={site.id}
              className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700 hover:border-primary-500 transition-colors"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-white font-medium mb-1">{site.siteName}</h3>
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-400 hover:text-primary-300 text-sm flex items-center space-x-1"
                  >
                    <span className="truncate">{site.url}</span>
                    <ExternalLink size={14} />
                  </a>
                </div>
                <button
                  onClick={() => handleDelete(site.id)}
                  className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors ml-2"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <div className="text-xs text-gray-400 space-y-1">
                <p>Intervallo: {site.checkIntervalSeconds}s</p>
                {site.lastChecked && (
                  <p>
                    Ultimo controllo:{' '}
                    {new Date(site.lastChecked).toLocaleString('it-IT')}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <AddSiteModal
          value={newSite}
          onChange={setNewSite}
          onClose={() => {
            setShowAddModal(false)
            setNewSite({ url: '', siteName: '' })
          }}
          onSave={handleCreate}
        />
      )}
    </div>
  )
}

function AddSiteModal({
  value,
  onChange,
  onClose,
  onSave,
}: {
  value: { url: string; siteName: string }
  onChange: (value: { url: string; siteName: string }) => void
  onClose: () => void
  onSave: () => void
}) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg p-6 max-w-md w-full border border-gray-700">
        <h2 className="text-xl font-bold text-white mb-4">Nuovo Sito</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-2">URL</label>
            <input
              type="url"
              value={value.url}
              onChange={(e) => onChange({ ...value, url: e.target.value })}
              placeholder="https://example.com"
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Nome Sito (opzionale)</label>
            <input
              type="text"
              value={value.siteName}
              onChange={(e) => onChange({ ...value, siteName: e.target.value })}
              placeholder="Nome personalizzato"
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
            />
          </div>
        </div>
        <div className="flex space-x-3 mt-6">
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



