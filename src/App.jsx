import { useState } from 'react';
import './index.css';

async function query(data) {
  const response = await fetch(
    "https://router.huggingface.co/nscale/v1/images/generations",
    {
      headers: {
        Authorization: `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
        "Content-Type": "application/json",
      },
      method: "POST",
      body: JSON.stringify(data),
    }
  );
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }
  
  const jsonResponse = await response.json();
  if (jsonResponse?.data?.[0]?.b64_json) {
    return jsonResponse.data[0].b64_json;
  }
  
  throw new Error("Unexpected API response structure.");
}

function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [error, setError] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setImageUrl(null);
    setError(null);

    if (!import.meta.env.VITE_HF_TOKEN) {
      setError("Missing API Token! It looks like your .env file is empty. Please add VITE_HF_TOKEN=hf_... inside .env and restart the terminal server.");
      setIsGenerating(false);
      return;
    }

    try {
      const base64Data = await query({
        response_format: "b64_json",
        prompt: prompt.trim(),
        model: "stabilityai/stable-diffusion-xl-base-1.0",
      });
      
      setImageUrl(`data:image/png;base64,${base64Data}`);
    } catch (err) {
      console.error("Failed to generate image:", err);
      setError(err.message || "Failed to generate image. Have you set VITE_HF_TOKEN correctly and has access?");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="app-wrapper">
      <div className="ambient-blob blob-1"></div>
      <div className="ambient-blob blob-2"></div>
      <div className="app-container">
        <header className="header">
          <h1 className="title">Imagine That</h1>
          <p className="subtitle">Transform your words into stunning visuals instantly.</p>
        </header>

        <form className="input-section" onSubmit={handleGenerate}>
        <input
          type="text"
          className="prompt-input"
          placeholder="Describe what you want to see..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={isGenerating}
          autoComplete="off"
        />
        <button 
          type="submit" 
          className="generate-btn"
          disabled={isGenerating || !prompt.trim()}
        >
          {isGenerating ? 'Generating...' : 'Generate Art'}
        </button>
      </form>

      <div className="image-display-section">
        {isGenerating && (
          <div className="loader-container">
            <div className="spinner"></div>
            <p className="loading-text">Synthesizing Pixels...</p>
          </div>
        )}

        {!isGenerating && error && (
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <p>{error}</p>
          </div>
        )}

        {!isGenerating && !error && imageUrl && (
          <img 
            src={imageUrl} 
            alt={`Generated art for: ${prompt}`} 
            className="generated-image"
            onLoad={(e) => {
              // Ensure animation triggers smoothly
              e.target.style.animation = 'none';
              e.target.offsetHeight; /* trigger reflow */
              e.target.style.animation = null; 
            }}
          />
        )}

        {!isGenerating && !error && !imageUrl && (
          <div className="empty-state">
            <div className="empty-icon">✨</div>
            <p>Your creation will appear here</p>
          </div>
        )}
      </div>
    </div>
    </div>
  );
}

export default App;
