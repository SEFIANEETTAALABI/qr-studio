# QR Studio

## Overview
QR Studio is a full‑stack application that lets users **generate** and **customise** QR codes. The backend is built with **Spring Boot** (Java) and exposes a REST API for QR code generation. The frontend is a **React** (Vite) single‑page app that provides a friendly UI for creating QR codes, selecting error correction levels, colours, logos, and more.

---

## Features
- Generate QR codes on the fly (PNG image output)
- Support for different QR types (URL, Wi‑Fi, vCard, etc.)
- Customisable size, colour, error correction, and embedded logo
- Simple health‑check endpoint
- Docker ready (optional)

---

## Tech Stack
| Layer | Technology |
|-------|------------|
| Backend | Java 21, Spring Boot 3, Maven, ZXing (QR generation) |
| Frontend | React 18, Vite, TypeScript, Axios |
| Build & Dev | Maven, npm, Docker |

---

## Repository Structure
```
qr-studio/
├─ backend/                # Spring Boot API
│   ├─ src/main/java/...   # Java source code
│   └─ pom.xml             # Maven build file
├─ frontend/               # React UI
│   ├─ src/                # React components & pages
│   ├─ vite.config.ts      # Vite configuration
│   └─ package.json        # npm dependencies
├─ README.md               # This file
└─ .gitignore
```

---

## Getting Started
### Prerequisites
- **Java 21** (or newer) and Maven 3.9+
- **Node.js 20** (or newer) and npm
- (Optional) Docker if you want containerised deployment

### Backend Setup
```bash
# Clone the repo (if not already)
git clone <repo-url>
cd qr-studio/backend

# Build the project
mvn clean package

# Run the application
mvn spring-boot:run
```
The API will be available at `http://localhost:8080/api/qr`.

### Frontend Setup
```bash
cd ../frontend
npm install
npm run dev   # Vite dev server, usually http://localhost:5173
```
The UI talks to the backend at `http://localhost:8080` (adjust proxy settings in `vite.config.ts` if needed).

---

## API Reference
### Generate QR Code
```
POST /api/qr/generate
Content-Type: application/json

{
  "type": "URL",               // QR type (URL, WIFI, VCARD, ...)
  "data": "https://example.com",
  "size": 300,                  // pixel size of the PNG
  "foregroundColor": "#000000",
  "backgroundColor": "#FFFFFF",
  "errorCorrection": "M",      // L, M, Q, H
  "logoUrl": "https://..."    // optional logo image URL
}
```
**Response** – `image/png` binary of the generated QR code.

### Health Check
```
GET /api/qr/health
```
Returns `{ "status": "UP" }` when the service is running.

---

## Running with Docker (optional)
```bash
# Build backend image
cd backend
mvn spring-boot:build-image -DskipTests

# Build frontend image
cd ../frontend
docker build -t qr-studio-frontend .

# Run containers (example using docker‑compose)
# Create a docker-compose.yml with the two services and then:
 docker-compose up -d
```

---

## Testing
### Backend
```bash
mvn test          # Runs unit & integration tests
```
### Frontend
```bash
npm run test      # Uses Vitest/Jest
```

---

## Contributing
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/awesome-feature`)
3. Make your changes and ensure all tests pass
4. Open a Pull Request with a clear description

Please follow the existing code style and write unit tests for new functionality.

---

## License
This project is licensed under the MIT License – see the `LICENSE` file for details.

---

## Contact
Maintainer: **Sefi Anetta Alabi**

---

*Generated with Claude Code*
