# API Tickets Documentation

## Endpoints

### GET /api/tickets
Ottiene tutti i ticket di un utente.

**Query Parameters:**
- `userId` (String, default: "user1"): ID dell'utente

**Response:**
- 200 OK: Lista di ticket
- 400 Bad Request: Errore di validazione
- 500 Internal Server Error: Errore del server

**Example:**
```bash
GET /api/tickets?userId=user1
```

---

### GET /api/tickets/active
Ottiene tutti i ticket attivi (non utilizzati) di un utente.

**Query Parameters:**
- `userId` (String, default: "user1"): ID dell'utente

**Response:**
- 200 OK: Lista di ticket attivi
- 400 Bad Request: Errore di validazione
- 500 Internal Server Error: Errore del server

**Example:**
```bash
GET /api/tickets/active?userId=user1
```

---

### GET /api/tickets/{id}
Ottiene un ticket specifico per ID.

**Path Parameters:**
- `id` (Long): ID del ticket

**Response:**
- 200 OK: Ticket trovato
- 404 Not Found: Ticket non trovato
- 400 Bad Request: Errore di validazione
- 500 Internal Server Error: Errore del server

**Example:**
```bash
GET /api/tickets/1
```

---

### POST /api/tickets
Crea un nuovo ticket.

**Query Parameters:**
- `userId` (String, default: "user1"): ID dell'utente

**Request Body:**
```json
{
  "eventName": "Tomorrowland 2024",
  "venue": "Parco della Musica",
  "location": "Roma, Italia",
  "eventDate": "2024-07-15T20:00:00",
  "ticketType": "VIP",
  "price": 150.00,
  "eventUrl": "https://example.com/event",
  "backgroundImageUrl": "https://example.com/image.jpg",
  "positionX": 0.0,
  "positionY": 0.0,
  "positionZ": 0.0,
  "rotationX": 0.0,
  "rotationY": 0.0,
  "rotationZ": 0.0
}
```

**Required Fields:**
- `eventName` (String): Nome dell'evento (obbligatorio)

**Optional Fields:**
- `venue` (String): Luogo dell'evento
- `location` (String): Posizione geografica
- `eventDate` (LocalDateTime): Data e ora dell'evento
- `ticketType` (String): Tipo di ticket
- `price` (Double): Prezzo del ticket
- `eventUrl` (String): URL dell'evento
- `backgroundImageUrl` (String): URL dell'immagine di sfondo personalizzata
- `positionX`, `positionY`, `positionZ` (Double): Posizione 3D (default: 0.0)
- `rotationX`, `rotationY`, `rotationZ` (Double): Rotazione 3D in radianti (default: 0.0)

**Response:**
- 201 Created: Ticket creato con successo
- 400 Bad Request: Errore di validazione
- 500 Internal Server Error: Errore del server

**Example:**
```bash
POST /api/tickets?userId=user1
Content-Type: application/json

{
  "eventName": "Tomorrowland 2024",
  "venue": "Parco della Musica",
  "price": 150.00
}
```

---

### PUT /api/tickets/{id}
Aggiorna completamente un ticket esistente.

**Path Parameters:**
- `id` (Long): ID del ticket

**Request Body:**
Stesso formato del POST, ma tutti i campi sono opzionali (solo quelli forniti vengono aggiornati).

**Response:**
- 200 OK: Ticket aggiornato
- 404 Not Found: Ticket non trovato
- 400 Bad Request: Errore di validazione
- 500 Internal Server Error: Errore del server

**Example:**
```bash
PUT /api/tickets/1
Content-Type: application/json

{
  "eventName": "Tomorrowland 2024 Updated",
  "price": 200.00,
  "positionX": 5.0,
  "positionY": 3.0,
  "positionZ": 1.0
}
```

---

### PATCH /api/tickets/{id}
Aggiorna parzialmente un ticket esistente (solo i campi forniti).

**Path Parameters:**
- `id` (Long): ID del ticket

**Request Body:**
```json
{
  "eventName": "New Event Name",
  "positionX": 5.0,
  "rotationY": 1.57
}
```

**Response:**
- 200 OK: Ticket aggiornato
- 404 Not Found: Ticket non trovato
- 400 Bad Request: Errore di validazione
- 500 Internal Server Error: Errore del server

**Example:**
```bash
PATCH /api/tickets/1
Content-Type: application/json

{
  "positionX": 5.0,
  "positionY": 3.0
}
```

---

### DELETE /api/tickets/{id}
Elimina un ticket.

**Path Parameters:**
- `id` (Long): ID del ticket

**Response:**
- 204 No Content: Ticket eliminato con successo
- 400 Bad Request: Errore di validazione
- 500 Internal Server Error: Errore del server

**Example:**
```bash
DELETE /api/tickets/1
```

---

### GET /api/tickets/{id}/exists
Verifica se un ticket esiste.

**Path Parameters:**
- `id` (Long): ID del ticket

**Response:**
- 200 OK: `{"exists": true}` o `{"exists": false}`
- 500 Internal Server Error: Errore del server

**Example:**
```bash
GET /api/tickets/1/exists
```

---

## Modello Ticket

```java
{
  "id": Long,
  "userId": String,
  "eventName": String (required),
  "eventUrl": String,
  "venue": String,
  "eventDate": LocalDateTime,
  "location": String,
  "ticketType": String,
  "price": Double,
  "purchaseDate": LocalDateTime,
  "qrCode": String,
  "isUsed": Boolean,
  "positionX": Double,
  "positionY": Double,
  "positionZ": Double,
  "rotationX": Double,
  "rotationY": Double,
  "rotationZ": Double,
  "backgroundImageUrl": String
}
```

## Validazioni

- `eventName`: Obbligatorio, non può essere vuoto
- `userId`: Obbligatorio per la creazione
- `price`: Se fornito, deve essere >= 0
- `positionX`, `positionY`, `positionZ`: Valori numerici (default: 0.0)
- `rotationX`, `rotationY`, `rotationZ`: Valori in radianti (default: 0.0)

## Gestione Errori

Tutti gli endpoint restituiscono errori nel formato:
```json
{
  "error": "Messaggio di errore"
}
```

Gli errori comuni:
- **400 Bad Request**: Dati di input non validi
- **404 Not Found**: Ticket non trovato
- **500 Internal Server Error**: Errore interno del server

