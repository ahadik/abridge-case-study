import React, { useState, useCallback } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import axios from 'axios';
import './App.css';

function App() {
  const [file, setFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'text/plain' || droppedFile.type === 'application/json') {
        setFile(droppedFile);
        setError(null);
      } else {
        setError('Please upload a text or JSON file');
      }
    }
  }, []);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const analyzeTranscript = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);
    setResults(null);

    const formData = new FormData();
    formData.append('transcript', file);

    try {
      const response = await axios.post('/api/analyze-transcript', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setResults(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while analyzing the transcript');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getRiskCategoryClass = (category) => {
    if (!category) return '';
    const lower = category.toLowerCase();
    if (lower.includes('low')) return 'risk-low';
    if (lower.includes('moderate') || lower.includes('medium')) return 'risk-moderate';
    if (lower.includes('high')) return 'risk-high';
    return '';
  };

  const renderTool = (tool, index) => (
    <div key={index} className="tool-card">
      <div className="tool-header">
        <div>
          <div className="tool-name">{tool.name}</div>
          {tool.risk_category && (
            <span className={`risk-category ${getRiskCategoryClass(tool.risk_category)}`}>
              {tool.risk_category}
            </span>
          )}
        </div>
        <div className="tool-score">{tool.total_score}</div>
      </div>
      
      <div className="components-grid">
        {tool.components?.map((component, compIndex) => (
          <div key={compIndex} className="component-card">
            <div className="component-name">{component.component}</div>
            <div className="component-value">{component.value}</div>
            <div className="component-score">Score: {component.score}</div>
            <div className="component-evidence">{component.evidence}</div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="App">
      <div className="container">
        <div className="card">
          <h2>Clinical Decision Tools Analyzer</h2>
          <p style={{ color: '#6b7280', marginBottom: '24px' }}>
            Upload a medical transcript to identify and extract Clinical Decision Tools (HEART Score, PECARN, etc.)
          </p>

          <div
            className={`upload-area ${dragActive ? 'dragover' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-input').click()}
          >
            <input
              id="file-input"
              type="file"
              className="file-input"
              accept=".txt,.json"
              onChange={handleFileSelect}
            />
            
            {file ? (
              <div>
                <CheckCircle className="upload-icon" style={{ color: '#10b981' }} />
                <div className="upload-text" style={{ color: '#059669' }}>
                  {file.name} selected
                </div>
                <div className="upload-hint">
                  Click to change file or drag and drop a new one
                </div>
              </div>
            ) : (
              <div>
                <Upload className="upload-icon" />
                <div className="upload-text">
                  Click to select a file or drag and drop
                </div>
                <div className="upload-hint">
                  Supports .txt and .json files
                </div>
              </div>
            )}
          </div>

          {file && (
            <div style={{ marginTop: '16px', textAlign: 'center' }}>
              <button
                className="btn"
                onClick={analyzeTranscript}
                disabled={isAnalyzing}
              >
                {isAnalyzing ? (
                  <>
                    <div className="spinner"></div>
                    Analyzing Transcript...
                  </>
                ) : (
                  <>
                    <FileText size={20} />
                    Analyze Transcript
                  </>
                )}
              </button>
              
              <button
                className="btn btn-secondary"
                onClick={() => setFile(null)}
                style={{ marginLeft: '12px' }}
                disabled={isAnalyzing}
              >
                <XCircle size={20} />
                Clear File
              </button>
            </div>
          )}

          {file && (
            <div className="transcript-preview">
              <strong>File Preview:</strong>
              <div style={{ marginTop: '8px' }}>
                {file.type === 'text/plain' 
                  ? file.name 
                  : file.name
                }
              </div>
            </div>
          )}

          {error && (
            <div className="error">
              <AlertCircle size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              {error}
            </div>
          )}

          {results && (
            <div className="results">
              <h2>Analysis Results</h2>
              
              {results.tools_found ? (
                <div>
                  <p style={{ color: '#6b7280', marginBottom: '16px' }}>
                    Found {results.tools.length} Clinical Decision Tool(s)
                  </p>
                  {results.tools.map(renderTool)}
                </div>
              ) : (
                <div className="no-tools">
                  <XCircle size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                  <div>No Clinical Decision Tools identified in this transcript</div>
                  {results.raw_analysis && (
                    <div style={{ marginTop: '16px', fontSize: '14px', color: '#9ca3af' }}>
                      Raw analysis: {results.raw_analysis}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
