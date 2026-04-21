import { useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

function App() {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [latency, setLatency] = useState(null);
  const [view, setView] = useState("code");

  const models = [
    { name: "Groq (LLaMA 3.1)", color: "#2ECC71" },
    { name: "Mistral AI", color: "#3498DB" },
    { name: "OpenRouter(DeepSeek)", color: "#E67E22" }
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setResult(null);

    const start = performance.now();

    try {
      const response = await fetch("http://localhost:8080/api/smart-router", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: prompt })
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }

      const data = await response.json();
      const end = performance.now();

      setLatency((end - start).toFixed(0));
      setResult(data);
    } catch (error) {
      setResult({
        error: "Failed to fetch response: " + error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const resetHome = () => {
    setPrompt("");
    setResult(null);
    setView("code");
    setLatency(null);
  };

  return (
    <div className="app-container">
      <h1>Multi-LLM Orchestrator</h1>

      <div className="prompt-box">
        <textarea
          placeholder="Enter your prompt..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />

        <div className="button-row">
          <button onClick={handleGenerate} disabled={loading}>
            {loading ? "Generating..." : "Generate Smart Response"}
          </button>

          <button onClick={resetHome} disabled={loading}>
            Clear
          </button>
        </div>
      </div>

      <div className="model-grid">
        {models.map((model) => (
          <div
            key={model.name}
            className="model-card"
            style={{ borderTop: `6px solid ${model.color}` }}
          >
            <h2 style={{ color: model.color }}>{model.name}</h2>
          </div>
        ))}
      </div>

      {latency && (
        <div className="meta-card">
          <p><strong>Frontend Latency:</strong> {latency} ms</p>
        </div>
      )}

      {result?.error && <p className="error">{result.error}</p>}

      {result && !result.error && (
        <div className="result-card">
          <h2>Smart Response</h2>

          <div className="meta-card">
            <p><strong>Category:</strong> {result.category}</p>
            <p><strong>Selected Model:</strong> {result.selectedModel}</p>
            <p><strong>Classifier Confidence:</strong> {result.classifierConfidence}</p>
            <p><strong>Backend Latency:</strong> {result.latencyMs} ms</p>
            <p><strong>Estimated Tokens:</strong> {result.tokenEstimate}</p>
          </div>

          <div className="tab-buttons">
            <button
              className={view === "code" ? "active-tab" : ""}
              onClick={() => setView("code")}
            >
              Code
            </button>
            <button
              className={view === "explanation" ? "active-tab" : ""}
              onClick={() => setView("explanation")}
            >
              Explanation
            </button>
            <button
              className={view === "reasoning" ? "active-tab" : ""}
              onClick={() => setView("reasoning")}
            >
              Reasoning
            </button>
            <button
              className={view === "realLifeExample" ? "active-tab" : ""}
              onClick={() => setView("realLifeExample")}
            >
              Real-Life Example
            </button>
            <button
              className={view === "notes" ? "active-tab" : ""}
              onClick={() => setView("notes")}
            >
              Notes
            </button>
          </div>

          <div className="response-box markdown-body">
            {view === "code" && <ReactMarkdown>{result.code || "No code required"}</ReactMarkdown>}
            {view === "explanation" && <ReactMarkdown>{result.explanation || "No explanation"}</ReactMarkdown>}
            {view === "reasoning" && <ReactMarkdown>{result.reasoning || "No reasoning"}</ReactMarkdown>}
            {view === "realLifeExample" && <ReactMarkdown>{result.realLifeExample || "No example"}</ReactMarkdown>}
            {view === "notes" && <ReactMarkdown>{result.notes || "No notes"}</ReactMarkdown>}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;