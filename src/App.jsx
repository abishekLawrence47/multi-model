import { useState } from "react";
import ReactMarkdown from "react-markdown";
import "./App.css";

function App() {

  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState("home");
  const [result, setResult] = useState(null);
  const [view, setView] = useState("code");
  const [loading, setLoading] = useState(false);

  const generate = async (type) => {
    if (!prompt.trim()) return;

    setLoading(true);
    setMode(type);

    const response = await fetch(
      `http://localhost:8080/api/${type}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt })
      }
    );

    const data = await response.json();
    setResult(data);
    setLoading(false);
  };

  return (
    <div className="app-container">

      <h1>Multi-LLM Orchestrator</h1>

      {mode === "home" && (
        <>
          <div className="prompt-box">
            <textarea
              placeholder="Enter your prompt..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />

            <div className="button-row">
              <button onClick={() => generate("combined")}>
                Generate Smart Response
              </button>

              <button onClick={() => generate("compare")}>
                Compare Models
              </button>
            </div>
          </div>
        </>
      )}

      {mode === "combined" && result && (
        <div className="result-card">

          <div className="tab-buttons">
            <button onClick={() => setView("code")}>Code</button>
            <button onClick={() => setView("explanation")}>Explanation</button>
            <button onClick={() => setView("reasoning")}>Reasoning</button>
            <button onClick={() => generate("combined")}>Regenerate</button>
            <button onClick={() => setMode("home")}>Back</button>
          </div>

          <div className="response-box">
            {view === "code" && <ReactMarkdown>{result.code}</ReactMarkdown>}
            {view === "explanation" && <ReactMarkdown>{result.explanation}</ReactMarkdown>}
            {view === "reasoning" && <ReactMarkdown>{result.reasoning}</ReactMarkdown>}
          </div>
        </div>
      )}

      {mode === "compare" && result && (
        <>
          <div className="result-card">
            <h2>🏆 Best Model: {result.bestModel.toUpperCase()}</h2>
            <ReactMarkdown>{result.best}</ReactMarkdown>
          </div>

          <div className="compare-grid">

            <div className="compare-card">
              <h3>Groq ({result.groqTime})</h3>
              <ReactMarkdown>{result.groq}</ReactMarkdown>
            </div>

            <div className="compare-card">
              <h3>Mistral ({result.mistralTime})</h3>
              <ReactMarkdown>{result.mistral}</ReactMarkdown>
            </div>

            <div className="compare-card">
              <h3>Ollama ({result.ollamaTime})</h3>
              <ReactMarkdown>{result.ollama}</ReactMarkdown>
            </div>
          </div>

          <div className="button-row" style={{ marginTop: "20px" }}>
            <button onClick={() => generate("compare")}>Regenerate</button>
            <button onClick={() => setMode("home")}>Back</button>
          </div>
        </>
      )}

      {loading && <p style={{ textAlign: "center" }}>Generating...</p>}

    </div>
  );
}

export default App;