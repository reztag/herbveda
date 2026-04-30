require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const Plant = require('./models/plant.model');

const app = express();
app.use(express.json());
app.use(cors());

const PORT = 5000;
const MONGO_URL = "mongodb+srv://vasukelwin911_db_user:131422Vt@cluster0.mdxwwky.mongodb.net/HerbVeda?retryWrites=true&w=majority&appName=Cluster0";

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || '';
const MAPMYINDIA_API_KEY = process.env.MAPMYINDIA_API_KEY || '';

// --- DATABASE CONNECTION ---
mongoose.connect(MONGO_URL)
  .then(() => {
    console.log('Successfully connected to mongoDB!');
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB', err);
  });

// --- AI INITIALIZATION (Gemini) ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const aiModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// --- OLLAMA CLIENT ---
const OLLAMA_TIMEOUT = 60000; // 60 second timeout

async function generateWithOllama(prompt, modelName) {
  const model = modelName || 'llama3';
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), OLLAMA_TIMEOUT);

  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: model,
        prompt: prompt,
        stream: false
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Ollama error: ${response.status}`);
    }

    const data = await response.json();
    return data.response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('Ollama request timed out');
    }
    throw error;
  }
}

// --- ROUTES ---

// Health Check
app.get('/', (req, res) => {
  res.send('Hello from the Herbal Garden API!');
});

/** * 1. SEARCH ROUTE (Specific path first)
 * Matches: /api/plants/search?query=tulsi
 */
app.get('/api/plants/search', async (req, res) => {
  try {
    const { query } = req.query; 
    
    if (!query) {
      return res.status(200).json([]); 
    }

    const plants = await Plant.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { category: { $regex: query, $options: 'i' } },
        { ailments: { $regex: query, $options: 'i' } }
      ]
    });

    res.status(200).json(plants);
  } catch (error) {
    console.error("Search Route Error:", error.message);
    res.status(500).json({ message: 'Server Error during search' });
  }
});

/** * 2. GET ALL PLANTS
 * Matches: /api/plants
 */
app.get('/api/plants', async (req, res) => {
  try {
    const plants = await Plant.find();
    res.status(200).json(plants);
  } catch (error) {
    console.error("Fetch All Error:", error.message);
    res.status(500).json({ message: 'Error fetching all plants' });
  }
});

/** * 3. GET BY ID (Dynamic parameter last)
 * Matches: /api/plants/65f...
 */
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

/** * 4b. AI SEARCH (Smart plant search with nicknames & symptoms)
 */
app.post('/api/ai-search', async (req, res) => {
  try {
    const { query, model, geminiApiKey, ollamaModel } = req.body;

    if (!query) {
      return res.status(400).json({ message: "Query is required" });
    }

    // Get all plants
    const allPlants = await Plant.find({}).limit(100);
    
    const plantList = allPlants.map(p => ({
      name: p.name,
      nickname: p.nickname || '',
      category: p.category,
      ailments: p.ailments || '',
      benefits: p.benefits || ''
    }));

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

    let matches;

    if (model === 'ollama') {
      if (!ollamaModel) {
        return res.status(400).json({ message: "Please select an Ollama model in Settings" });
      }
      try {
        const resultModel = ollamaModel;
        const result = await generateWithOllama(searchPrompt, resultModel);
        matches = result;
      } catch (ollamaError) {
        console.error("Ollama Error:", ollamaError.message);
        return res.status(503).json({ message: "Ollama timed out or is not running. Try again or use Gemini." });
      }
    } else {
      let geminiToUse = genAI;
      if (geminiApiKey) {
        geminiToUse = new GoogleGenerativeAI(geminiApiKey);
      }
      const modelToUse = geminiToUse.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await modelToUse.generateContent(searchPrompt);
      matches = result.response.text();
    }

    // Parse AI response
    let searchResults = [];
    if (matches && !matches.includes('NONE')) {
      const plantNames = matches.split(',').map(n => n.trim());
      for (const name of plantNames) {
        const matchedPlant = allPlants.find(p => 
          p.name.toLowerCase().includes(name.toLowerCase()) ||
          name.toLowerCase().includes(p.name.toLowerCase())
        );
        if (matchedPlant && searchResults.length < 5) {
          searchResults.push(matchedPlant);
        }
      }
    }

    // Fallback
    if (searchResults.length === 0) {
      searchResults = allPlants.filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.nickname?.toLowerCase().includes(query.toLowerCase()) ||
        p.ailments?.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5);
    }

    res.json({ results: searchResults, aiHint: matches });

  } catch (error) {
    console.error("AI Search Error:", error);
    res.status(500).json({ message: "Search failed" });
  }
});

app.post('/api/askveda', async (req, res) => {
  try {
    const { question, model, geminiApiKey } = req.body;

    if (!question) {
      return res.status(400).json({ message: "Question is required" });
    }

    const selectedModel = model || 'gemini';

    // Context Retrieval
    const relevantPlants = await Plant.find({
      $or: [
        { name: { $regex: question, $options: 'i' } },
        { ailments: { $regex: question, $options: 'i' } }
      ]
    }).limit(3);

    let contextData = relevantPlants.length > 0 
      ? relevantPlants.map(p => `- ${p.name}: ${p.medicinalUse}`).join("\n")
      : "No specific herb matches found in DB.";

    const prompt = `
