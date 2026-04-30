# HerbVeda - AI Agent Technical Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Quick Start](#quick-start)
3. [Project Structure](#project-structure)
4. [Technical Stack](#technical-stack)
5. [Critical Commands](#critical-commands)
6. [API Routes](#api-routes)
7. [AI Integration](#ai-integration)
   - [Google Gemini API](#google-gemini-api)
   - [Ollama Local Model](#ollama-local-model)
   - [Prompt Engineering](#prompt-engineering)
8. [Database Schema](#database-schema)
9. [Frontend Architecture](#frontend-architecture)
10. [Backend Architecture](#backend-architecture)
11. [Important Constraints](#important-constraints)
12. [Testing](#testing)
13. [Environment Variables](#environment-variables)
14. [Features](#features)

---

## Project Overview

**HerbalVeda** is an AI-Powered Herbal Recommendation System that bridges traditional Ayurvedic wisdom with modern technology. It provides:

- Comprehensive herbal plant database
- AI-powered chatbot ("AskVeda") for personalized consultations
- Dual-function search (by name or ailment)
- Dynamic category filtering (Culinary, Medicinal, Aromatic)
- Nearby nursery locator using MapMyIndia
- Dual AI model support (Google Gemini + Ollama local)

---

## Quick Start

```bash
# Terminal 1: Start backend (runs on port 5000)
cd Server && npm run dev

# Terminal 2: Start frontend (runs on port 5173/5174)
cd Client && npm run dev
```

---

## Project Structure

```
HerbVeda/
├── Client/                    # React + Vite SPA (ES modules)
│   ├── src/
│   │   ├── components/      # React components
│   │   │   ├── AskVedaChat.jsx    # AI chatbot UI
│   │   │   ├── SettingsModal.jsx   # Model selection settings
│   │   │   ├── Sidebar.jsx        # Navigation sidebar
│   │   │   ├── Navbar.jsx        # Top navigation
│   │   │   ├── PlantCard.jsx     # Plant display card
│   │   │   ├── NurseryMap.jsx    # Leaflet map
│   │   │   └── ...
│   │   ├── pages/             # Page components
│   │   │   ├── HomePage.jsx
│   │   │   ├── CategoryPage.jsx
│   │   │   ├── PlantDetailPage.jsx
│   │   │   ├── SearchResultsPage.jsx
│   │   │   ├── NearbyNurseries.jsx
│   │   │   └── LoginPage.jsx
│   │   ├── context/           # React context
│   │   │   └── AuthContext.jsx   # Firebase auth
│   │   ├── lib/              # Utilities
│   │   │   ├── api.js        # API client
│   │   │   ├── app-state.js  # App state
│   │   │   └── ui-content.js # UI content
│   │   └── firebase.js       # Firebase config
│   ├── package.json          # ES modules (type: "module")
│   └── vite.config.js
│
├── Server/                   # Express + Node.js (CommonJS)
│   ├── index.js            # Main server (368 lines)
│   ├── models/
│   │   └── plant.model.js # Mongoose schema
│   ├── utils/
│   │   └── server-helpers.js # AI prompt builder, utilities
│   ├── test/
│   │   └── server-helpers.test.js
│   └── package.json        # CommonJS (no type field)
│
├── report/                   # Project report
│   └── index.html         # paged.js HTML report
│
└── AGENTS.md               # This file
```

---

## Technical Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.1.1 | UI Framework |
| Vite | 7.1.14 | Bundler (via rolldown-vite override) |
| Tailwind CSS | 3.3.3 | Styling |
| React Router DOM | 7.9.4 | Routing |
| Firebase | 12.7.0 | Authentication |
| Leaflet + React-Leaflet | 1.9.4 / 5.0.0 | Maps |
| Lucide React | 0.545.0 | Icons |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18+ | Runtime |
| Express | 5.1.0 | Web Framework |
| Mongoose | 8.19.1 | MongoDB ODM |
| @google/generative-ai | 0.24.1 | Gemini SDK |
| dotenv | 17.2.3 | Environment config |
| cors | 2.8.5 | CORS middleware |
| nodemon | 3.1.10 | Dev auto-reload |

### Database
| Technology | Purpose |
|------------|---------|
| MongoDB Atlas (M0 Free) | Cloud NoSQL database |

---

## Critical Commands

```bash
# === SERVER ===
cd Server

npm run dev      # Start Express server on port 5000 with nodemon
npm test         # Run server-helpers.test.js (no jest/mocha)

# === CLIENT ===
cd Client

npm run dev     # Start Vite dev server on port 5173/5174
npm run build    # Production build
npm run lint     # ESLint check
npm run preview # Preview production build
```

---

## API Routes

All routes defined in `Server/index.js`:

### Plant Routes
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| GET | `/api/plants` | Get all plants |
| GET | `/api/plants/search?q=` | Search by name/category/ailment |
| GET | `/api/plants/:id` | Get single plant by ID |

### AI Routes
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/ai-search` | `{query, model, geminiApiKey, ollamaModel}` | AI semantic search |
| POST | `/api/askveda` | `{question, model, geminiApiKey}` | Gemini/Ollama chatbot |

### Nursery Routes
| Method | Endpoint | Query | Description |
|--------|----------|-------|-------------|
| GET | `/api/nurseries` | `lat, lon` | Find nearby nurseries |
| GET | `/api/place-details` | `eloc` | Get nursery details |

---

## AI Integration

### Google Gemini API

**Configuration** (`Server/index.js:31-33`):
```javascript
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const aiModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
```

**Features Used:**
- Text generation for chatbot responses
- Semantic query expansion
- JSON parsing for structured outputs

### Ollama Local Model

**Configuration** (`Server/index.js:35-71`):
```javascript
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || '';
const OLLAMA_TIMEOUT = 60000; // 60 seconds

async function generateWithOllama(prompt, modelName) {
  const model = modelName || 'llama3';
  const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: model,
      prompt: prompt,
      stream: false
    })
  });
  const data = await response.json();
  return data.response;
}
```

**Default Models:**
- Default: `nemotron-3-nano:4b`
- Alternative: `llama3`, `mistral`, etc.

### Prompt Engineering

**AskVeda System Prompt** (`Server/utils/server-helpers.js:30-38`):
```javascript
function buildAskVedaPrompt({ question, contextData }) {
  return [
    'You are "AskVeda", an Ayurvedic guide for HerbVeda.',
    'Use the provided herb database context when relevant, stay practical, and avoid exaggerated medical claims.',
    `Context from DB:\n${contextData}`,
    `User Question: ${question}`,
    'Answer in a warm, concise tone and always include this exact disclaimer at the end: "Consult a doctor before starting treatment."',
  ].join('\n\n');
}
```

**Rules Enforced:**
- 50-word limit for illness queries
- 1-2 sentences for greetings
- No medical diagnoses
- Mandatory disclaimer
- Professional but warm tone

**AI Search Prompt** (`Server/index.js:161-173`):
```javascript
const searchPrompt = `
You are a plant search assistant. Given the user's query, find matching plants.
User query: "${query}"

Available plants:
${plantList.map(p => `- ${p.name} (${p.nickname}): ${p.category} | helps: ${p.ailments}`).join('\n')}

Instructions:
1. If query mentions symptoms (fever, cold, cough, headache, etc.), find plants that help
2. Recognize common nicknames (tulsi=holy basil)
3. Return matching plant names as a comma-separated list
4. Return at most 5 matches, or "NONE" if no good match
`.trim();
```

---

## Database Schema

**Plant Model** (`Server/models/plant.model.js`):

```javascript
const plantSchema = new mongoose.Schema({
    name: { type: String, required: true },
    scientificName: { type: String, required: true },
    family: { type: String },
    description: { type: String, required: true },
    howToUse: { type: String, default: "Information coming soon." },
    benefits: { type: String, default: "Information coming soon." },
    precautions: { type: String, default: "Consult a specialist before use." },
    imageUrl: { type: String },
    category: {
        type: String,
        required: true,
        enum: ['Culinary', 'Medicinal', 'Aromatic']
    }
}, { timestamps: true });
```

**Fields:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | String | Yes | Common name |
| scientificName | String | Yes | Botanical name |
| family | String | No | Plant family |
| description | String | Yes | Detailed description |
| category | Enum | Yes | Culinary, Medicinal, Aromatic |
| benefits | String | No | Health benefits |
| howToUse | String | No | Usage instructions |
| precautions | String | No | Safety warnings |
| imageUrl | String | No | Image URL |

---

## Frontend Architecture

### Key Components

| Component | File | Purpose |
|-----------|------|---------|
| AskVedaChat | `AskVedaChat.jsx` | AI chatbot interface |
| SettingsModal | `SettingsModal.jsx` | Model selection UI |
| Sidebar | `Sidebar.jsx` | Navigation |
| Navbar | `Navbar.jsx` | Top bar |
| PlantCard | `PlantCard.jsx` | Plant display |
| NurseryMap | `NurseryMap.jsx` | Leaflet map |
| AuthContext | `AuthContext.jsx` | Firebase auth state |

### API Client (`Client/src/lib/api.js`)

```javascript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export async function fetchJson(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;
  if (!response.ok) throw new Error(data?.message || `Request failed`);
  return data;
}
```

### Model Selection

Users can choose between:
- **Gemini API** (cloud-based, requires API key)
- **Ollama** (local, requires running Ollama server)

**Storage:**
- Model preference: `localStorage.setItem('herbveda.model', 'gemini' | 'ollama')`
- Custom API key: `localStorage.setItem('herbveda.geminiKey', 'your-key')`

---

## Backend Architecture

### Server Entry Point (`Server/index.js`)

**Port:** 5000

**Middleware:**
```javascript
app.use(express.json());  // Parse JSON bodies
app.use(cors());          // Enable CORS
```

### Error Handling Pattern

```javascript
// Example route pattern
app.get('/api/plants/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid ID format' });
    }
    const plant = await Plant.findById(id);
    if (!plant) return res.status(404).json({ message: 'Plant not found' });
    res.status(200).json(plant);
  } catch (error) {
    console.error("ID Route Error:", error.message);
    res.status(500).json({ message: 'Server Error' });
  }
});
```

---

## Important Constraints

### Module System Mismatch
- **Server**: CommonJS (`require`, `.js` files)
- **Client**: ES modules (`import`, `.jsx` files, `type: "module"`)
- **Do NOT add `type: "module"` to Server files**

### Client Build Oddity
```json
// Client/package.json
"overrides": {
  "vite": "npm:rolldown-vite@7.1.14"
}
```
Normal `vite` package will fail - uses rolldown-vite override.

### API Keys (NOT in .env!)
- Server/index.js has hardcoded MongoDB URL
- Requires keys from environment variables:
  - `GEMINI_API_KEY`
  - `MAPMYINDIA_API_KEY`
  - `OLLAMA_BASE_URL` (default: `http://localhost:11434`)
  - `OLLAMA_MODEL` (default: empty)
- Client can set Gemini API key via Settings modal (stored in localStorage)

---

## Testing

### Server Tests
```bash
cd Server && npm test
```
Runs `Server/test/server-helpers.test.js` directly with Node (no jest/mocha).

**Test Coverage:**
- `buildAskVedaPrompt()` - Prompt generation
- `normalizeImageUrl()` - URL validation
- `extractSemanticTerms()` - Query expansion

### Client Tests
Tests exist in `Client/test/` but no npm test script defined.

---

## Environment Variables

### Server (process.env)
| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 5000 | Server port |
| GEMINI_API_KEY | - | Google Gemini API key |
| MAPMYINDIA_API_KEY | - | MapMyIndia API key |
| OLLAMA_BASE_URL | http://localhost:11434 | Ollama server URL |
| OLLAMA_MODEL | - | Default Ollama model |

### Client (import.meta.env)
| Variable | Default | Description |
|----------|---------|-------------|
| VITE_API_BASE_URL | (empty) | Backend URL |

---

## Features

### Implemented Features

1. **Plant Database**
   - MongoDB-backed plant collection
   - Search by name, category, or ailment
   - Detailed plant profiles

2. **AskVeda Chatbot**
   - Gemini API integration
   - Ollama local model support
   - Context-aware responses
   - Safety disclaimers

3. **AI Search**
   - Semantic plant matching
   - Symptom-to-herb mapping
   - Nickname recognition (e.g., tulsi = holy basil)

4. **Category Filtering**
   - Culinary herbs
   - Medicinal herbs
   - Aromatic herbs

5. **Nursery Locator**
   - MapMyIndia API integration
   - Nearby nursery search
   - Place details

6. **Authentication**
   - Firebase Auth
   - Protected routes

7. **Settings Modal**
   - Model selection (Gemini/Ollama)
   - Custom API key input
   - About section with contributors

### Contributors
- Vansh Sharma (2201921520178)
- Tanish Agarwal (2201921520165)
- Tanish Giri (2201921520166)
- Vasu Tyagi (2201921520180)

### Supervisor
MS. NIDHI KATARIA CHAWLA
Assistant Professor, Department of CSE-AI
G.L. Bajaj Institute of Technology & Management