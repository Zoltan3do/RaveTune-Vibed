declare module 'stompjs' {
  interface StompHeaders {
    [key: string]: any
  }

  interface StompFrame {
    command: string
    headers: StompHeaders
    body: string
  }

  interface StompSubscription {
    id: string
    unsubscribe(): void
  }

  interface Message {
    command: string
    headers: StompHeaders
    body: string
    ack(headers?: StompHeaders): void
    nack(headers?: StompHeaders): void
  }

  interface Client {
    connected: boolean
    ws: any
    heartbeat: {
      incoming: number
      outgoing: number
    }
    maxWebSocketFrameSize: number
    subscriptions: { [key: string]: StompSubscription }

    connect(
      headers: StompHeaders,
      connectCallback: (frame?: StompFrame) => void,
      errorCallback?: (error: any) => void
    ): void

    disconnect(
      disconnectCallback?: () => void,
      headers?: StompHeaders
    ): void

    send(
      destination: string,
      headers?: StompHeaders,
      body?: string
    ): void

    subscribe(
      destination: string,
      callback: (message: Message) => void,
      headers?: StompHeaders
    ): StompSubscription

    unsubscribe(id: string, headers?: StompHeaders): void

    begin(transaction: string): void
    commit(transaction: string): void
    abort(transaction: string): void

    ack(messageID: string, subscription: string, headers?: StompHeaders): void
    nack(messageID: string, subscription: string, headers?: StompHeaders): void
  }

  export function over(ws: any): Client
  export function client(url: string, protocols?: string[]): Client
  export function overTCP(host: string): Client
  export function overWS(url: string): Client
}

