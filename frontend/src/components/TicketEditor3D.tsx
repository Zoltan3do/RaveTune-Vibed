import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { OrbitControls, Text } from '@react-three/drei'
import { useRef, useState, useEffect } from 'react'
import * as THREE from 'three'
import { Ticket } from '../services/api'
import { X, Save, RotateCw, Move3D } from 'lucide-react'
import { getEventImageUrl } from '../utils/imageUtils'

interface TicketEditor3DProps {
  ticket: Ticket
  onClose: () => void
  onSave: (updatedTicket: Ticket) => void
}

export default function TicketEditor3D({
  ticket,
  onClose,
  onSave,
}: TicketEditor3DProps) {
  const [editedTicket, setEditedTicket] = useState<Ticket>({ ...ticket })
  const [isDragging, setIsDragging] = useState(false)
  const [editMode, setEditMode] = useState<'position' | 'rotation'>('position')

  const handleSave = () => {
    onSave(editedTicket)
    onClose()
  }

  const handlePositionUpdate = (newPosition: [number, number, number]) => {
    setEditedTicket({
      ...editedTicket,
      positionX: newPosition[0],
      positionY: newPosition[1],
      positionZ: newPosition[2],
    })
  }

  const handleRotationUpdate = (newRotation: [number, number, number]) => {
    setEditedTicket({
      ...editedTicket,
      rotationX: newRotation[0],
      rotationY: newRotation[1],
      rotationZ: newRotation[2],
    })
  }

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex flex-col">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-700 p-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Editor Ticket 3D</h2>
          <p className="text-gray-400 text-sm">{ticket.eventName}</p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleSave}
            className="flex items-center space-x-2 bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            <Save size={18} />
            <span>Salva Modifiche</span>
          </button>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2"
          >
            <X size={24} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* 3D View */}
        <div className="flex-1 relative">
          <Canvas
            camera={{ position: [0, 0, 8], fov: 50 }}
            gl={{ antialias: true, alpha: true }}
          >
            <ambientLight intensity={0.6} />
            <directionalLight position={[10, 10, 5]} intensity={1} />
            <pointLight position={[-10, -10, -5]} intensity={0.5} />
            <spotLight
              position={[0, 10, 0]}
              angle={0.3}
              penumbra={1}
              intensity={0.8}
            />

            <OrbitControls
              enablePan={!isDragging}
              enableZoom={true}
              enableRotate={!isDragging}
              minDistance={3}
              maxDistance={15}
            />

            <EditableTicket3D
              ticket={editedTicket}
              editMode={editMode}
              onPositionUpdate={handlePositionUpdate}
              onRotationUpdate={handleRotationUpdate}
              onDragStart={() => setIsDragging(true)}
              onDragEnd={() => setIsDragging(false)}
            />
          </Canvas>

          {/* Controls Overlay */}
          <div className="absolute top-4 left-4 bg-gray-900/80 backdrop-blur-sm rounded-lg p-3 border border-gray-700">
            <div className="flex space-x-2">
              <button
                onClick={() => setEditMode('position')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                  editMode === 'position'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                <Move3D size={16} />
                <span>Posizione</span>
              </button>
              <button
                onClick={() => setEditMode('rotation')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                  editMode === 'rotation'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                <RotateCw size={16} />
                <span>Rotazione</span>
              </button>
            </div>
          </div>
        </div>

        {/* Properties Panel */}
        <div className="w-80 bg-gray-900 border-l border-gray-700 flex flex-col h-full">
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Proprietà Ticket</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Nome Evento <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={editedTicket.eventName}
                    onChange={(e) =>
                      setEditedTicket({ ...editedTicket, eventName: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Venue</label>
                  <input
                    type="text"
                    value={editedTicket.venue || ''}
                    onChange={(e) =>
                      setEditedTicket({ ...editedTicket, venue: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Location</label>
                  <input
                    type="text"
                    value={editedTicket.location || ''}
                    onChange={(e) =>
                      setEditedTicket({ ...editedTicket, location: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Data Evento</label>
                  <input
                    type="datetime-local"
                    value={
                      editedTicket.eventDate
                        ? new Date(editedTicket.eventDate).toISOString().slice(0, 16)
                        : ''
                    }
                    onChange={(e) =>
                      setEditedTicket({
                        ...editedTicket,
                        eventDate: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                      })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Tipo Ticket</label>
                  <input
                    type="text"
                    value={editedTicket.ticketType || ''}
                    onChange={(e) =>
                      setEditedTicket({ ...editedTicket, ticketType: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Prezzo (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editedTicket.price || ''}
                    onChange={(e) =>
                      setEditedTicket({
                        ...editedTicket,
                        price: e.target.value ? parseFloat(e.target.value) : undefined,
                      })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">URL Immagine di Sfondo</label>
                  <input
                    type="url"
                    value={editedTicket.backgroundImageUrl || ''}
                    onChange={(e) =>
                      setEditedTicket({
                        ...editedTicket,
                        backgroundImageUrl: e.target.value,
                      })
                    }
                    placeholder="URL immagine personalizzata"
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Lascia vuoto per generare automaticamente
                  </p>
                </div>
              </div>
            </div>

            {/* 3D Position Controls */}
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Posizione 3D</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">X</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editedTicket.positionX?.toFixed(2) || '0'}
                    onChange={(e) =>
                      setEditedTicket({
                        ...editedTicket,
                        positionX: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Y</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editedTicket.positionY?.toFixed(2) || '0'}
                    onChange={(e) =>
                      setEditedTicket({
                        ...editedTicket,
                        positionY: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Z</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editedTicket.positionZ?.toFixed(2) || '0'}
                    onChange={(e) =>
                      setEditedTicket({
                        ...editedTicket,
                        positionZ: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>
            </div>

            {/* 3D Rotation Controls */}
            <div>
              <h3 className="text-lg font-bold text-white mb-4">Rotazione 3D</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Rotazione X (gradi)</label>
                  <input
                    type="number"
                    step="1"
                    value={((editedTicket.rotationX || 0) * (180 / Math.PI)).toFixed(0)}
                    onChange={(e) =>
                      setEditedTicket({
                        ...editedTicket,
                        rotationX: (parseFloat(e.target.value) || 0) * (Math.PI / 180),
                      })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Rotazione Y (gradi)</label>
                  <input
                    type="number"
                    step="1"
                    value={((editedTicket.rotationY || 0) * (180 / Math.PI)).toFixed(0)}
                    onChange={(e) =>
                      setEditedTicket({
                        ...editedTicket,
                        rotationY: (parseFloat(e.target.value) || 0) * (Math.PI / 180),
                      })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Rotazione Z (gradi)</label>
                  <input
                    type="number"
                    step="1"
                    value={((editedTicket.rotationZ || 0) * (180 / Math.PI)).toFixed(0)}
                    onChange={(e) =>
                      setEditedTicket({
                        ...editedTicket,
                        rotationZ: (parseFloat(e.target.value) || 0) * (Math.PI / 180),
                      })
                    }
                    className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function EditableTicket3D({
  ticket,
  editMode,
  onPositionUpdate,
  onRotationUpdate,
  onDragStart,
  onDragEnd,
}: {
  ticket: Ticket
  editMode: 'position' | 'rotation'
  onPositionUpdate: (pos: [number, number, number]) => void
  onRotationUpdate: (rot: [number, number, number]) => void
  onDragStart: () => void
  onDragEnd: () => void
}) {
  const { camera, raycaster, pointer, gl } = useThree()
  const groupRef = useRef<THREE.Group>(null)
  const meshRef = useRef<THREE.Mesh>(null)
  const isDraggingRef = useRef(false)
  const dragStartWorldRef = useRef<THREE.Vector3>(new THREE.Vector3())
  const dragStartLocalRef = useRef<[number, number, number]>([
    ticket.positionX || 0,
    ticket.positionY || 0,
    ticket.positionZ || 0,
  ])
  const dragStartRotationRef = useRef<[number, number, number]>([
    ticket.rotationX || 0,
    ticket.rotationY || 0,
    ticket.rotationZ || 0,
  ])
  const currentPositionRef = useRef<[number, number, number]>([
    ticket.positionX || 0,
    ticket.positionY || 0,
    ticket.positionZ || 0,
  ])
  const currentRotationRef = useRef<[number, number, number]>([
    ticket.rotationX || 0,
    ticket.rotationY || 0,
    ticket.rotationZ || 0,
  ])
  const [localPosition, setLocalPosition] = useState<[number, number, number]>([
    ticket.positionX || 0,
    ticket.positionY || 0,
    ticket.positionZ || 0,
  ])
  const [localRotation, setLocalRotation] = useState<[number, number, number]>([
    ticket.rotationX || 0,
    ticket.rotationY || 0,
    ticket.rotationZ || 0,
  ])
  const textureRef = useRef<THREE.Texture | null>(null)
  const [imageUrl, setImageUrl] = useState<string>('')
  const [texture, setTexture] = useState<THREE.Texture | null>(null)

  // Update when ticket changes
  useEffect(() => {
    const newPos: [number, number, number] = [
      ticket.positionX || 0,
      ticket.positionY || 0,
      ticket.positionZ || 0,
    ]
    const newRot: [number, number, number] = [
      ticket.rotationX || 0,
      ticket.rotationY || 0,
      ticket.rotationZ || 0,
    ]
    currentPositionRef.current = newPos
    currentRotationRef.current = newRot
    setLocalPosition(newPos)
    setLocalRotation(newRot)
  }, [ticket.positionX, ticket.positionY, ticket.positionZ, ticket.rotationX, ticket.rotationY, ticket.rotationZ])

  // Load texture
  useEffect(() => {
    if (ticket.eventName) {
      const url = getEventImageUrl(ticket.eventName, ticket.backgroundImageUrl)
      setImageUrl(url)
    }
  }, [ticket.eventName, ticket.backgroundImageUrl])

  useEffect(() => {
    if (!imageUrl) return

    let cancelled = false

    if (textureRef.current) {
      textureRef.current.dispose()
      textureRef.current = null
    }

    const loader = new THREE.TextureLoader()
    loader.load(
      imageUrl,
      (loadedTexture) => {
        if (cancelled) {
          loadedTexture.dispose()
          return
        }
        loadedTexture.wrapS = THREE.RepeatWrapping
        loadedTexture.wrapT = THREE.RepeatWrapping
        loadedTexture.flipY = false
        textureRef.current = loadedTexture
        setTexture(loadedTexture)
      },
      undefined,
      (error) => {
        if (!cancelled) {
          console.warn('Failed to load texture:', error)
          setTexture(null)
        }
      }
    )

    return () => {
      cancelled = true
      if (textureRef.current) {
        textureRef.current.dispose()
        textureRef.current = null
      }
    }
  }, [imageUrl])

  const handlePointerDown = (e: any) => {
    e.stopPropagation()
    if (e.button === 0) {
      isDraggingRef.current = true
      if (groupRef.current) {
        groupRef.current.getWorldPosition(dragStartWorldRef.current)
        dragStartLocalRef.current = [...currentPositionRef.current]
        dragStartRotationRef.current = [...currentRotationRef.current]
        onDragStart()
      }
      gl.domElement.style.cursor = 'grabbing'
    }
  }

  const handlePointerUp = () => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false
      if (editMode === 'position') {
        onPositionUpdate(currentPositionRef.current)
      } else {
        onRotationUpdate(currentRotationRef.current)
      }
      onDragEnd()
      gl.domElement.style.cursor = 'default'
    }
  }

  useFrame(() => {
    if (isDraggingRef.current && groupRef.current) {
      raycaster.setFromCamera(pointer, camera)

      if (editMode === 'position') {
        const planeNormal = new THREE.Vector3()
        camera.getWorldDirection(planeNormal)
        const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
          planeNormal,
          dragStartWorldRef.current
        )

        const intersection = new THREE.Vector3()
        const hasIntersection = raycaster.ray.intersectPlane(plane, intersection)

        if (hasIntersection) {
          const offset = new THREE.Vector3().subVectors(intersection, dragStartWorldRef.current)
          const newPos: [number, number, number] = [
            dragStartLocalRef.current[0] + offset.x,
            dragStartLocalRef.current[1] + offset.y,
            dragStartLocalRef.current[2] + offset.z,
          ]
          currentPositionRef.current = newPos
          setLocalPosition(newPos)
        }
      } else {
        // Rotation mode - rotate based on mouse movement
        const deltaX = pointer.x * 2
        const deltaY = pointer.y * 2

        const newRot: [number, number, number] = [
          dragStartRotationRef.current[0] + deltaY * 0.5,
          dragStartRotationRef.current[1] + deltaX * 0.5,
          dragStartRotationRef.current[2],
        ]
        currentRotationRef.current = newRot
        setLocalRotation(newRot)
      }
    }
  })

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false
        if (editMode === 'position') {
          onPositionUpdate(currentPositionRef.current)
        } else {
          onRotationUpdate(currentRotationRef.current)
        }
        onDragEnd()
        gl.domElement.style.cursor = 'default'
      }
    }

    window.addEventListener('mouseup', handleGlobalMouseUp)
    window.addEventListener('pointerup', handleGlobalMouseUp)

    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp)
      window.removeEventListener('pointerup', handleGlobalMouseUp)
    }
  }, [editMode, onPositionUpdate, onRotationUpdate, onDragEnd, gl])

  return (
    <group
      ref={groupRef}
      position={isDraggingRef.current ? localPosition : [ticket.positionX || 0, ticket.positionY || 0, ticket.positionZ || 0]}
      rotation={isDraggingRef.current ? localRotation : [ticket.rotationX || 0, ticket.rotationY || 0, ticket.rotationZ || 0]}
    >
      <mesh
        ref={meshRef}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        scale={1.5}
      >
        <boxGeometry args={[2, 3, 0.1]} />
        <meshStandardMaterial
          map={texture || null}
          color={texture ? '#ffffff' : '#0ea5e9'}
          metalness={0.2}
          roughness={0.5}
          emissive={texture ? '#000000' : '#0ea5e9'}
          emissiveIntensity={texture ? 0 : 0.3}
          transparent={false}
        />
      </mesh>
      <Text
        position={[0, 1, 0.06]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
        maxWidth={1.8}
      >
        {ticket.eventName}
      </Text>
      {ticket.venue && (
        <Text
          position={[0, 0.3, 0.06]}
          fontSize={0.15}
          color="#94a3b8"
          anchorX="center"
          anchorY="middle"
          maxWidth={1.8}
        >
          {ticket.venue}
        </Text>
      )}
      {ticket.location && (
        <Text
          position={[0, 0, 0.06]}
          fontSize={0.12}
          color="#64748b"
          anchorX="center"
          anchorY="middle"
          maxWidth={1.8}
        >
          {ticket.location}
        </Text>
      )}
      {ticket.ticketType && (
        <Text
          position={[0, -0.3, 0.06]}
          fontSize={0.12}
          color="#fbbf24"
          anchorX="center"
          anchorY="middle"
          maxWidth={1.8}
        >
          {ticket.ticketType}
        </Text>
      )}
      {ticket.price && (
        <Text
          position={[0, -0.6, 0.06]}
          fontSize={0.13}
          color="#10b981"
          anchorX="center"
          anchorY="middle"
          maxWidth={1.8}
        >
          €{ticket.price.toFixed(2)}
        </Text>
      )}
      {ticket.eventDate && (
        <Text
          position={[0, -0.9, 0.06]}
          fontSize={0.12}
          color="#64748b"
          anchorX="center"
          anchorY="middle"
          maxWidth={1.8}
        >
          {new Date(ticket.eventDate).toLocaleDateString('it-IT', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}
        </Text>
      )}
    </group>
  )
}

