import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Search, 
  Lightbulb, 
  FileText, 
  Bell, 
  Layers, 
  Trash2, 
  Calendar, 
  TrendingUp,
  XCircle,
  AlertCircle,
  Bookmark
} from "lucide-react";

export default function IdeasList({ setActivePage, setSelectedIdeaId, searchQuery, setSearchQuery }) {
  const [ideas, setIdeas] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch Ideas
  const fetchIdeas = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("http://localhost:3000/api/ideas");
      if (res.data && res.data.success) {
        setIdeas(res.data.ideas);
      }
    } catch (err) {
      console.error("Failed to load captures:", err);
      setError("Unable to load captured files. Ensure your backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIdeas();
  }, []);

  const toggleFavorite = async (id, currentStatus, e) => {
    e.stopPropagation(); // Avoid opening details page
    try {
      const res = await axios.put(`http://localhost:3000/api/ideas/${id}`, {
        isFavorite: !currentStatus
      });
      if (res.data && res.data.success) {
        setIdeas(ideas.map(item => item._id === id ? { ...item, isFavorite: !currentStatus } : item));
      }
    } catch (err) {
      console.error("Toggle favorite failed:", err);
    }
  };

  const handleDelete = async (id, title, e) => {
    e.stopPropagation(); // Avoid opening details page
    if (!window.confirm(`Are you sure you want to delete "${title || 'this capture'}"?`)) {
      return;
    }
    
    try {
      const res = await axios.delete(`http://localhost:3000/api/ideas/${id}`);
      if (res.data && res.data.success) {
        setIdeas(ideas.filter(item => item._id !== id));
      }
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete item.");
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case "Idea": return <Lightbulb size={14} />;
      case "Note": return <FileText size={14} />;
      case "Reminder": return <Bell size={14} />;
      default: return <Layers size={14} />;
    }
  };

  const getCategoryBadgeClass = (category) => {
    switch (category) {
      case "Idea": return "badge-cat-idea";
      case "Note": return "badge-cat-note";
      case "Reminder": return "badge-cat-reminder";
      default: return "badge-cat-other";
    }
  };

  const getCategoryBgClass = (category) => {
    switch (category) {
      case "Idea": return "card-bg-lavender";
      case "Reminder": return "card-bg-rosered";
      case "Note": return "card-bg-blue";
      default: return "card-bg-green";
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    });
  };

  // Filter ideas
  const filteredIdeas = ideas.filter(item => {
    // 1. Category Filter
    if (selectedCategory !== "All" && item.category !== selectedCategory) {
      return false;
    }
    
    // 2. Search Query (Title, Transcript, or Summary)
    if (searchQuery && searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      const matchTitle = item.title?.toLowerCase().includes(query);
      const matchTranscript = item.transcript?.toLowerCase().includes(query);
      const matchSummary = item.summary?.toLowerCase().includes(query);
      return matchTitle || matchTranscript || matchSummary;
    }

    return true;
  });

  // Sort ideas
  const sortedIdeas = [...filteredIdeas].sort((a, b) => {
    if (sortBy === "newest") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sortBy === "oldest") {
      return new Date(a.createdAt) - new Date(b.createdAt);
    } else if (sortBy === "highest-score") {
      const scoreA = a.analysis?.score || 0;
      const scoreB = b.analysis?.score || 0;
      return scoreB - scoreA;
    }
    return 0;
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Voice Captures</h1>
        <p className="page-subtitle">Search, filter, and review details of all your voice records.</p>
      </div>

      {/* Controls: Search, Category Tab Filters, Sorting */}
      <div className="controls-container">
        <div className="controls-row">
          <div className="search-input-wrapper">
            <Search className="search-icon" size={16} />
            <input
              type="text"
              placeholder="Search captures, transcripts, summaries..."
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div>
            <select
              className="select-dropdown"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Sort by Newest</option>
              <option value="oldest">Sort by Oldest</option>
              <option value="highest-score">Sort by AI Score</option>
            </select>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="filter-tabs">
          {["All", "Idea", "Note", "Reminder", "Other"].map((cat) => (
            <button
              key={cat}
              className={`filter-tab ${selectedCategory === cat ? "active" : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === "All" ? "All Captures" : cat + "s"}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid View */}
      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px", width: "100%" }}>
          <div className="pulse-glow" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>Loading captures...</div>
        </div>
      ) : error ? (
        <div className="glass-card" style={{
          display: "flex", 
          flexDirection: "column",
          alignItems: "center", 
          gap: "1rem", 
          padding: "3rem", 
          textAlign: "center",
          minHeight: "250px",
          justifyContent: "center"
        }}>
          <AlertCircle size={36} style={{ color: "var(--danger)" }} />
          <div>
            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800 }}>Failed to Connect</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{error}</p>
          </div>
          <button className="btn btn-primary" onClick={fetchIdeas}>Retry Connection</button>
        </div>
      ) : sortedIdeas.length === 0 ? (
        <div className="glass-card" style={{
          display: "flex", 
          flexDirection: "column",
          alignItems: "center", 
          gap: "1rem", 
          padding: "4rem", 
          color: "var(--text-muted)",
          textAlign: "center"
        }}>
          <XCircle size={36} style={{ opacity: 0.3 }} />
          <div>
            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, color: "var(--text-primary)" }}>No Captures Found</h3>
            <p style={{ fontSize: "0.85rem", marginTop: "0.25rem" }}>
              {searchQuery ? "Try adjusting your search queries." : "Start recording using your pocket companion!"}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {sortedIdeas.map((idea) => {
            const hasScore = idea.category === "Idea" && idea.analysis?.score > 0;
            return (
              <div 
                key={idea._id} 
                className={`glass-card idea-card-fixed ${getCategoryBgClass(idea.category)}`}
                onClick={() => {
                  setSelectedIdeaId(idea._id);
                  setActivePage("details");
                }}
                style={{ cursor: "pointer" }}
              >
                <div>
                  <div className="idea-card-header">
                    <span className={`badge ${getCategoryBadgeClass(idea.category)}`}>
                      {getCategoryIcon(idea.category)}
                      <span style={{ marginLeft: "0.25rem" }}>{idea.category}</span>
                    </span>
                    
                    <span className={`badge badge-status-${idea.status}`}>
                      {idea.status}
                    </span>
                  </div>

                  <h3 className="idea-card-title-clamped">
                    {idea.title || "Untitled Capture"}
                  </h3>

                  <p className="idea-card-summary-clamped">
                    {idea.summary || idea.transcript || "No transcript detail available yet."}
                  </p>
                </div>

                <div className="idea-card-footer">
                  <span style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontFamily: "var(--font-mono)" }}>
                    <Calendar size={12} />
                    {formatDate(idea.createdAt)}
                  </span>

                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    {hasScore && (
                      <div className="ai-score-badge" style={{ border: "1.5px solid #1A1A1A", color: "var(--text-primary)", background: "#FFF", borderRadius: "4px" }}>
                        <TrendingUp size={12} style={{ color: "var(--primary)" }} />
                        <span style={{ fontFamily: "var(--font-mono)" }}>{idea.analysis.score}</span>
                      </div>
                    )}
                    <button
                      style={{
                        background: "none",
                        border: "none",
                        color: idea.isFavorite ? "var(--primary)" : "var(--text-muted)",
                        cursor: "pointer",
                        padding: "0.25rem",
                        display: "flex",
                        alignItems: "center"
                      }}
                      onClick={(e) => toggleFavorite(idea._id, idea.isFavorite, e)}
                      title="Bookmark capture"
                    >
                      <Bookmark size={14} fill={idea.isFavorite ? "var(--primary)" : "none"} />
                    </button>
                    <button 
                      style={{ 
                        background: "none", 
                        border: "none", 
                        color: "var(--text-muted)", 
                        cursor: "pointer", 
                        padding: "0.25rem",
                        display: "flex",
                        alignItems: "center"
                      }}
                      onClick={(e) => handleDelete(idea._id, idea.title, e)}
                      onMouseEnter={(e) => e.currentTarget.style.color = "var(--danger)"}
                      onMouseLeave={(e) => e.currentTarget.style.color = "var(--text-muted)"}
                      title="Delete Capture"
                    >
                      <Trash2 size={14} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
