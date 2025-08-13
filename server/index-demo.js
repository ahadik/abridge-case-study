const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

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

// Demo Clinical Decision Tools data
const DEMO_RESULTS = {
  tools_found: true,
  tools: [
    {
      name: "HEART Score",
      components: [
        {
          component: "History",
          value: "highly suspicious",
          score: 2,
          evidence: "Patient reports chest pain that is worse with exertion and radiates to left arm"
        },
        {
          component: "ECG",
          value: "significant",
          score: 2,
          evidence: "ECG shows ST-segment changes"
        },
        {
          component: "Age",
          value: "58 years",
          score: 1,
          evidence: "Patient is 58 years old"
        },
        {
          component: "Risk factors",
          value: "multiple",
          score: 2,
          evidence: "High blood pressure, high cholesterol, family history, smoking history"
        },
        {
          component: "Troponin",
          value: "pending",
          score: 0,
          evidence: "Troponin results not yet available"
        }
      ],
      total_score: 7,
      risk_category: "high"
    }
  ]
};

// Routes
app.post('/api/analyze-transcript', upload.single('transcript'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Return demo results
    res.json(DEMO_RESULTS);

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
  console.log(`Demo server running on port ${PORT}`);
  console.log(`This is a demo version - no OpenAI API key required`);
  console.log(`Upload a transcript file to see sample results`);
});
