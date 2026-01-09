# 🚀 Guida Setup Rapida - RaveTune

## ✅ Setup Veloce (Nessuna Configurazione Database!)

Il progetto è configurato per usare **H2** (database in-memory) di default. **NON serve installare o configurare nessun database!**

### 1️⃣ Backend

```bash
cd backend
./mvnw spring-boot:run
```

Su Windows:
```bash
cd backend
mvnw.cmd spring-boot:run
```

Il backend partirà su `http://localhost:8080`

**Nota**: H2 crea automaticamente il database in memoria. I dati vengono persi quando spegni il server (normale per sviluppo).

### 2️⃣ Frontend

Apri un **nuovo terminale**:

```bash
cd frontend
npm install
npm run dev
```

Il frontend sarà disponibile su `http://localhost:5173`

## 🎉 Fatto!

Ora puoi:
- Aprire `http://localhost:5173` nel browser
- Aggiungere siti e keywords
- Iniziare a monitorare!

---

## 📊 Opzione: Usare PostgreSQL (Avanzato)

Se vuoi usare PostgreSQL invece di H2 (per persistenza dei dati):

### 1. Installa PostgreSQL
- Windows: https://www.postgresql.org/download/windows/
- Mac: `brew install postgresql`
- Linux: `sudo apt-get install postgresql`

### 2. Crea il database
```bash
createdb ravetune
# oppure via psql:
psql -U postgres
CREATE DATABASE ravetune;
```

### 3. Modifica `backend/src/main/resources/application.yml`

Sostituisci la sezione `datasource` con:
```yaml
datasource:
  url: jdbc:postgresql://localhost:5432/ravetune
  username: postgres
  password: postgres  # Cambia con la tua password
  driver-class-name: org.postgresql.Driver
```

E cambia il dialect:
```yaml
jpa:
  properties:
    hibernate:
      dialect: org.hibernate.dialect.PostgreSQLDialect
```

### 4. Riavvia il backend

---

## 🔍 Verificare che tutto funzioni

1. **Backend**: Vai su `http://localhost:8080/h2-console`
   - JDBC URL: `jdbc:h2:mem:ravetune`
   - Username: `sa`
   - Password: (lasciare vuoto)
   - Click "Connect" per vedere il database

2. **Frontend**: Apri `http://localhost:5173`
   - Dovresti vedere la dashboard
   - Prova ad aggiungere un sito e una keyword

---

## ❓ Problemi Comuni

### Porta 8080 già in uso
```bash
# Cambia porta in application.yml:
server:
  port: 8081
```

### Porta 5173 già in uso
```bash
# Vite userà automaticamente la prossima porta disponibile
# oppure modifica vite.config.ts
```

### Errori di compilazione backend
```bash
cd backend
./mvnw clean install
```

### Errori npm frontend
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

## 📝 Note

- **H2** è perfetto per sviluppo: veloce, zero configurazione
- I dati in H2 vengono persi quando spegni il server
- Per produzione, usa PostgreSQL per persistenza permanente
- La console H2 è disponibile su `/h2-console` per debug


