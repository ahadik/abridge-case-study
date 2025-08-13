const express = require('express');
const cors = require('cors');
const multer = require('multer');
const OpenAI = require('openai');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/plain' || file.mimetype === 'application/json') {
      cb(null, true);
    } else {
      cb(new Error('Only text and JSON files are allowed'), false);
    }
  }
});

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Clinical Decision Tools prompt
const CLINICAL_TOOLS_PROMPT = `You are a medical AI assistant analyzing a doctor-patient conversation transcript. Your task is to identify if any Clinical Decision Tools (CDTs) were used and extract the relevant information.

Common Clinical Decision Tools include:
- HEART Score (History, ECG, Age, Risk factors, Troponin)
- PECARN (Pediatric Emergency Care Applied Research Network)
- Wells Score for DVT/PE
- CURB-65 for pneumonia
- CHADS2 for atrial fibrillation
- TIMI Score for ACS

For each identified CDT, provide:
1. The name of the tool
2. Each individual component/score with the extracted value from the conversation
3. The final calculated score
4. Evidence from the transcript supporting each component

If no CDTs are found, respond with "No Clinical Decision Tools identified."

Respond in JSON format:
{
  "tools_found": true/false,
  "tools": [
    {
      "name": "HEART Score",
      "components": [
        {
          "component": "History",
          "value": "suspicious",
          "score": 2,
          "evidence": "Patient reports chest pain that is worse with exertion"
        }
      ],
      "total_score": 6,
      "risk_category": "moderate"
    }
  ]
}`;

// Routes
app.post('/api/analyze-transcript', upload.single('transcript'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    // Convert file buffer to string
    const transcriptText = req.file.buffer.toString('utf-8');
    
    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: CLINICAL_TOOLS_PROMPT
        },
        {
          role: "user",
          content: `Please analyze this medical transcript for Clinical Decision Tools:\n\n${transcriptText}`
        }
      ],
      temperature: 0.1,
      max_tokens: 2000
    });

    const analysis = completion.choices[0].message.content;
    
    // Try to parse the JSON response
    try {
      const parsedAnalysis = JSON.parse(analysis);
      res.json(parsedAnalysis);
    } catch (parseError) {
      // If parsing fails, return the raw text
      res.json({
        tools_found: false,
        raw_analysis: analysis,
        parse_error: "Could not parse OpenAI response as JSON"
      });
    }

  } catch (error) {
    console.error('Error analyzing transcript:', error);
    res.status(500).json({ 
      error: 'Error analyzing transcript',
      details: error.message 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
