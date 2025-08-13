# Clinical Decision Tools Analyzer

A web application that analyzes medical transcripts to identify and extract Clinical Decision Tools (CDTs) using OpenAI's GPT-4. The app can detect tools like HEART Score, PECARN, Wells Score, and more, extracting individual component scores and evidence from the conversation.

## Features

- **File Upload**: Drag and drop or click to upload transcript files (.txt or .json)
- **AI Analysis**: Uses OpenAI GPT-4 to intelligently analyze medical conversations
- **CDT Detection**: Identifies common Clinical Decision Tools:
  - HEART Score (History, ECG, Age, Risk factors, Troponin)
  - PECARN (Pediatric Emergency Care Applied Research Network)
  - Wells Score for DVT/PE
  - CURB-65 for pneumonia
  - CHADS2 for atrial fibrillation
  - TIMI Score for ACS
- **Evidence Extraction**: Shows supporting evidence from the transcript for each component
- **Score Calculation**: Displays individual component scores and final calculated scores
- **Risk Assessment**: Categorizes risk levels (low, moderate, high)
- **Modern UI**: Beautiful, responsive interface with drag-and-drop functionality

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- OpenAI API key

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Install server dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
# OpenAI API Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Server Configuration (optional)
PORT=5000
```

**Important**: You need to obtain an OpenAI API key from [OpenAI's platform](https://platform.openai.com/api-keys).

### 3. Run the Application

```bash
# Run both server and client in development mode
npm run dev

# Or run them separately:
# Terminal 1 - Server
npm run server

# Terminal 2 - Client
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage

1. **Upload Transcript**: Drag and drop a transcript file or click to browse
2. **Analyze**: Click "Analyze Transcript" to process the file
3. **View Results**: See identified Clinical Decision Tools with:
   - Individual component scores
   - Supporting evidence from the transcript
   - Final calculated scores
   - Risk categorization

## File Format Support

- **Text files (.txt)**: Plain text transcripts
- **JSON files (.json)**: Structured transcript data

## API Endpoints

- `POST /api/analyze-transcript`: Upload and analyze transcript files
- `GET /api/health`: Health check endpoint

## Project Structure

```
├── server/
│   └── index.js          # Express server with OpenAI integration
├── client/
│   ├── public/
│   │   └── index.html    # Main HTML file
│   ├── src/
│   │   ├── App.js        # Main React component
│   │   ├── App.css       # Component styles
│   │   ├── index.js      # React entry point
│   │   └── index.css     # Global styles
│   └── package.json      # Client dependencies
├── package.json          # Server dependencies and scripts
└── README.md            # This file
```

## Technical Details

- **Backend**: Node.js with Express
- **Frontend**: React with modern hooks and functional components
- **AI**: OpenAI GPT-4 API for transcript analysis
- **File Handling**: Multer for file uploads
- **Styling**: CSS with responsive design and modern UI patterns
- **Icons**: Lucide React for beautiful, consistent icons

## Security Considerations

- File type validation (only .txt and .json allowed)
- API key stored in environment variables
- CORS enabled for development
- Input sanitization and error handling

## Development

```bash
# Install all dependencies
npm run install-all

# Development mode with hot reload
npm run dev

# Build for production
npm run build
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues or questions, please open an issue in the repository.
