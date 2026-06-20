import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Lightbulb, 
  FileText, 
  Bell, 
  Layers, 
  Clock, 
  Calendar, 
  Mic,
  TrendingUp,
  Bookmark,
  ChevronRight
} from "lucide-react";

export default function Dashboard({ setActivePage, setSelectedIdeaId }) {
  const [stats, setStats] = useState({ total: 0, categories: {} });
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userName, setUserName] = useState("Bruce Wayne");
  const [backendStatus, setBackendStatus] = useState("online");
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncTimeText, setSyncTimeText] = useState("2 min ago");
  const [syncDateText, setSyncDateText] = useState("May 20, 2024 - 08:45 AM");

  const toggleFavorite = async (id, currentStatus, e) => {
    if (e) e.stopPropagation();
    try {
      const res = await axios.put(`http://localhost:3000/api/ideas/${id}`, {
        isFavorite: !currentStatus
      });
      if (res.data && res.data.success) {
        setIdeas(ideas.map(item => item._id === id ? { ...item, isFavorite: !currentStatus } : item));
      }
    } catch (err) {
      console.error("Failed to toggle favorite:", err);
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // 1. Fetch Stats
      const statsRes = await axios.get("http://localhost:3000/api/stats");
      if (statsRes.data && statsRes.data.success) {
        setStats(statsRes.data.stats);
      }

      // 2. Fetch all ideas
      const ideasRes = await axios.get("http://localhost:3000/api/ideas");
      if (ideasRes.data && ideasRes.data.success) {
        setIdeas(ideasRes.data.ideas);
      }
      
      setBackendStatus("online");
    } catch (err) {
      console.error("Dashboard failed to load:", err);
      setError("Server disconnected.");
      setBackendStatus("offline");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    
    const savedName = localStorage.getItem("pocket_user_name");
    if (savedName) setUserName(savedName);
  }, []);

  const handleSyncNow = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      const d = new Date();
      setSyncTimeText("Just now");
      setSyncDateText(`${d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })} - ${d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}`);
      fetchDashboardData();
    }, 1200);
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case "Idea": return <Lightbulb size={16} />;
      case "Note": return <FileText size={16} />;
      case "Reminder": return <Bell size={16} />;
      default: return <Layers size={16} />;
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
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  };

  const formatDuration = (sec) => {
    if (!sec) return "00:00";
    const minutes = Math.floor(sec / 60);
    const seconds = Math.floor(sec % 60);
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
  };

  // Get most recent idea
  const recentIdeaItems = ideas.filter(item => item.category === "Idea").slice(0, 4);
  const mostRecentIdea = ideas.find(item => item.category === "Idea") || null;

  return (
    <div>
      {/* Good morning header */}
      <div className="page-header">
        <h1 className="page-title" style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "2rem" }}>
          Good morning, {userName.split(" ")[0]}!
        </h1>
        <p className="page-subtitle">Here's what's happening with your ideas today.</p>
      </div>

      {/* Widget Grid */}
      <div className="widgets-grid">
        <div className="glass-card widget-card">
          <div className="widget-header">
            <span>TOTAL IDEAS</span>
            <div className="widget-icon-box">
              <Lightbulb size={16} />
            </div>
          </div>
          <div className="widget-value">{stats.categories["Idea"] || 0}</div>
          <div className="widget-footer" style={{ color: "var(--primary)" }}>+12 this week</div>
        </div>

        <div className="glass-card widget-card">
          <div className="widget-header">
            <span>TOTAL NOTES</span>
            <div className="widget-icon-box">
              <FileText size={16} />
            </div>
          </div>
          <div className="widget-value">{stats.categories["Note"] || 0}</div>
          <div className="widget-footer" style={{ color: "var(--primary)" }}>+5 this week</div>
        </div>

        <div className="glass-card widget-card">
          <div className="widget-header">
            <span>TOTAL REMINDERS</span>
            <div className="widget-icon-box">
              <Bell size={16} />
            </div>
          </div>
          <div className="widget-value">{stats.categories["Reminder"] || 0}</div>
          <div className="widget-footer" style={{ color: "var(--primary)" }}>+3 this week</div>
        </div>

        <div className="glass-card widget-card">
          <div className="widget-header">
            <span>TOTAL RECORDINGS</span>
            <div className="widget-icon-box">
              <Mic size={16} />
            </div>
          </div>
          <div className="widget-value">{stats.total}</div>
          <div className="widget-footer" style={{ color: "var(--primary)" }}>+15 this week</div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div style={{ display: "flex", flexDirection: "column", gap: "2rem", overflow: "hidden" }}>
        
        {/* Recent Ideas Horizontal Cards slider */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.25rem", color: "var(--text-primary)" }}>
              Recent Ideas
            </h2>
            <button 
              onClick={() => setActivePage("ideas")} 
              style={{ background: "none", border: "none", color: "var(--text-primary)", fontWeight: "bold", fontSize: "0.8rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.2rem" }}
            >
              View All <ChevronRight size={14} />
            </button>
          </div>

          {loading ? (
            <div style={{ display: "flex", height: "230px", alignItems: "center", justifyContent: "center" }}>
              <span className="pulse-glow" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>Loading ideas...</span>
            </div>
          ) : recentIdeaItems.length === 0 ? (
            <div className="glass-card" style={{ height: "150px", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "0.9rem" }}>
              No recent ideas found. Speak an Idea into your device!
            </div>
          ) : (
            <div className="horizontal-cards-slider">
              {recentIdeaItems.map((item) => (
                <div 
                  key={item._id} 
                  className="slider-card"
                  onClick={() => {
                    setSelectedIdeaId(item._id);
                    setActivePage("details");
                  }}
                  style={{ cursor: "pointer", minWidth: "280px", maxWidth: "280px" }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className={`badge ${getCategoryBadgeClass(item.category)}`}>
                      {getCategoryIcon(item.category)}
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <span className="slider-card-date">{formatDate(item.createdAt)}</span>
                      <button
                        onClick={(e) => toggleFavorite(item._id, item.isFavorite, e)}
                        style={{
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          color: item.isFavorite ? "var(--primary)" : "var(--text-muted)",
                          display: "flex",
                          alignItems: "center",
                          padding: 0
                        }}
                      >
                        <Bookmark size={14} fill={item.isFavorite ? "var(--primary)" : "none"} />
                      </button>
                    </div>
                  </div>

                  <h3 className="slider-card-title">{item.title || "Untitled Capture"}</h3>
                  <p className="slider-card-desc">
                    {item.summary || item.transcript || "No transcript details available yet."}
                  </p>

                  <div className="slider-card-footer">
                    {item.analysis?.score > 0 ? (
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem", fontWeight: "bold", color: "var(--primary)" }}>
                        ★ {item.analysis.score}/100
                      </span>
                    ) : (
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>No score</span>
                    )}

                    {/* Tag Badge */}
                    {item.analysis?.businessPotential ? (
                      <span className="outline-tag-pill" style={{ color: "var(--success)", borderColor: "var(--success)" }}>
                        High Potential
                      </span>
                    ) : (
                      <span className="outline-tag-pill" style={{ color: "var(--text-muted)", borderColor: "var(--text-muted)" }}>
                        Idea
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Recordings Outlined Table - Removed */}

      </div>
    </div>
  );
}
