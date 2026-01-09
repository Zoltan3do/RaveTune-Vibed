import { useEffect, useState } from 'react'
import { Plus, X, Edit } from 'lucide-react'
import { ticketApi } from '../services/api'
import { Ticket } from '../services/api'
import Ticket3DViewer from '../components/Ticket3DViewer'
import TicketCard3D from '../components/TicketCard3D'
import TicketEditor3D from '../components/TicketEditor3D'
import { showError } from '../utils/errorHandler'

export default function Tickets() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null)

  useEffect(() => {
    loadTickets()
  }, [])

  const loadTickets = async () => {
    try {
      const res = await ticketApi.getAll()
      setTickets(res.data)
    } catch (error) {
      console.error('Error loading tickets:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTicketUpdate = async (updatedTicket: Ticket) => {
    try {
      const res = await ticketApi.update(updatedTicket.id, {
        positionX: updatedTicket.positionX,
        positionY: updatedTicket.positionY,
        positionZ: updatedTicket.positionZ,
      })
      // Update local state
      setTickets(tickets.map(t => t.id === updatedTicket.id ? res.data : t))
    } catch (error) {
      console.error('Error updating ticket position:', error)
    }
  }

  const handleTicketEdit = async (updatedTicket: Ticket) => {
    try {
      const res = await ticketApi.update(updatedTicket.id, updatedTicket)
      // Update local state
      setTickets(tickets.map(t => t.id === updatedTicket.id ? res.data : t))
      setSelectedTicket(res.data)
      setEditingTicket(null)
    } catch (error) {
      console.error('Error updating ticket:', error)
      showError('Errore durante il salvataggio delle modifiche')
    }
  }

  const handleAddTicket = async (ticketData: Partial<Ticket>) => {
    try {
      // Calculate initial position in 3D space (circular arrangement)
      const angle = (tickets.length / Math.max(tickets.length + 1, 1)) * Math.PI * 2
      const radius = 4
      const positionX = Math.cos(angle) * radius
      const positionY = Math.sin(angle) * radius
      const positionZ = (tickets.length % 3) * 0.5 - 1

      const newTicket = {
        ...ticketData,
        positionX,
        positionY,
        positionZ,
        rotationX: 0,
        rotationY: angle,
        rotationZ: 0,
      }

      const res = await ticketApi.create(newTicket)
      setTickets([...tickets, res.data])
      setShowAddModal(false)
      setSelectedTicket(res.data)
    } catch (error) {
      console.error('Error creating ticket:', error)
      showError('Errore durante la creazione del ticket')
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
          <h1 className="text-3xl font-bold text-white mb-2">Collezione Ticket 3D</h1>
          <p className="text-gray-400">Visualizza i tuoi ticket in 3D</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus size={20} />
          <span>Aggiungi Ticket</span>
        </button>
      </div>

      {tickets.length === 0 ? (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-12 border border-gray-700 text-center">
          <p className="text-gray-400 mb-4">Nessun ticket nella collezione</p>
          <button 
            onClick={() => setShowAddModal(true)}
            className="text-primary-400 hover:text-primary-300"
          >
            Aggiungi il primo ticket
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700 h-[600px]">
              <Ticket3DViewer
                tickets={tickets}
                selectedTicket={selectedTicket}
                onTicketSelect={setSelectedTicket}
                onTicketUpdate={handleTicketUpdate}
              />
            </div>
          </div>
          <div className="space-y-4">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
              <h2 className="text-xl font-bold text-white mb-4">Lista Ticket</h2>
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className={`transition-all ${
                      selectedTicket?.id === ticket.id
                        ? 'ring-2 ring-primary-500 rounded-lg'
                        : ''
                    }`}
                  >
                    <TicketCard3D
                      ticket={ticket}
                      onClick={() => setSelectedTicket(ticket)}
                      size="medium"
                    />
                  </div>
                ))}
              </div>
            </div>
            {selectedTicket && (
              <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 border border-gray-700">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white">Dettagli</h3>
                  <button
                    onClick={() => setEditingTicket(selectedTicket)}
                    className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-3 py-1.5 rounded-lg transition-colors text-sm"
                  >
                    <Edit size={16} />
                    <span>Modifica</span>
                  </button>
                </div>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-400">Evento:</span>
                    <p className="text-white">{selectedTicket.eventName}</p>
                  </div>
                  <div>
                    <span className="text-gray-400">Venue:</span>
                    <p className="text-white">{selectedTicket.venue}</p>
                  </div>
                  <div>
                    <span className="text-gray-400">Data:</span>
                    <p className="text-white">
                      {selectedTicket.eventDate &&
                        new Date(selectedTicket.eventDate).toLocaleDateString('it-IT')}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-400">Tipo:</span>
                    <p className="text-white">{selectedTicket.ticketType}</p>
                  </div>
                  {selectedTicket.price && (
                    <div>
                      <span className="text-gray-400">Prezzo:</span>
                      <p className="text-white">€{selectedTicket.price.toFixed(2)}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showAddModal && (
        <AddTicketModal
          onClose={() => setShowAddModal(false)}
          onSave={handleAddTicket}
        />
      )}

      {editingTicket && (
        <TicketEditor3D
          ticket={editingTicket}
          onClose={() => setEditingTicket(null)}
          onSave={handleTicketEdit}
        />
      )}
    </div>
  )
}

function AddTicketModal({
  onClose,
  onSave,
}: {
  onClose: () => void
  onSave: (ticket: Partial<Ticket>) => void
}) {
  const [formData, setFormData] = useState({
    eventName: '',
    venue: '',
    eventDate: '',
    eventTime: '',
    location: '',
    ticketType: '',
    price: '',
    eventUrl: '',
    backgroundImageUrl: '', // URL personalizzato per l'immagine di sfondo
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.eventName.trim()) {
      showError('Il nome dell\'evento è obbligatorio')
      return
    }

    // Combine date and time
    let eventDateTime: string | undefined
    if (formData.eventDate) {
      const dateTime = formData.eventTime 
        ? `${formData.eventDate}T${formData.eventTime}:00`
        : `${formData.eventDate}T00:00:00`
      eventDateTime = new Date(dateTime).toISOString()
    }

    const ticketData: Partial<Ticket> = {
      eventName: formData.eventName,
      venue: formData.venue || undefined,
      eventDate: eventDateTime,
      location: formData.location || undefined,
      ticketType: formData.ticketType || undefined,
      price: formData.price ? parseFloat(formData.price) : undefined,
      eventUrl: formData.eventUrl || undefined,
      backgroundImageUrl: formData.backgroundImageUrl || undefined,
    }

    onSave(ticketData)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-gray-800 rounded-lg p-6 max-w-2xl w-full border border-gray-700 my-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">Nuovo Ticket</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm text-gray-400 mb-2">
                Nome Evento <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.eventName}
                onChange={(e) => setFormData({ ...formData, eventName: e.target.value })}
                placeholder="Es: Tomorrowland 2024"
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Venue</label>
              <input
                type="text"
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                placeholder="Es: Parco della Musica"
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Es: Roma, Italia"
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Data Evento</label>
              <input
                type="date"
                value={formData.eventDate}
                onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Ora Evento</label>
              <input
                type="time"
                value={formData.eventTime}
                onChange={(e) => setFormData({ ...formData, eventTime: e.target.value })}
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Tipo Ticket</label>
              <input
                type="text"
                value={formData.ticketType}
                onChange={(e) => setFormData({ ...formData, ticketType: e.target.value })}
                placeholder="Es: VIP, Standard, Early Bird"
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Prezzo (€)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="0.00"
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-gray-400 mb-2">URL Evento</label>
              <input
                type="url"
                value={formData.eventUrl}
                onChange={(e) => setFormData({ ...formData, eventUrl: e.target.value })}
                placeholder="https://example.com/event"
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm text-gray-400 mb-2">
                URL Immagine di Sfondo (opzionale)
              </label>
              <input
                type="url"
                value={formData.backgroundImageUrl}
                onChange={(e) => setFormData({ ...formData, backgroundImageUrl: e.target.value })}
                placeholder="Lascia vuoto per generare automaticamente dal nome evento"
                className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Se lasciato vuoto, l'immagine verrà generata automaticamente dal nome dell'evento
              </p>
            </div>
          </div>

          <div className="flex space-x-3 mt-6">
            <button
              type="submit"
              className="flex-1 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Crea Ticket
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Annulla
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}