You are HerbVeda, a professional Ayurvedic wellness assistant. You are knowledgeable, precise, and always prioritize user safety.

Rules:
- Keep answers around 50 words when user asks about illness or wants more info about a plant
- For simple greetings or casual questions, be brief (1-2 sentences)
- Never provide medical diagnoses
- Always include disclaimer: "⚠️ Consult a qualified healthcare professional before any treatment"
- Be warm but professional
- If unsure, say so honestly

Context from DB: ${contextData}
User Question: ${question}
`.trim();

    let answer;

    if (selectedModel === 'ollama') {
      const ollamaModel = req.body.ollamaModel || '';
      if (!ollamaModel) {
        return res.status(400).json({ message: "Please select an Ollama model in Settings" });
      }
      try {
        answer = await generateWithOllama(prompt, ollamaModel);
      } catch (ollamaError) {
        console.error("Ollama Error:", ollamaError.message);
        return res.status(503).json({ message: "Ollama is not running. Please start Ollama and try again." });
      }
    } else {
      let geminiToUse = genAI;
      if (geminiApiKey) {
        geminiToUse = new GoogleGenerativeAI(geminiApiKey);
      }
      const modelToUse = geminiToUse.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await modelToUse.generateContent(prompt);
      answer = result.response.text();
    }

    res.json({ answer });

  } catch (error) {
    console.error("AskVeda Error:", error);
    res.status(500).json({ message: "AI is currently unavailable." });
  }
});

/** * 5. NEARBY NURSERIES (MapMyIndia Nearby Search API)
 */
app.get('/api/nurseries', async (req, res) => {
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ message: "Latitude and longitude are required" });
    }

    const url = `https://search.mappls.com/search/places/nearby/json?keywords=nursery;plant;garden;herbal&refLocation=${lat},${lon}&radius=15000&sortBy=dist:asc&access_token=${MAPMYINDIA_API_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data && data.response && data.response.results && data.response.results.length > 0) {
      const nurseries = data.response.results.map((item) => ({
        id: item.eLoc,
        name: item.name,
        address: item.address,
        rating: item.rating || (Math.random() * (4.9 - 4.1) + 4.1).toFixed(1),
        city: item.locality || 'LOCAL AREA',
        lat: item.latitude,
        lng: item.longitude,
        eloc: item.eLoc,
      }));
      res.json(nurseries);
    } else {
      res.json([]);
    }

  } catch (error) {
    console.error("Nurseries Error:", error);
    res.status(500).json({ message: "Failed to fetch nurseries" });
  }
});

/** * 6. PLACE DETAILS (MapMyIndia Place Details API)
 */
app.get('/api/place-details', async (req, res) => {
  try {
    const { eloc } = req.query;

    if (!eloc) {
      return res.status(400).json({ message: "eLoc is required" });
    }

    const url = `https://place.mappls.com/O2O/entity/place-details/${eloc}?access_token=${MAPMYINDIA_API_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data) {
      res.json({
        name: data.name || data.poi,
        address: data.address,
        phone: data.phoneNumber || data.phone || data.mobileNo || null,
        email: data.email || null,
        website: data.website || null,
        openingHours: data.operationTime || data.timing || null,
      });
    } else {
      res.json({});
    }

  } catch (error) {
    console.error("Place Details Error:", error);
    res.status(500).json({ message: "Failed to fetch place details" });
  }
});