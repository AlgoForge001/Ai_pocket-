import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Heart, 
  Lightbulb, 
  FileText, 
  Bell, 
  Layers, 
  Calendar, 
  TrendingUp, 
  XCircle,
  AlertCircle
} from "lucide-react";

export default function FavoritesList({ setActivePage, setSelectedIdeaId }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("http://localhost:3000/api/ideas");
      if (res.data && res.data.success) {
        const bookmarked = res.data.ideas.filter(item => item.isFavorite);
        setFavorites(bookmarked);
      }
    } catch (err) {
      console.error("Failed to load favorites:", err);
      setError("Unable to load bookmarks. Make sure your server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  const handleUnbookmark = async (id, e) => {
    e.stopPropagation(); // Avoid opening details page
    try {
      const res = await axios.put(`http://localhost:3000/api/ideas/${id}`, {
        isFavorite: false
      });
      if (res.data && res.data.success) {
        setFavorites(favorites.filter(item => item._id !== id));
      }
    } catch (err) {
      console.error("Unbookmark failed:", err);
      alert("Failed to remove bookmark.");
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

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    });
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Bookmarked Favorites</h1>
        <p className="page-subtitle">View and access your pinned business ideas, recordings, and notes.</p>
      </div>

      {/* Grid View */}
      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
          <div className="pulse-glow" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>Loading favorites...</div>
        </div>
      ) : error ? (
        <div className="glass-card" style={{
          display: "flex", 
          flexDirection: "column",
          alignItems: "center", 
          gap: "1rem", 
          padding: "3rem", 
          textAlign: "center"
        }}>
          <AlertCircle size={36} style={{ color: "var(--danger)" }} />
          <div>
            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800 }}>Connection Error</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{error}</p>
          </div>
          <button className="btn btn-primary" onClick={fetchFavorites}>Retry Connection</button>
        </div>
      ) : favorites.length === 0 ? (
        <div className="glass-card" style={{
          display: "flex", 
          flexDirection: "column",
          alignItems: "center", 
          gap: "1rem", 
          padding: "4rem", 
          color: "var(--text-muted)",
          textAlign: "center"
        }}>
          <Heart size={36} style={{ opacity: 0.3, color: "var(--primary)" }} />
          <div>
            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, color: "var(--text-primary)" }}>No Bookmarks</h3>
            <p style={{ fontSize: "0.85rem", marginTop: "0.25rem" }}>
              Pin ideas, notes, or recordings from the dashboard or captures view to see them here.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {favorites.map((item) => {
            const hasScore = item.category === "Idea" && item.analysis?.score > 0;
            return (
              <div 
                key={item._id} 
                className="glass-card idea-card"
                onClick={() => {
                  if (item.category === "Note" && !item.audioPath) {
                    setActivePage("notes");
                  } else {
                    setSelectedIdeaId(item._id);
                    setActivePage("details");
                  }
                }}
                style={{ cursor: "pointer" }}
              >
                <div>
                  <div className="idea-card-header">
                    <span className={`badge ${getCategoryBadgeClass(item.category)}`}>
                      {getCategoryIcon(item.category)}
                      <span style={{ marginLeft: "0.25rem" }}>{item.category}</span>
                    </span>
                    {item.reminderStatus && (
                      <span className={`badge badge-status-${item.reminderStatus === "completed" ? "completed" : "uploaded"}`} style={{ fontSize: "0.6rem" }}>
                        {item.reminderStatus}
                      </span>
                    )}
                  </div>

                  <h3 className="idea-card-title">
                    {item.title || "Untitled Capture"}
                  </h3>

                  <p className="idea-card-summary">
                    {item.summary || item.transcript || "No transcript detail available."}
                  </p>
                </div>

                <div className="idea-card-footer">
                  <span style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontFamily: "var(--font-mono)" }}>
                    <Calendar size={11} />
                    {formatDate(item.createdAt)}
                  </span>

                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    {hasScore && (
                      <div className="ai-score-badge" style={{ border: "1.5px solid #1A1A1A", color: "var(--text-primary)", background: "#FFF", borderRadius: "4px" }}>
                        <TrendingUp size={12} style={{ color: "var(--primary)" }} />
                        <span style={{ fontFamily: "var(--font-mono)" }}>{item.analysis.score}</span>
                      </div>
                    )}
                    <button 
                      style={{ 
                        background: "none", 
                        border: "none", 
                        color: "var(--primary)", 
                        cursor: "pointer", 
                        padding: "0.25rem",
                        display: "flex",
                        alignItems: "center"
                      }}
                      onClick={(e) => handleUnbookmark(item._id, e)}
                      title="Remove Bookmark"
                    >
                      <Heart size={14} fill="var(--primary)" />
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
