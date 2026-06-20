import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  ArrowLeft, 
  Trash2, 
  Download, 
  Calendar, 
  Clock, 
  Lightbulb, 
  FileText, 
  TrendingUp, 
  Save, 
  Check, 
  Play, 
  Award,
  Users,
  Target,
  Sparkles,
  Zap
} from "lucide-react";
import AudioPlayer from "../components/AudioPlayer";

// Simple custom Markdown parser for rendering PRD and TRD
const renderMarkdown = (text) => {
  if (!text) return <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontStyle: "italic" }}>Not available.</p>;
  
  const lines = text.split("\n");
  const renderedElements = [];
  let inCodeBlock = false;
  let codeLines = [];

  const parseInlineFormats = (inputText) => {
    if (!inputText) return "";
    
    let tokens = [{ type: "text", val: inputText }];
    
    // 1. Process inline code (backticks)
    let nextTokens = [];
    tokens.forEach(tok => {
      if (tok.type !== "text") {
        nextTokens.push(tok);
        return;
      }
      const parts = tok.val.split("`");
      parts.forEach((part, idx) => {
        if (idx % 2 === 1) {
          nextTokens.push({ type: "code", val: part });
        } else {
          nextTokens.push({ type: "text", val: part });
        }
      });
    });
    tokens = nextTokens;

    // 2. Process bold (**bold**)
    nextTokens = [];
    tokens.forEach(tok => {
      if (tok.type !== "text") {
        nextTokens.push(tok);
        return;
      }
      const parts = tok.val.split("**");
      parts.forEach((part, idx) => {
        if (idx % 2 === 1) {
          nextTokens.push({ type: "bold", val: part });
        } else {
          nextTokens.push({ type: "text", val: part });
        }
      });
    });
    tokens = nextTokens;

    return tokens.map((tok, idx) => {
      if (tok.type === "code") {
        return (
          <code key={idx} style={{ 
            fontFamily: "var(--font-mono)", 
            backgroundColor: "var(--bg-sidebar)", 
            padding: "0.1rem 0.3rem", 
            border: "1px solid #1A1A1A",
            borderRadius: "3px",
            fontSize: "0.775rem",
            color: "var(--primary)",
            fontWeight: "bold"
          }}>
            {tok.val}
          </code>
        );
      }
      if (tok.type === "bold") {
        return <strong key={idx} style={{ color: "var(--text-primary)" }}>{tok.val}</strong>;
      }
      return tok.val;
    });
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      if (inCodeBlock) {
        const blockContent = codeLines.join("\n");
        renderedElements.push(
          <pre key={`code-${i}`} style={{ 
            backgroundColor: "#2E2A24",
            color: "#FBBF24",
            border: "1.5px solid #1A1A1A", 
            padding: "1rem", 
            fontFamily: "var(--font-mono)", 
            fontSize: "0.775rem", 
            overflowX: "auto", 
            whiteSpace: "pre", 
            margin: "0.75rem 0", 
            borderRadius: "4px",
            boxShadow: "3px 3px 0px #1A1A1A",
            lineHeight: "1.5"
          }}>
            <code>{blockContent}</code>
          </pre>
        );
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    if (trimmed.startsWith("### ")) {
      renderedElements.push(
        <h4 key={i} style={{ 
          fontFamily: "var(--font-title)", 
          fontWeight: 800, 
          fontSize: "0.95rem", 
          marginTop: "1.1rem", 
          marginBottom: "0.4rem",
          color: "var(--text-primary)" 
        }}>
          {parseInlineFormats(trimmed.replace("### ", ""))}
        </h4>
      );
      continue;
    }

    if (trimmed.startsWith("## ")) {
      renderedElements.push(
        <h3 key={i} style={{ 
          fontFamily: "var(--font-title)", 
          fontWeight: 800, 
          fontSize: "1.1rem", 
          marginTop: "1.4rem", 
          marginBottom: "0.5rem",
          borderBottom: "1.5px solid #1A1A1A", 
          paddingBottom: "0.25rem",
          color: "var(--text-primary)" 
        }}>
          {parseInlineFormats(trimmed.replace("## ", ""))}
        </h3>
      );
      continue;
    }

    if (trimmed.startsWith("# ")) {
      renderedElements.push(
        <h2 key={i} style={{ 
          fontFamily: "var(--font-title)", 
          fontWeight: 800, 
          fontSize: "1.3rem", 
          marginTop: "1.7rem", 
          marginBottom: "0.75rem",
          color: "var(--text-primary)" 
        }}>
          {parseInlineFormats(trimmed.replace("# ", ""))}
        </h2>
      );
      continue;
    }

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      renderedElements.push(
        <li key={i} style={{ 
          marginLeft: "1.25rem", 
          marginBottom: "0.35rem", 
          fontSize: "0.85rem", 
          color: "var(--text-secondary)", 
          listStyleType: "disc",
          lineHeight: "1.5" 
        }}>
          {parseInlineFormats(trimmed.substring(2))}
        </li>
      );
      continue;
    }

    if (trimmed === "") {
      renderedElements.push(<div key={i} style={{ height: "0.5rem" }} />);
      continue;
    }

    renderedElements.push(
      <p key={i} style={{ 
        margin: "0.4rem 0", 
        fontSize: "0.85rem", 
        lineHeight: "1.5", 
        color: "var(--text-secondary)" 
      }}>
        {parseInlineFormats(trimmed)}
      </p>
    );
  }

  if (inCodeBlock && codeLines.length > 0) {
    renderedElements.push(
      <pre key="code-unclosed" style={{ 
        backgroundColor: "#2E2A24",
        color: "#FBBF24",
        border: "1.5px solid #1A1A1A", 
        padding: "1rem", 
        fontFamily: "var(--font-mono)", 
        fontSize: "0.775rem", 
        overflowX: "auto", 
        whiteSpace: "pre", 
        margin: "0.75rem 0", 
        borderRadius: "4px",
        boxShadow: "3px 3px 0px #1A1A1A"
      }}>
        <code>{codeLines.join("\n")}</code>
      </pre>
    );
  }

  return renderedElements;
};

