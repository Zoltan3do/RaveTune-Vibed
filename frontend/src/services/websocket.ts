import SockJS from 'sockjs-client'
import { over, Client, Message } from 'stompjs'
import { MatchResult } from './api'

let stompClient: Client | null = null
let subscription: any = null
let reconnectAttempts = 0
const maxReconnectAttempts = 5

export const connectWebSocket = (
  userId: string,
  onNotification: (result: MatchResult) => void
) => {
  const socket = new SockJS('http://localhost:8080/ws')
  stompClient = over(socket)

  stompClient.connect(
    {},
    () => {
      console.log('WebSocket connected')
      reconnectAttempts = 0

      subscription = stompClient?.subscribe(`/topic/notifications/${userId}`, (message: Message) => {
        try {
          const result: MatchResult = JSON.parse(message.body)
          onNotification(result)
        } catch (error) {
          console.error('Error parsing notification:', error)
        }
      })
    },
    (error: any) => {
      console.error('WebSocket connection error:', error)
      handleReconnect(userId, onNotification)
    }
  )

  return () => {
    if (subscription) {
      try {
        subscription.unsubscribe()
        subscription = null
      } catch (error) {
        console.log('Error unsubscribing:', error)
      }
    }
    if (stompClient) {
      try {
        if (stompClient.connected) {
          stompClient.disconnect(() => {
            console.log('WebSocket disconnected')
          })
        }
      } catch (error) {
        console.log('WebSocket cleanup: connection not established')
      }
      stompClient = null
    }
  }
}

const handleReconnect = (
  userId: string,
  onNotification: (result: MatchResult) => void
) => {
  if (reconnectAttempts < maxReconnectAttempts) {
    reconnectAttempts++
    setTimeout(() => {
      console.log(`Reconnecting... Attempt ${reconnectAttempts}`)
      connectWebSocket(userId, onNotification)
    }, 3000 * reconnectAttempts)
  }
}

export const disconnectWebSocket = () => {
  if (stompClient && stompClient.connected) {
    try {
      stompClient.disconnect(() => {
        console.log('WebSocket disconnected')
      })
    } catch (error) {
      console.log('WebSocket already disconnected')
    }
    stompClient = null
  }
}



