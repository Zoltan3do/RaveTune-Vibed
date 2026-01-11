# RaveTune - Monitoraggio Eventi Techno/Rave in Tempo Reale

App per monitorare parole chiave su siti web selezionati in tempo reale, focalizzata su eventi techno e rave.

## 🎯 Funzionalità

- ✅ **Monitoraggio Real-time**: Tracciamento parole chiave su siti web personalizzati
- ✅ **Notifiche Istantanee**: WebSocket per notifiche in tempo reale
- ✅ **Dashboard Interattiva**: Panoramica completa del monitoraggio
- ✅ **Visualizzazione 3D**: Collezione ticket visualizzabile in 3D con Three.js
- ✅ **Gestione Siti**: Aggiungi e monitora siti web personalizzati
- ✅ **Filtri Avanzati**: Ricerca e filtraggio dei match trovati
- ✅ **Design Responsive**: Interfaccia minimal e ottimizzata per mobile

## 🛠️ Stack Tecnologico

### Backend
- **Spring Boot 3.2.0** - Framework Java
- **PostgreSQL/H2** - Database
- **Jsoup** - Web Scraping
- **WebSocket (STOMP)** - Notifiche real-time
- **Spring Data JPA** - Persistenza dati

### Frontend
- **React 18** + **TypeScript** - UI Framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Three.js** + **React Three Fiber** - Visualizzazione 3D
- **Axios** - HTTP Client
- **SockJS + STOMP** - WebSocket Client

## 📁 Struttura Progetto

```
RaveTune/
├── backend/              # Spring Boot application
│   ├── src/
│   │   └── main/
│   │       ├── java/com/ravetune/
│   │       │   ├── config/      # Configurazioni
│   │       │   ├── controller/   # REST Controllers
│   │       │   ├── model/        # Entity JPA
│   │       │   ├── repository/   # Data Access
│   │       │   └── service/      # Business Logic
│   │       └── resources/
│   │           └── application.yml
│   └── pom.xml
├── frontend/             # React application
│   ├── src/
│   │   ├── components/   # Componenti React
│   │   ├── pages/        # Pagine dell'app
│   │   ├── services/     # API e WebSocket
│   │   └── App.tsx
│   └── package.json
└── README.md
```

## 🚀 Setup e Installazione

### Prerequisiti
- Java 17+
- Node.js 18+
- ~~PostgreSQL~~ **NON necessario!** (H2 incluso per sviluppo)

### ⚡ Setup Veloce (Nessuna Configurazione!)

Il progetto usa **H2** (database in-memory) di default. **NON serve installare database!** (momentaneamente)

#### Backend
```bash
cd backend
./mvnw spring-boot:run
# oppure su Windows
mvnw.cmd spring-boot:run
```
Il backend sarà su `http://localhost:8080`

#### Frontend
```bash
cd frontend
npm install
npm run dev
```
Il frontend sarà su `http://localhost:5173`

**Fatto!** 🎉 Vedi `SETUP.md` per dettagli e opzioni avanzate.

## 📖 Utilizzo

1. **Aggiungi Siti**: Vai su "Siti" e aggiungi i siti web da monitorare
2. **Crea Keywords**: Vai su "Keywords" e crea le parole chiave da cercare
3. **Collega Siti a Keywords**: Assegna i siti alle keywords che vuoi monitorare
4. **Visualizza Match**: I risultati appaiono in tempo reale nella pagina "Match"
5. **Ticket 3D**: Aggiungi ticket e visualizzali in 3D nella pagina "Ticket 3D"

## ⚙️ Configurazione

### Backend (`application.yml`)
```yaml
crawler:
  default-interval-seconds: 60    # Intervallo di crawling
  max-concurrent-requests: 5      # Richieste concorrenti
  request-delay-ms: 1000          # Delay tra richieste
  timeout-ms: 10000               # Timeout richieste
```

### Frontend
Modifica `vite.config.ts` per cambiare la porta o il proxy API.

## 🔧 Sviluppo

### Aggiungere nuove funzionalità

1. **Backend**: Aggiungi controller, service e repository seguendo il pattern esistente
2. **Frontend**: Crea nuovi componenti in `src/components` e pagine in `src/pages`

### Testing

```bash
# Backend
cd backend
./mvnw test

# Frontend
cd frontend
npm run test
```

## 📦 Build per Produzione

### Backend
```bash
cd backend
./mvnw clean package
java -jar target/ravetune-backend-1.0.0.jar
```

### Frontend
```bash
cd frontend
npm run build
# I file saranno in frontend/dist/
```

## 🎨 Design

Il design è minimal e moderno con:
- Palette colori scura (dark theme)
- Accenti blu/cyan per elementi interattivi
- Animazioni fluide e transizioni
- Layout responsive per mobile/tablet/desktop
- Visualizzazione 3D ottimizzata per performance

## 🔒 Sicurezza

- CORS configurato per sviluppo
- Validazione input lato backend
- Rate limiting per crawling (configurabile)
- Rispetto robots.txt e termini di servizio

## 📝 Note

- Il sistema di crawling rispetta i rate limits per evitare sovraccarichi
- Le notifiche real-time funzionano via WebSocket
- Il database H2 è usato per sviluppo, PostgreSQL per produzione
- La visualizzazione 3D richiede browser moderni con supporto WebGL

## 🤝 Contribuire

1. Fork il progetto
2. Crea un branch per la feature (`git checkout -b feature/AmazingFeature`)
3. Commit le modifiche (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Apri una Pull Request

## 📄 Licenza

Questo progetto è rilasciato sotto licenza MIT.

## 🙏 Ringraziamenti

Basato sulla conversazione originale che ha ispirato questo progetto per il monitoraggio di eventi techno e rave.