export default function IdeaDetails({ selectedId, setActivePage }) {
  const [idea, setIdea] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editableTitle, setEditableTitle] = useState("");
  const [isSavingTitle, setIsSavingTitle] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    fetchIdeaDetails();
  }, [selectedId]);

  const fetchIdeaDetails = async () => {
    if (!selectedId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`http://localhost:3000/api/ideas/${selectedId}`);
      if (res.data && res.data.success) {
        setIdea(res.data.idea);
        setEditableTitle(res.data.idea.title || "Untitled Capture");
      }
    } catch (err) {
      console.error("Failed to load idea details:", err);
      setError("Failed to fetch details for this capture.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTitle = async () => {
    if (editableTitle.trim() === "") return;
    try {
      setIsSavingTitle(true);
      setSaveSuccess(false);
      const res = await axios.put(`http://localhost:3000/api/ideas/${selectedId}`, {
        title: editableTitle
      });
      if (res.data && res.data.success) {
        setIdea(prev => ({ ...prev, title: editableTitle }));
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
      }
    } catch (err) {
      console.error("Failed to save title:", err);
      alert("Failed to save title.");
    } finally {
      setIsSavingTitle(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this capture permanently?")) {
      return;
    }
    try {
      const res = await axios.delete(`http://localhost:3000/api/ideas/${selectedId}`);
      if (res.data && res.data.success) {
        setActivePage("ideas");
      }
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete this item.");
    }
  };

  const downloadTranscript = () => {
    if (!idea) return;
    const text = `TITLE: ${idea.title || "Untitled Capture"}\nCATEGORY: ${idea.category}\nDATE: ${new Date(idea.createdAt).toLocaleString()}\n\nTRANSCRIPT:\n${idea.transcript || "No transcript available."}\n\nSUMMARY:\n${idea.summary || "No summary available."}`;
    const element = document.createElement("a");
    const file = new Blob([text], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${(idea.title || "transcript").toLowerCase().replace(/[^a-z0-9]+/g, "_")}_transcript.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const downloadMarkdown = () => {
    if (!idea) return;
    let markdown = `# ${idea.title || "Untitled Capture"}\n\n`;
    markdown += `**Category:** ${idea.category}\n`;
    markdown += `**Date:** ${formatFullDate(idea.createdAt)}\n`;
    if (idea.duration > 0) {
      markdown += `**Audio Duration:** ${idea.duration} seconds\n`;
    }
    markdown += `\n---\n\n`;
    markdown += `## Transcript\n\n${idea.transcript || "No transcript available."}\n\n`;
    markdown += `## AI Summary\n\n${idea.summary || "No summary available."}\n\n`;
    
    if (idea.category === "Idea" && idea.analysis) {
      markdown += `## AI Analysis & Scorecard\n\n`;
      markdown += `**Viability Score:** ${idea.analysis.score || 0}/100\n\n`;
      if (idea.analysis.businessPotential) {
        markdown += `### Business Potential\n\n${idea.analysis.businessPotential}\n\n`;
      }
      if (idea.analysis.targetAudience) {
        markdown += `### Target Audience\n\n${idea.analysis.targetAudience}\n\n`;
      }
      if (idea.analysis.prd) {
        markdown += `## Product Requirement Document (PRD)\n\n${idea.analysis.prd}\n\n`;
      } else if (idea.analysis.features && idea.analysis.features.length > 0) {
        markdown += `### Core Features (Legacy)\n\n`;
        idea.analysis.features.forEach(feat => {
          markdown += `- ${feat}\n`;
        });
        markdown += `\n`;
      }
      if (idea.analysis.trd) {
        markdown += `## Technical Requirement Document (TRD)\n\n${idea.analysis.trd}\n\n`;
      } else if (idea.analysis.improvements && idea.analysis.improvements.length > 0) {
        markdown += `### Recommendations & Roadmap (Legacy)\n\n`;
        idea.analysis.improvements.forEach(imp => {
          markdown += `- ${imp}\n`;
        });
        markdown += `\n`;
      }
    }

    const element = document.createElement("a");
    const file = new Blob([markdown], { type: 'text/markdown' });
    element.href = URL.createObjectURL(file);
    element.download = `${(idea.title || "capture").toLowerCase().replace(/[^a-z0-9]+/g, "_")}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const downloadJSON = () => {
    if (!idea) return;
    const jsonStr = JSON.stringify(idea, null, 2);
    const element = document.createElement("a");
    const file = new Blob([jsonStr], { type: 'application/json' });
    element.href = URL.createObjectURL(file);
    element.download = `${(idea.title || "capture").toLowerCase().replace(/[^a-z0-9]+/g, "_")}.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const downloadAudio = () => {
    if (!idea || !idea.audioPath) return;
    const filename = idea.audioPath.split(/[\\/]/).pop();
    const audioUrl = `http://localhost:3000/audio/${filename}`;
    
    const element = document.createElement("a");
    element.href = audioUrl;
    element.download = filename;
    element.target = "_blank";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case "Idea": return "var(--cat-idea)";
      case "Note": return "var(--cat-note)";
      case "Reminder": return "var(--cat-reminder)";
      default: return "var(--cat-other)";
    }
  };

  const formatFullDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
        <div className="pulse-glow" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>Loading details...</div>
      </div>
    );
  }

  if (error || !idea) {
    return (
      <div className="glass-card" style={{ padding: "3rem", textAlign: "center", color: "var(--text-secondary)" }}>
        <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800 }}>Error Loading Capture</h3>
        <p style={{ marginTop: "0.5rem", color: "var(--text-muted)", fontSize: "0.85rem" }}>{error || "Capture file not found."}</p>
        <button className="btn btn-secondary" style={{ marginTop: "1rem" }} onClick={() => setActivePage("ideas")}>
          <ArrowLeft size={16} /> Back to Captures
        </button>
      </div>
    );
  }

  const isIdeaCategory = idea.category === "Idea";
  const hasAnalysis = idea.analysis && (idea.analysis.businessPotential || idea.analysis.score > 0);

  return (
    <div>
      {/* Back Button */}
      <div style={{ marginBottom: "1.5rem" }}>
        <button 
          className="btn btn-secondary" 
          onClick={() => setActivePage("ideas")}
          style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}
        >
          <ArrowLeft size={16} />
          Back to list
        </button>
      </div>

      {/* Detail Layout */}
      <div className="detail-layout">
        
        {/* Main Panel */}
        <div className="detail-main-panel">
          
          {/* Header Block */}
          <div className="detail-header-block glass-card">
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <span className={`badge`} style={{ backgroundColor: `${getCategoryColor(idea.category)}15`, color: getCategoryColor(idea.category), borderColor: getCategoryColor(idea.category) }}>
                {idea.category}
              </span>
              <span className={`badge badge-status-${idea.status}`}>{idea.status}</span>
            </div>

            {/* Editable Title */}
            <div className="detail-title-wrapper">
              <input
                type="text"
                className="detail-title-input"
                value={editableTitle}
                onChange={(e) => setEditableTitle(e.target.value)}
                onBlur={handleSaveTitle}
                placeholder="Enter title..."
              />
              <button 
                onClick={handleSaveTitle}
                disabled={isSavingTitle || editableTitle === idea.title}
                className="btn btn-primary"
                style={{ width: "32px", height: "32px", padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                {saveSuccess ? <Check size={16} /> : <Save size={16} />}
              </button>
            </div>

            <div className="detail-meta-row">
              <span className="detail-meta-item">
                <Calendar size={12} />
                {formatFullDate(idea.createdAt)}
              </span>
              <span className="detail-meta-item">
                <Clock size={12} />
                Duration: {idea.duration}s
              </span>
            </div>
          </div>

          {/* Audio Player Block */}
          {idea.audioPath && (
            <div className="glass-card">
              <h2 className="detail-box-title">
                <Play size={16} style={{ color: "var(--primary)" }} />
                Voice Playback
              </h2>
              <div style={{ marginTop: "0.75rem" }}>
                <AudioPlayer audioPath={idea.audioPath} />
              </div>
            </div>
          )}

          {/* Transcript Block */}
          <div className="glass-card">
            <h2 className="detail-box-title">
              <FileText size={16} style={{ color: "var(--primary)" }} />
              Transcript
            </h2>
            <div className="detail-box-content" style={{ whiteSpace: "pre-wrap", marginTop: "0.75rem", fontStyle: idea.transcript ? "normal" : "italic", fontSize: "0.85rem", color: idea.transcript ? "var(--text-primary)" : "var(--text-muted)" }}>
              {idea.transcript || "No transcript was generated."}
            </div>
          </div>

          {/* AI Summary Block */}
          <div className="glass-card">
            <h2 className="detail-box-title">
              <Sparkles size={16} style={{ color: "var(--primary)" }} />
              AI Summary
            </h2>
            <div className="detail-box-content" style={{ marginTop: "0.75rem", fontSize: "0.85rem" }}>
              {idea.summary || "No summary details available."}
            </div>
          </div>

          {/* Business Analysis Section */}
          {isIdeaCategory && hasAnalysis && (
            <>
              {/* Product Requirement Document (PRD) */}
              {(idea.analysis.prd || (!idea.analysis.features || idea.analysis.features.length === 0)) ? (
                <div className="glass-card">
                  <h2 className="detail-box-title">
                    <FileText size={16} style={{ color: "var(--primary)" }} />
                    Product Requirement Document (PRD)
                  </h2>
                  <div style={{ marginTop: "1rem" }}>
                    {renderMarkdown(idea.analysis.prd)}
                  </div>
                </div>
              ) : (
                /* Legacy Features */
                <div className="glass-card">
                  <h2 className="detail-box-title">
                    <Zap size={16} style={{ color: "var(--primary)" }} />
                    Suggested Core Features (Legacy)
                  </h2>
                  <div className="pill-grid">
                    {idea.analysis.features.map((feat, idx) => (
                      <span key={idx} className="feature-pill">{feat}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Technical Requirement Document (TRD) */}
              {(idea.analysis.trd || (!idea.analysis.improvements || idea.analysis.improvements.length === 0)) ? (
                <div className="glass-card">
                  <h2 className="detail-box-title">
                    <Zap size={16} style={{ color: "var(--primary)" }} />
                    Technical Requirement Document (TRD)
                  </h2>
                  <div style={{ marginTop: "1rem" }}>
                    {renderMarkdown(idea.analysis.trd)}
                  </div>
                </div>
              ) : (
                /* Legacy Improvements */
                <div className="glass-card">
                  <h2 className="detail-box-title">
                    <Target size={16} style={{ color: "var(--primary)" }} />
                    AI Recommendations & Roadmap (Legacy)
                  </h2>
                  <ul className="bullet-list">
                    {idea.analysis.improvements.map((imp, idx) => (
                      <li key={idx} className="bullet-list-item">{imp}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

        </div>

        {/* Side Actions Panel */}
        <div className="detail-side-panel">
          
          {/* Analysis Sidebar Widget (Only for Ideas) */}
          {isIdeaCategory && hasAnalysis && (
            <div className="glass-card" style={{ background: "linear-gradient(to bottom, var(--bg-sidebar), #FFFFFF)" }}>
              <h2 className="detail-box-title">
                <TrendingUp size={16} style={{ color: "var(--primary)" }} />
                AI Scorecard
              </h2>
              
              {/* Score ring */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "1.25rem 0", gap: "0.4rem" }}>
                <div style={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "50%",
                  border: "2px solid #1A1A1A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.65rem",
                  fontWeight: "800",
                  fontFamily: "var(--font-mono)",
                  backgroundColor: "#FFFFFF",
                  boxShadow: "3px 3px 0px #1A1A1A"
                }}>
                  {idea.analysis.score}
                </div>
                <span style={{ fontSize: "0.7rem", color: "var(--text-secondary)", fontFamily: "var(--font-mono)", fontWeight: "bold" }}>
                  Viability Score
                </span>
              </div>

              {/* Business Potential Text */}
              {idea.analysis.businessPotential && (
                <div style={{ borderTop: "1px dashed var(--text-muted)", paddingTop: "0.75rem", marginTop: "0.75rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.8rem", fontWeight: "700", color: "var(--text-primary)", marginBottom: "0.25rem" }}>
                    <Award size={14} style={{ color: "var(--primary)" }} />
                    Business Potential
                  </div>
                  <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: "1.4" }}>
                    {idea.analysis.businessPotential}
                  </p>
                </div>
              )}

              {/* Target Audience */}
              {idea.analysis.targetAudience && (
                <div style={{ marginTop: "0.75rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", fontSize: "0.8rem", fontWeight: "700", color: "var(--text-primary)", marginBottom: "0.25rem" }}>
                    <Users size={14} style={{ color: "var(--primary)" }} />
                    Target Audience
                  </div>
                  <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: "1.4" }}>
                    {idea.analysis.targetAudience}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Export Center Card */}
          <div className="glass-card">
            <h2 className="detail-box-title">Export Center</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", marginTop: "0.75rem" }}>
              
              <button className="btn btn-secondary" onClick={downloadTranscript} style={{ width: "100%", justifyContent: "flex-start" }}>
                <Download size={14} />
                Download Plain Text (.txt)
              </button>

              <button className="btn btn-secondary" onClick={downloadMarkdown} style={{ width: "100%", justifyContent: "flex-start" }}>
                <Download size={14} />
                Download Markdown (.md)
              </button>

              <button className="btn btn-secondary" onClick={downloadJSON} style={{ width: "100%", justifyContent: "flex-start" }}>
                <Download size={14} />
                Download Raw JSON (.json)
              </button>

              <button className="btn btn-secondary" onClick={downloadAudio} style={{ width: "100%", justifyContent: "flex-start" }} disabled={!idea.audioPath}>
                <Download size={14} />
                Download Audio (.wav)
              </button>

              <div style={{ borderTop: "1px dashed var(--text-muted)", margin: "0.25rem 0" }} />

              <button className="btn btn-danger" onClick={handleDelete} style={{ width: "100%", justifyContent: "flex-start" }}>
                <Trash2 size={14} />
                Delete Capture
              </button>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
