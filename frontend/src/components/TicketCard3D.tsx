import { useState, useEffect, useRef } from 'react'
import { Ticket } from '../services/api'
import { getEventImageUrl } from '../utils/imageUtils'

interface TicketCard3DProps {
  ticket: Ticket
  onClick?: () => void
  className?: string
  size?: 'small' | 'medium' | 'large'
}

export default function TicketCard3D({
  ticket,
  onClick,
  className = '',
  size = 'medium',
}: TicketCard3DProps) {
  const [imageUrl, setImageUrl] = useState<string>('')
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  // Get image URL based on event name or custom URL
  useEffect(() => {
    if (ticket.eventName) {
      const url = getEventImageUrl(ticket.eventName, ticket.backgroundImageUrl)
      setImageUrl(url)
      setImageLoaded(false)
      setImageError(false)
    }
  }, [ticket.eventName, ticket.backgroundImageUrl])

  // Size classes
  const sizeClasses = {
    small: 'h-32',
    medium: 'h-48',
    large: 'h-64',
  }

  const handleImageLoad = () => {
    setImageLoaded(true)
  }

  const handleImageError = () => {
    setImageError(true)
    setImageLoaded(false)
  }

  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isHovered, setIsHovered] = useState(false)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const rotateX = ((y - centerY) / centerY) * -10
    const rotateY = ((x - centerX) / centerX) * 10
    
    setMousePosition({ x: rotateY, y: rotateX })
  }

  const handleMouseLeave = () => {
    setMousePosition({ x: 0, y: 0 })
    setIsHovered(false)
  }

  const handleMouseEnter = () => {
    setIsHovered(true)
  }

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      className={`
        relative rounded-lg overflow-hidden
        border border-gray-700
        cursor-pointer transition-all duration-300
        ${sizeClasses[size]}
        ${className}
      `}
      style={{
        transformStyle: 'preserve-3d',
        transform: `perspective(1000px) rotateX(${mousePosition.y}deg) rotateY(${mousePosition.x}deg) ${isHovered ? 'scale(1.05)' : 'scale(1)'}`,
        boxShadow: isHovered 
          ? `0 20px 40px rgba(59, 130, 246, 0.3), 0 0 0 1px rgba(59, 130, 246, 0.5)` 
          : '0 4px 6px rgba(0, 0, 0, 0.3)',
      }}
    >
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-300"
        style={{
          backgroundImage: imageUrl && !imageError 
            ? `url(${imageUrl})` 
            : 'linear-gradient(135deg, #475569 0%, #334155 100%)',
          opacity: imageLoaded ? 1 : 0.7,
        }}
      >
        {/* Gradient Overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black/90" />
        
        {/* Shine effect on hover */}
        {isHovered && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse" />
        )}
      </div>

      {/* Loading placeholder */}
      {imageUrl && !imageLoaded && !imageError && (
        <img
          src={imageUrl}
          alt={ticket.eventName}
          onLoad={handleImageLoad}
          onError={handleImageError}
          className="hidden"
        />
      )}

      {/* Content */}
      <div className="relative z-10 h-full flex flex-col justify-between p-4">
        <div className="flex-1">
          <h3 className="text-white font-bold text-lg mb-2 drop-shadow-lg line-clamp-2">
            {ticket.eventName}
          </h3>
          {ticket.venue && (
            <p className="text-gray-200 text-sm drop-shadow-md mb-1">
              📍 {ticket.venue}
            </p>
          )}
          {ticket.location && (
            <p className="text-gray-300 text-xs drop-shadow-md mb-2">
              {ticket.location}
            </p>
          )}
          {ticket.ticketType && (
            <div className="inline-block bg-primary-500/80 backdrop-blur-sm px-2 py-1 rounded-md mb-2">
              <p className="text-white text-xs font-medium">
                {ticket.ticketType}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            {ticket.eventDate && (
              <div className="bg-black/50 backdrop-blur-sm px-2.5 py-1.5 rounded-lg flex-1">
                <p className="text-white text-xs font-medium text-center">
                  📅 {new Date(ticket.eventDate).toLocaleDateString('it-IT', {
                    day: '2-digit',
                    month: 'short',
                  })}
                </p>
              </div>
            )}
            {ticket.price && (
              <div className="bg-green-600/80 backdrop-blur-sm px-2.5 py-1.5 rounded-lg flex-1">
                <p className="text-white text-xs font-bold text-center">
                  €{ticket.price.toFixed(2)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3D Effect Border */}
      <div className={`absolute inset-0 border-2 rounded-lg pointer-events-none transition-all ${
        isHovered ? 'border-primary-400/50' : 'border-white/10'
      }`} />
      
      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-primary-400/30 rounded-tl-lg pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-primary-400/30 rounded-br-lg pointer-events-none" />
    </div>
  )
}

