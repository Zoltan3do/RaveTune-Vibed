import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { OrbitControls, Text } from '@react-three/drei'
import { useRef, useState, useEffect } from 'react'
import * as THREE from 'three'
import { Ticket, ticketApi } from '../services/api'
import { getEventImageUrl } from '../utils/imageUtils'

interface Ticket3DViewerProps {
  tickets: Ticket[]
  selectedTicket: Ticket | null
  onTicketSelect: (ticket: Ticket | null) => void
  onTicketUpdate?: (ticket: Ticket) => void
}

export default function Ticket3DViewer({
  tickets,
  selectedTicket,
  onTicketSelect,
  onTicketUpdate,
}: Ticket3DViewerProps) {
  const [hoveredTicket, setHoveredTicket] = useState<number | null>(null)
  const [draggedTicket, setDraggedTicket] = useState<number | null>(null)
  const [ticketPositions, setTicketPositions] = useState<Map<number, [number, number, number]>>(new Map())
  
  // Initialize positions from tickets
  useEffect(() => {
    if (tickets.length === 0) {
      setTicketPositions(new Map())
      return
    }
    const positions = new Map<number, [number, number, number]>()
    tickets.forEach((ticket, index) => {
      const angle = (index / tickets.length) * Math.PI * 2
      const radius = 4
      const x = ticket.positionX ?? Math.cos(angle) * radius
      const y = ticket.positionY ?? Math.sin(angle) * radius
      const z = ticket.positionZ ?? (index % 3) * 0.5 - 1
      positions.set(ticket.id, [x, y, z])
    })
    setTicketPositions(positions)
  }, [tickets])

  return (
    <div className="w-full h-full">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[-10, -10, -5]} intensity={0.5} />

        <OrbitControls
          enablePan={!draggedTicket}
          enableZoom={!draggedTicket}
          enableRotate={!draggedTicket}
          minDistance={5}
          maxDistance={20}
        />

        {tickets.map((ticket, index) => {
          const angle = tickets.length > 0 ? (index / tickets.length) * Math.PI * 2 : 0
          const radius = 4
          const defaultX = Math.cos(angle) * radius
          const defaultY = Math.sin(angle) * radius
          const defaultZ = (index % 3) * 0.5 - 1

          const storedPosition = ticketPositions.get(ticket.id)
          const position: [number, number, number] = storedPosition || [
            ticket.positionX ?? defaultX,
            ticket.positionY ?? defaultY,
            ticket.positionZ ?? defaultZ,
          ]

          const isSelected = selectedTicket?.id === ticket.id
          const isHovered = hoveredTicket === ticket.id
          const isDragging = draggedTicket === ticket.id

          return (
            <Ticket3D
              key={ticket.id}
              ticket={ticket}
              position={position}
              rotation={[
                ticket.rotationX || 0,
                ticket.rotationY || angle,
                ticket.rotationZ || 0,
              ]}
              isSelected={isSelected}
              isHovered={isHovered}
              isDragging={isDragging}
              onHover={() => setHoveredTicket(ticket.id)}
              onUnhover={() => setHoveredTicket(null)}
              onClick={() => onTicketSelect(isSelected ? null : ticket)}
              onDragStart={() => setDraggedTicket(ticket.id)}
              onDragEnd={(newPosition) => {
                setDraggedTicket(null)
                // Update local state
                const newPositions = new Map(ticketPositions)
                newPositions.set(ticket.id, newPosition)
                setTicketPositions(newPositions)
                
                // Update backend
                if (onTicketUpdate) {
                  const updatedTicket = {
                    ...ticket,
                    positionX: newPosition[0],
                    positionY: newPosition[1],
                    positionZ: newPosition[2],
                  }
                  onTicketUpdate(updatedTicket)
                } else {
                  // Fallback: update directly via API
                  ticketApi.update(ticket.id, {
                    positionX: newPosition[0],
                    positionY: newPosition[1],
                    positionZ: newPosition[2],
                  }).catch(console.error)
                }
              }}
            />
          )
        })}
      </Canvas>
    </div>
  )
}


