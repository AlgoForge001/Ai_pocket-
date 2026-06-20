import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Play, 
  Trash2, 
  Clock, 
  Calendar, 
  Music, 
  Tag, 
  Search,
  AlertCircle,
  XCircle
} from "lucide-react";
import AudioPlayer from "../components/AudioPlayer";

export default function Recordings() {
  const [recordings, setRecordings] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRecordings = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("http://localhost:3000/api/ideas");
      if (res.data && res.data.success) {
        const withAudio = res.data.ideas.filter(item => item.audioPath);
        setRecordings(withAudio);
      }
    } catch (err) {
      console.error("Failed to load recordings:", err);
      setError("Unable to load recordings. Make sure your server is online.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecordings();
  }, []);

  const handleDelete = async (id, fileName) => {
    if (!window.confirm(`Are you sure you want to delete the recording "${fileName}"?`)) {
      return;
    }
    try {
      const res = await axios.delete(`http://localhost:3000/api/ideas/${id}`);
      if (res.data && res.data.success) {
        setRecordings(recordings.filter(item => item._id !== id));
      }
    } catch (err) {
      console.error("Failed to delete recording:", err);
      alert("Error deleting recording file.");
    }
  };

  const getAudioFilename = (pathStr) => {
    if (!pathStr) return "unknown_audio.wav";
    return pathStr.split(/[\\/]/).pop();
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    });
  };

  const formatDuration = (sec) => {
    if (!sec) return "00:00";
    const minutes = Math.floor(sec / 60);
    const seconds = Math.floor(sec % 60);
    return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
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

  const filteredRecordings = recordings.filter(rec => {
    const filename = getAudioFilename(rec.audioPath).toLowerCase();
    const title = rec.title?.toLowerCase() || "";
    const category = rec.category.toLowerCase();
    const query = searchQuery.toLowerCase();
    
    return filename.includes(query) || title.includes(query) || category.includes(query);
  });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Audio Recordings</h1>
        <p className="page-subtitle">Manage raw WAV files captured and uploaded by your ESP32 device.</p>
      </div>

      {/* Search Filter */}
      <div className="controls-container">
        <div className="search-input-wrapper" style={{ maxWidth: "400px" }}>
          <Search className="search-icon" size={16} />
          <input
            type="text"
            placeholder="Search by file name or category..."
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Recordings List */}
      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
          <div className="pulse-glow" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>Loading recordings...</div>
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
            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800 }}>Connection Error</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{error}</p>
          </div>
          <button className="btn btn-primary" onClick={fetchRecordings}>Retry Connection</button>
        </div>
      ) : filteredRecordings.length === 0 ? (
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
            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, color: "var(--text-primary)" }}>No Recordings Found</h3>
            <p style={{ fontSize: "0.85rem", marginTop: "0.25rem" }}>
              {searchQuery ? "Try refining your search filter." : "Speak into your hardware device to create recordings."}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {filteredRecordings.map((rec) => {
            const fileName = getAudioFilename(rec.audioPath);
            const bgClass = getCategoryBgClass(rec.category);
            return (
              <div 
                key={rec._id} 
                className={`glass-card recording-card-fixed ${bgClass}`}
              >
                
                {/* Header Information Row */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", width: "100%" }}>
                  <span className={`badge ${getCategoryBadgeClass(rec.category)}`}>
                    <Music size={12} style={{ marginRight: "0.25rem" }} />
                    {rec.category}
                  </span>
                  
                  <button
                    className="btn btn-danger"
                    style={{ padding: "0.3rem 0.5rem", borderRadius: "4px", minHeight: "auto", boxShadow: "1px 1px 0px #1A1A1A" }}
                    onClick={() => handleDelete(rec._id, fileName)}
                    title="Delete recording file"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                {/* Main Content Area */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", margin: "0.5rem 0", minWidth: 0 }}>
                  <h4 className="recording-card-filename" title={fileName}>
                    {fileName}
                  </h4>
                  {rec.title ? (
                    <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: "600", marginTop: "0.15rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      "{rec.title}"
                    </div>
                  ) : (
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontStyle: "italic", marginTop: "0.15rem" }}>
                      No AI title
                    </div>
                  )}
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "0.725rem", color: "var(--text-secondary)", marginTop: "0.35rem", fontFamily: "var(--font-mono)" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
                      <Calendar size={11} />
                      {formatDate(rec.createdAt)}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "0.2rem" }}>
                      <Clock size={11} />
                      {formatDuration(rec.duration)}
                    </span>
                  </div>
                </div>

                {/* Custom Audio Player */}
                <div style={{ width: "100%", borderTop: "1px dashed rgba(26, 26, 26, 0.2)", paddingTop: "0.5rem" }}>
                  <AudioPlayer audioPath={rec.audioPath} />
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
