import React, { useState, useRef, useCallback } from "react";
import axios from "axios";

function App() {
  const [file, setFile] = useState(null);
  const [jobDescs, setJobDescs] = useState([{ id: 1, text: "" }]);
  const [activeJob, setActiveJob] = useState(1);
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(e.type === "dragenter" || e.type === "dragover");
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) { setFile(dropped); setError(""); }
  }, []);

  const addJobDesc = () => {
    if (jobDescs.length >= 3) return;
    const newId = Date.now();
    setJobDescs([...jobDescs, { id: newId, text: "" }]);
    setActiveJob(newId);
  };

  const removeJobDesc = (id) => {
    if (jobDescs.length === 1) return;
    const updated = jobDescs.filter((j) => j.id !== id);
    setJobDescs(updated);
    if (activeJob === id) setActiveJob(updated[0].id);
  };

  const updateJobDesc = (id, text) =>
    setJobDescs(jobDescs.map((j) => (j.id === id ? { ...j, text } : j)));

  const handleSubmit = async () => {
    setError("");
    if (!file) return setError("Please upload a PDF or DOCX resume.");
    const filledJobs = jobDescs.filter((j) => j.text.trim());
    if (!filledJobs.length) return setError("Please enter at least one job description.");

    setLoading(true);
    setResults({});

    const newResults = {};
    for (const job of filledJobs) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("jobDescription", job.text);
      try {
        const res = await axios.post(`${process.env.REACT_APP_API_URL}/upload`, formData);
        newResults[job.id] = res.data;
      } catch (err) {
        newResults[job.id] = { error: err.response?.data?.error || "Server error" };
      }
    }

    setResults(newResults);
    setLoading(false);
  };

  const activeResult = results[activeJob];
  const filledCount = jobDescs.filter((j) => j.text.trim()).length;

  const scoreColor = (s) => s >= 75 ? "#00f5a0" : s >= 45 ? "#f5c842" : "#ff4e6a";
  const scoreLabel = (s) => s >= 75 ? "Strong Match ✦" : s >= 45 ? "Partial Match" : "Weak Match";

  return (
    <div className="page">
      <div className="orb orb1" /><div className="orb orb2" /><div className="orb orb3" />

      <div className="app-wrapper">
        <header className="header">
          <div className="header-badge">AI</div>
          <div>
            <h1 className="header-title">ResumeAI</h1>
            <p className="header-sub">Intelligent Resume Analysis Engine</p>
          </div>
        </header>

        <div className="main-grid">

          {/* ── LEFT: Career Recommendations ── */}
          <div className="panel panel-left">
            {!activeResult && !loading && (
              <div className="empty-state">
                <div className="empty-glyph">◈</div>
                <p className="empty-title">Careers</p>
                <p className="empty-sub">Career role recommendations will appear here after analysis.</p>
              </div>
            )}

            {loading && (
              <div className="empty-state">
                <div className="loading-ring"><div /><div /><div /></div>
                <p className="empty-sub">Finding careers...</p>
              </div>
            )}

            {activeResult && !loading && !activeResult.error && (
              <>
                {activeResult.recommendations?.length > 0 && (
                  <div className="result-block borderless">
                    <div className="result-label"><span className="dot blue-dot" />Career Recommendations</div>
                    {activeResult.recommendations.map((rec, i) => (
                      <div key={i} className="rec-row">
                        <span className="rec-rank">#{i + 1}</span>
                        <span className="rec-name">{rec}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* ── MIDDLE: Upload + Job Description + Score + Skills ── */}
          <div className="panel panel-middle">
            <p className="panel-label">01 — Upload Resume</p>

            <div
              className={`dropzone ${dragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
              onDragEnter={handleDrag} onDragOver={handleDrag}
              onDragLeave={handleDrag} onDrop={handleDrop}
              onClick={() => fileInputRef.current.click()}
            >
              <input ref={fileInputRef} type="file" accept=".pdf,.docx"
                style={{ display: "none" }}
                onChange={(e) => { setFile(e.target.files[0]); setError(""); }} />
              <div className="drop-icon">{file ? "📄" : dragging ? "📂" : "☁"}</div>
              {file ? (
                <><p className="drop-filename">{file.name}</p><p className="drop-hint">Click to change</p></>
              ) : (
                <><p className="drop-label">{dragging ? "Release to upload" : "Drag & drop your resume"}</p>
                <p className="drop-hint">or click to browse · PDF or DOCX · Max 10MB</p></>
              )}
            </div>

            <p className="panel-label" style={{ marginTop: "28px" }}>
              02 — Job Description
              <span className="auto-badge">AUTO SKILL EXTRACT</span>
            </p>

            <div className="tab-bar">
              {jobDescs.map((j, i) => (
                <div key={j.id} className={`tab ${activeJob === j.id ? "tab-active" : ""}`}
                  onClick={() => setActiveJob(j.id)}>
                  Job {i + 1}
                  {results[j.id]?.score !== undefined && (
                    <span className="tab-score" style={{ color: scoreColor(results[j.id].score) }}>
                      {results[j.id].score}%
                    </span>
                  )}
                  {jobDescs.length > 1 && (
                    <span className="tab-x" onClick={(e) => { e.stopPropagation(); removeJobDesc(j.id); }}>×</span>
                  )}
                </div>
              ))}
              {jobDescs.length < 3 && (
                <div className="tab tab-add" onClick={addJobDesc}>+ Job</div>
              )}
            </div>

            {jobDescs.map((j) => (
              <textarea key={j.id} className="job-textarea"
                style={{ display: activeJob === j.id ? "flex" : "none" }}
                placeholder="Paste the full job description here — we'll automatically extract the required skills for you..."
                value={j.text} onChange={(e) => updateJobDesc(j.id, e.target.value)} />
            ))}

            {error && <div className="error-box">⚠ {error}</div>}

            <button className="analyze-btn" onClick={handleSubmit} disabled={loading}>
              {loading
                ? <><span className="spinner" /> Analyzing...</>
                : `Analyze ${filledCount > 1 ? `${filledCount} Jobs` : "Resume"} →`}
            </button>

            {/* Score + Skills shown below inputs after analysis */}
            {!loading && activeResult && !activeResult.error && (
              <div style={{ marginTop: "24px" }}>
                <div className="score-block">
                  <div className="score-ring-wrap">
                    <svg viewBox="0 0 120 120" className="score-svg">
                      <circle cx="60" cy="60" r="50" className="score-track" />
                      <circle cx="60" cy="60" r="50" className="score-arc"
                        style={{
                          stroke: scoreColor(activeResult.score),
                          strokeDasharray: `${(activeResult.score / 100) * 314} 314`,
                        }} />
                    </svg>
                    <div className="score-inner">
                      <span className="score-num">{activeResult.score}</span>
                      <span className="score-pct">%</span>
                    </div>
                  </div>
                  <div className="score-meta">
                    <div className="score-verdict" style={{ color: scoreColor(activeResult.score) }}>
                      {scoreLabel(activeResult.score)}
                    </div>
                    {activeResult.experience_years > 0 && (
                      <div className="score-exp">
                        {activeResult.experience_years} yr{activeResult.experience_years !== 1 ? "s" : ""} experience
                      </div>
                    )}
                    <div className="stat-row">
                      <div className="stat-box stat-green">
                        <span className="stat-n">{activeResult.matched?.length || 0}</span>
                        <span className="stat-l">Matched</span>
                      </div>
                      <div className="stat-box stat-red">
                        <span className="stat-n">{activeResult.missing?.length || 0}</span>
                        <span className="stat-l">Missing</span>
                      </div>
                    </div>
                  </div>
                </div>

                {activeResult.matched?.length > 0 && (
                  <div className="result-block">
                    <div className="result-label"><span className="dot green-dot" />Matched Skills</div>
                    <div className="tags">
                      {activeResult.matched.map((s, i) => <span key={i} className="tag tg">{s}</span>)}
                    </div>
                  </div>
                )}

                {activeResult.missing?.length > 0 && (
                  <div className="result-block">
                    <div className="result-label"><span className="dot red-dot" />Missing Skills</div>
                    <div className="tags">
                      {activeResult.missing.map((s, i) => <span key={i} className="tag tr">{s}</span>)}
                    </div>
                  </div>
                )}
              </div>
            )}

            {loading && (
              <div className="empty-state" style={{ marginTop: "24px" }}>
                <div className="loading-ring"><div /><div /><div /></div>
                <p className="empty-title">Analyzing...</p>
                <p className="empty-sub">Extracting skills · Calculating match · Generating recommendations</p>
              </div>
            )}
          </div>

          {/* ── RIGHT: Tips ── */}
          <div className="panel panel-right">
            {!activeResult && !loading && (
              <div className="empty-state">
                <div className="empty-glyph">✦</div>
                <p className="empty-title">How to Improve</p>
                <p className="empty-sub">Personalized tips to strengthen your resume will appear here.</p>
              </div>
            )}

            {loading && (
              <div className="empty-state">
                <div className="loading-ring"><div /><div /><div /></div>
                <p className="empty-sub">Generating tips...</p>
              </div>
            )}

            {activeResult && !loading && !activeResult.error && (
              <>
                {activeResult.tips?.length > 0 && (
                  <div className="result-block borderless">
                    <div className="result-label"><span className="dot yellow-dot" />How to Improve</div>
                    {activeResult.tips.map((tip, i) => (
                      <div key={i} className="tip-row">
                        <span className="tip-num">{i + 1}</span>
                        <span className="tip-text">{tip}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;