function Ticket3D({
  ticket,
  position,
  rotation,
  isSelected,
  isHovered,
  isDragging,
  onHover,
  onUnhover,
  onClick,
  onDragStart,
  onDragEnd,
}: {
  ticket: Ticket
  position: [number, number, number]
  rotation: [number, number, number]
  isSelected: boolean
  isHovered: boolean
  isDragging: boolean
  onHover: () => void
  onUnhover: () => void
  onClick: () => void
  onDragStart: () => void
  onDragEnd: (position: [number, number, number]) => void
}) {
  const { camera, raycaster, pointer, gl } = useThree()
  const groupRef = useRef<THREE.Group>(null)
  const meshRef = useRef<THREE.Mesh>(null)
  const isDraggingRef = useRef(false)
  const dragStartWorldRef = useRef<THREE.Vector3>(new THREE.Vector3())
  const dragStartLocalRef = useRef<[number, number, number]>(position)
  const currentPositionRef = useRef<[number, number, number]>(position)
  const [localPosition, setLocalPosition] = useState<[number, number, number]>(position)
  
  // Update local position when position prop changes (but not during drag)
  useEffect(() => {
    if (!isDraggingRef.current) {
      currentPositionRef.current = position
      setLocalPosition(position)
    }
  }, [position])
  
  // Handle drag start
  const handlePointerDown = (e: any) => {
    e.stopPropagation()
    if (e.button === 0) { // Left mouse button
      isDraggingRef.current = true
      if (groupRef.current) {
        // Store the world position at drag start
        groupRef.current.getWorldPosition(dragStartWorldRef.current)
        // Store the initial local position
        dragStartLocalRef.current = [...currentPositionRef.current] as [number, number, number]
        onDragStart()
      }
      gl.domElement.style.cursor = 'grabbing'
    }
  }
  
  // Handle drag end
  const handlePointerUp = () => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false
      onDragEnd(currentPositionRef.current)
      gl.domElement.style.cursor = 'default'
    }
  }
  
  // Update position during drag
  useFrame(() => {
    if (isDraggingRef.current && groupRef.current) {
      // Update raycaster with current pointer position
      raycaster.setFromCamera(pointer, camera)
      
      // Create a plane perpendicular to camera view at the initial drag world position
      const planeNormal = new THREE.Vector3()
      camera.getWorldDirection(planeNormal)
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(planeNormal, dragStartWorldRef.current)
      
      // Find intersection point
      const intersection = new THREE.Vector3()
      const hasIntersection = raycaster.ray.intersectPlane(plane, intersection)
      
      if (hasIntersection) {
        // Calculate offset from drag start world position
        const offset = new THREE.Vector3().subVectors(intersection, dragStartWorldRef.current)
        
        // Apply offset to initial local position
        const newPos: [number, number, number] = [
          dragStartLocalRef.current[0] + offset.x,
          dragStartLocalRef.current[1] + offset.y,
          dragStartLocalRef.current[2] + offset.z,
        ]
        
        currentPositionRef.current = newPos
        setLocalPosition(newPos)
      }
    }
  })
  
  // Add global mouse up listener
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false
        onDragEnd(currentPositionRef.current)
        gl.domElement.style.cursor = 'default'
      }
    }
    
    window.addEventListener('mouseup', handleGlobalMouseUp)
    window.addEventListener('pointerup', handleGlobalMouseUp)
    
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp)
      window.removeEventListener('pointerup', handleGlobalMouseUp)
    }
  }, [onDragEnd, gl])
  const textureRef = useRef<THREE.Texture | null>(null)
  const [imageUrl, setImageUrl] = useState<string>('')
  const [texture, setTexture] = useState<THREE.Texture | null>(null)
  
  // Get image URL based on event name or custom URL
  useEffect(() => {
    if (ticket.eventName) {
      const url = getEventImageUrl(ticket.eventName, ticket.backgroundImageUrl)
      setImageUrl(url)
    }
  }, [ticket.eventName, ticket.backgroundImageUrl])

  // Load texture from image URL
  useEffect(() => {
    if (!imageUrl) return

    let cancelled = false

    // Cleanup previous texture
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

    // Cleanup texture on unmount or when imageUrl changes
    return () => {
      cancelled = true
      if (textureRef.current) {
        textureRef.current.dispose()
        textureRef.current = null
      }
    }
  }, [imageUrl])

  const color = isSelected
    ? '#0ea5e9'
    : isHovered
    ? '#38bdf8'
    : '#475569'

  return (
    <group 
      ref={groupRef}
      position={isDraggingRef.current ? localPosition : position} 
      rotation={rotation}
    >
      <mesh
        ref={meshRef}
        onPointerOver={onHover}
        onPointerOut={onUnhover}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onClick={(e) => {
          if (!isDraggingRef.current) {
            onClick()
          }
        }}
        scale={isSelected ? 1.2 : isHovered ? 1.1 : isDragging ? 1.15 : 1}
      >
        <boxGeometry args={[2, 3, 0.1]} />
        <meshStandardMaterial
          map={texture || null}
          color={texture ? '#ffffff' : color}
          metalness={0.3}
          roughness={0.4}
          emissive={isSelected || isDragging ? color : '#000000'}
          emissiveIntensity={isSelected || isDragging ? 0.3 : 0}
          opacity={isDragging ? 0.9 : 1}
          transparent={isDragging}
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
      {ticket.eventDate && (
        <Text
          position={[0, -0.5, 0.06]}
          fontSize={0.12}
          color="#64748b"
          anchorX="center"
          anchorY="middle"
        >
          {new Date(ticket.eventDate).toLocaleDateString('it-IT', {
            day: '2-digit',
            month: 'short',
          })}
        </Text>
      )}
    </group>
  )
}

