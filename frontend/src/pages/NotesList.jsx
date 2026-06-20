import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  FileText, 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Calendar, 
  Check, 
  X,
  PlusCircle,
  AlertCircle,
  XCircle
} from "lucide-react";

export default function NotesList({ setActivePage, setSelectedIdeaId }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modal State for Creation
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Edit State
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("http://localhost:3000/api/ideas?category=Note");
      if (res.data && res.data.success) {
        setNotes(res.data.ideas);
      }
    } catch (err) {
      console.error("Failed to load notes:", err);
      setError("Unable to load notes. Check if your server is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleCreateNote = async (e) => {
    e.preventDefault();
    if (newTitle.trim() === "" || newContent.trim() === "") return;
    
    try {
      setIsCreating(true);
      const res = await axios.post("http://localhost:3000/api/ideas", {
        title: newTitle,
        category: "Note",
        transcript: newContent
      });
      if (res.data && res.data.success) {
        setNotes([res.data.idea, ...notes]);
        setNewTitle("");
        setNewContent("");
        setShowCreateModal(false);
      }
    } catch (err) {
      console.error("Note creation failed:", err);
      alert("Failed to create note.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleStartEdit = (note) => {
    setEditingId(note._id);
    setEditTitle(note.title);
    setEditContent(note.transcript);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveEdit = async (id) => {
    if (editTitle.trim() === "" || editContent.trim() === "") return;
    try {
      setIsSavingEdit(true);
      const res = await axios.put(`http://localhost:3000/api/ideas/${id}`, {
        title: editTitle,
        transcript: editContent
      });
      if (res.data && res.data.success) {
        setNotes(notes.map(note => note._id === id ? { ...note, title: editTitle, transcript: editContent, summary: editContent } : note));
        setEditingId(null);
      }
    } catch (err) {
      console.error("Edit save failed:", err);
      alert("Failed to save changes.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title || 'this note'}"?`)) {
      return;
    }
    try {
      const res = await axios.delete(`http://localhost:3000/api/ideas/${id}`);
      if (res.data && res.data.success) {
        setNotes(notes.filter(note => note._id !== id));
      }
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete note.");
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

  const filteredNotes = notes.filter(note => {
    const query = searchQuery.toLowerCase();
    const matchTitle = note.title?.toLowerCase().includes(query);
    const matchContent = note.transcript?.toLowerCase().includes(query);
    return matchTitle || matchContent;
  });

  return (
    <div>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="page-title">Personal Notes</h1>
          <p className="page-subtitle">Manage, create, and review normal notes and thoughts.</p>
        </div>
        <button 
          className="btn btn-primary"
          style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
          onClick={() => setShowCreateModal(true)}
        >
          <Plus size={16} />
          Create Note
        </button>
      </div>

      {/* Controls: Search */}
      <div className="controls-container">
        <div className="search-input-wrapper" style={{ maxWidth: "450px" }}>
          <Search className="search-icon" size={16} />
          <input
            type="text"
            placeholder="Search notes..."
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Notes Grid */}
      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
          <div className="pulse-glow" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>Loading notes...</div>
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
          <button className="btn btn-primary" onClick={fetchNotes}>Retry Connection</button>
        </div>
      ) : filteredNotes.length === 0 ? (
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
            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, color: "var(--text-primary)" }}>No Notes Found</h3>
            <p style={{ fontSize: "0.85rem", marginTop: "0.25rem" }}>
              {searchQuery ? "No matches. Try a different search." : "Write a personal note by clicking 'Create Note'!"}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {filteredNotes.map((note) => {
            const isEditing = editingId === note._id;
            return (
              <div 
                key={note._id} 
                className="glass-card" 
                style={{ 
                  display: "flex", 
                  flexDirection: "column", 
                  justifyContent: "space-between", 
                  minHeight: "220px",
                  borderColor: isEditing ? "var(--primary)" : "inherit"
                }}
              >
                {isEditing ? (
                  /* Edit State */
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", flexGrow: 1 }}>
                    <div className="form-group">
                      <input 
                        type="text" 
                        className="form-control"
                        style={{ padding: "0.4rem", fontSize: "0.9rem", fontWeight: "bold" }}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Note title"
                      />
                    </div>
                    <div className="form-group" style={{ flexGrow: 1 }}>
                      <textarea
                        className="form-control"
                        style={{ padding: "0.4rem", fontSize: "0.8rem", minHeight: "80px", resize: "none", fontFamily: "inherit" }}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        placeholder="Write content..."
                      />
                    </div>
                    <div style={{ display: "flex", gap: "0.4rem", justifyContent: "flex-end", marginTop: "0.5rem" }}>
                      <button 
                        className="btn btn-secondary"
                        style={{ padding: "0.3rem 0.6rem" }}
                        onClick={handleCancelEdit}
                      >
                        <X size={12} />
                      </button>
                      <button 
                        className="btn btn-primary"
                        style={{ padding: "0.3rem 0.6rem" }}
                        onClick={() => handleSaveEdit(note._id)}
                        disabled={isSavingEdit}
                      >
                        <Check size={12} />
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Standard Display State */
                  <>
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span className="badge badge-cat-note">
                          <FileText size={12} />
                          <span style={{ marginLeft: "0.25rem" }}>Note</span>
                        </span>
                        {note.audioPath && (
                          <span className="outline-tag-pill" style={{ fontSize: "0.6rem", padding: "0.1rem 0.3rem", color: "var(--primary)", borderColor: "var(--primary)" }}>
                            Voice
                          </span>
                        )}
                      </div>
                      
                      <h3 
                        onClick={() => {
                          if (note.audioPath) {
                            setSelectedIdeaId(note._id);
                            setActivePage("details");
                          }
                        }}
                        style={{ 
                          fontFamily: "var(--font-title)", 
                          fontSize: "1.05rem", 
                          fontWeight: "700", 
                          color: "var(--text-primary)", 
                          marginTop: "0.5rem",
                          cursor: note.audioPath ? "pointer" : "default"
                        }}
                      >
                        {note.title || "Untitled Note"}
                      </h3>

                      <p style={{ color: "var(--text-secondary)", fontSize: "0.8rem", marginTop: "0.4rem", overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 4, WebkitBoxOrient: "vertical" }}>
                        {note.transcript || "No content."}
                      </p>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px dashed var(--text-muted)", paddingTop: "0.6rem", marginTop: "1rem" }}>
                      <span style={{ display: "flex", alignItems: "center", gap: "0.2rem", fontFamily: "var(--font-mono)", fontSize: "0.725rem", color: "var(--text-muted)" }}>
                        <Calendar size={11} />
                        {formatDate(note.createdAt)}
                      </span>
                      
                      <div style={{ display: "flex", gap: "0.25rem" }}>
                        <button 
                          style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: "0.25rem" }}
                          onClick={() => handleStartEdit(note)}
                        >
                          <Edit3 size={13} />
                        </button>
                        <button 
                          style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: "0.25rem" }}
                          onClick={() => handleDelete(note._id, note.title)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Manual Creation Modal (Brutalist Style) */}
      {showCreateModal && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000
        }}>
          <div className="glass-card" style={{
            width: "100%",
            maxWidth: "450px",
            background: "#FFFFFF",
            padding: "1.5rem",
            boxShadow: "5px 5px 0px #1A1A1A"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", borderBottom: "1.5px solid #1A1A1A", paddingBottom: "0.5rem" }}>
              <h3 style={{ fontFamily: "var(--font-mono)", fontWeight: "bold", fontSize: "1.1rem" }}>Create Manual Note</h3>
              <button 
                style={{ background: "none", border: "none", cursor: "pointer" }}
                onClick={() => setShowCreateModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateNote} className="settings-form">
              <div className="form-group">
                <label className="form-label">Note Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Shopping List"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Content</label>
                <textarea
                  className="form-control"
                  style={{ minHeight: "120px", resize: "none" }}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Write details..."
                  required
                />
              </div>

              <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "0.5rem" }}>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={isCreating}
                >
                  {isCreating ? "Saving..." : "Save Note"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
