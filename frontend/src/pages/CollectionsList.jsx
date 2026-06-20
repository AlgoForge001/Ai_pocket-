import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Folder, 
  FolderOpen, 
  Plus, 
  Search, 
  Trash2, 
  ChevronLeft, 
  PlusCircle, 
  Calendar, 
  AlertCircle, 
  XCircle, 
  X, 
  FileText, 
  Lightbulb, 
  Bell, 
  Layers,
  ChevronRight,
  Sparkles
} from "lucide-react";

export default function CollectionsList({ setActivePage, setSelectedIdeaId }) {
  const [collections, setCollections] = useState([]);
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Navigation states
  const [activeCollection, setActiveCollection] = useState(null); // Collection object if viewing details

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderDesc, setNewFolderDesc] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const [showAddCaptureModal, setShowAddCaptureModal] = useState(false);
  const [captureSearchQuery, setCaptureSearchQuery] = useState("");

  // Fetch collections
  const fetchCollections = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("http://localhost:3000/api/collections");
      if (res.data && res.data.success) {
        setCollections(res.data.collections);
        // If we are currently viewing a collection, update its state
        if (activeCollection) {
          const updated = res.data.collections.find(c => c._id === activeCollection._id);
          if (updated) setActiveCollection(updated);
        }
      }
    } catch (err) {
      console.error("Failed to load collections:", err);
      setError("Unable to load collections. Check if your server is running.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch all ideas (for adding to collections)
  const fetchAllIdeas = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/ideas");
      if (res.data && res.data.success) {
        setIdeas(res.data.ideas);
      }
    } catch (err) {
      console.error("Failed to load ideas:", err);
    }
  };

  useEffect(() => {
    fetchCollections();
    fetchAllIdeas();
  }, []);

  // Create Collection
  const handleCreateCollection = async (e) => {
    e.preventDefault();
    if (newFolderName.trim() === "") return;

    try {
      setIsCreating(true);
      const res = await axios.post("http://localhost:3000/api/collections", {
        name: newFolderName,
        description: newFolderDesc,
        ideas: []
      });
      if (res.data && res.data.success) {
        setCollections([res.data.collection, ...collections]);
        setNewFolderName("");
        setNewFolderDesc("");
        setShowCreateModal(false);
      }
    } catch (err) {
      console.error("Collection creation failed:", err);
      alert("Failed to create collection.");
    } finally {
      setIsCreating(false);
    }
  };

  // Delete Collection
  const handleDeleteCollection = async (id, name, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete the folder "${name}"? Captures inside it will NOT be deleted.`)) {
      return;
    }

    try {
      const res = await axios.delete(`http://localhost:3000/api/collections/${id}`);
      if (res.data && res.data.success) {
        setCollections(collections.filter(c => c._id !== id));
        if (activeCollection && activeCollection._id === id) {
          setActiveCollection(null);
        }
      }
    } catch (err) {
      console.error("Delete collection failed:", err);
      alert("Failed to delete folder.");
    }
  };

  // Add Idea to Collection
  const handleAddIdeaToCollection = async (ideaId) => {
    if (!activeCollection) return;
    try {
      const res = await axios.put(`http://localhost:3000/api/collections/${activeCollection._id}`, {
        action: "add",
        ideaId
      });
      if (res.data && res.data.success) {
        // Update collections
        setCollections(collections.map(c => c._id === activeCollection._id ? res.data.collection : c));
        setActiveCollection(res.data.collection);
        setShowAddCaptureModal(false);
      }
    } catch (err) {
      console.error("Failed to add idea to collection:", err);
      alert("Failed to add capture.");
    }
  };

  // Remove Idea from Collection
  const handleRemoveIdeaFromCollection = async (ideaId, e) => {
    if (e) e.stopPropagation();
    if (!activeCollection) return;

    try {
      const res = await axios.put(`http://localhost:3000/api/collections/${activeCollection._id}`, {
        action: "remove",
        ideaId
      });
      if (res.data && res.data.success) {
        // Update collections
        setCollections(collections.map(c => c._id === activeCollection._id ? res.data.collection : c));
        setActiveCollection(res.data.collection);
      }
    } catch (err) {
      console.error("Failed to remove idea from collection:", err);
      alert("Failed to remove capture.");
    }
  };

  // Date formatter
  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    });
  };

  // Icons based on category
  const getCategoryIcon = (category) => {
    switch (category) {
      case "Idea": return <Lightbulb size={13} />;
      case "Note": return <FileText size={13} />;
      case "Reminder": return <Bell size={13} />;
      default: return <Layers size={13} />;
    }
  };

  // Color classes for category badges
  const getCategoryBadgeClass = (category) => {
    switch (category) {
      case "Idea": return "badge-cat-idea";
      case "Note": return "badge-cat-note";
      case "Reminder": return "badge-cat-reminder";
      default: return "badge-cat-other";
    }
  };

  // Filter collections by search query
  const filteredCollections = collections.filter(c => {
    const query = searchQuery.toLowerCase();
    const nameMatch = c.name?.toLowerCase().includes(query);
    const descMatch = c.description?.toLowerCase().includes(query);
    return nameMatch || descMatch;
  });

  // Filter ideas to list only those NOT in the active collection
  const ideasAvailableToAdd = ideas.filter(idea => {
    if (!activeCollection) return false;
    const isAlreadyInCollection = activeCollection.ideas?.some(item => item._id === idea._id || item === idea._id);
    if (isAlreadyInCollection) return false;

    // Apply manual search query inside add-capture modal
    if (captureSearchQuery) {
      const q = captureSearchQuery.toLowerCase();
      const matchTitle = idea.title?.toLowerCase().includes(q);
      const matchTranscript = idea.transcript?.toLowerCase().includes(q);
      return matchTitle || matchTranscript;
    }
    return true;
  });

  // Render detail view of a collection
  if (activeCollection) {
    return (
      <div>
        <div style={{ marginBottom: "1.5rem" }}>
          <button 
            className="btn btn-secondary" 
            onClick={() => {
              setActiveCollection(null);
              fetchCollections(); // Refresh counts
            }}
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: "0.4rem 0.8rem", fontSize: "0.85rem" }}
          >
            <ChevronLeft size={16} />
            Back to Collections
          </button>
        </div>

        {/* Collection details banner header */}
        <div className="glass-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "1.5rem", marginBottom: "2rem", backgroundColor: "var(--bg-sidebar)" }}>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <div style={{
              width: "48px",
              height: "48px",
              backgroundColor: "var(--secondary)",
              border: "1.5px solid #1A1A1A",
              boxShadow: "2px 2px 0px #1A1A1A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "4px"
            }}>
              <FolderOpen size={24} style={{ color: "var(--text-primary)" }} />
            </div>
            <div>
              <h1 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.75rem", lineHeight: 1.2 }}>
                {activeCollection.name}
              </h1>
              <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
                {activeCollection.description || "No description provided."}
              </p>
            </div>
          </div>
          
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button 
              className="btn btn-primary"
              style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem" }}
              onClick={() => {
                setCaptureSearchQuery("");
                setShowAddCaptureModal(true);
              }}
            >
              <Plus size={16} />
              Add Capture
            </button>
            <button 
              className="btn btn-secondary"
              style={{ borderColor: "var(--danger)", color: "var(--danger)", padding: "0.5rem" }}
              onClick={(e) => handleDeleteCollection(activeCollection._id, activeCollection.name, e)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Captures List in Collection */}
        <h2 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.2rem", marginBottom: "1rem" }}>
          Folder Contents ({activeCollection.ideas?.length || 0})
        </h2>

        {(!activeCollection.ideas || activeCollection.ideas.length === 0) ? (
          <div className="glass-card" style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "1rem",
            padding: "4rem",
            textAlign: "center",
            color: "var(--text-muted)"
          }}>
            <Folder size={36} style={{ opacity: 0.3 }} />
            <div>
              <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, color: "var(--text-primary)" }}>Empty Collection</h3>
              <p style={{ fontSize: "0.85rem", marginTop: "0.25rem" }}>
                Add captures (ideas, notes, or reminders) to this collection by clicking "Add Capture" above.
              </p>
            </div>
          </div>
        ) : (
          <div className="glass-card" style={{ padding: 0, overflow: "hidden" }}>
            <table className="recordings-table" style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1.5px solid #1A1A1A", backgroundColor: "#F9F6EE" }}>
                  <th style={{ padding: "0.75rem 1rem", fontFamily: "var(--font-mono)", fontSize: "0.75rem" }}>TITLE</th>
                  <th style={{ padding: "0.75rem 1rem", fontFamily: "var(--font-mono)", fontSize: "0.75rem" }}>CATEGORY</th>
                  <th style={{ padding: "0.75rem 1rem", fontFamily: "var(--font-mono)", fontSize: "0.75rem" }}>CREATION DATE</th>
                  <th style={{ padding: "0.75rem 1rem", fontFamily: "var(--font-mono)", fontSize: "0.75rem", textAlign: "right" }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {activeCollection.ideas.map((idea) => {
                  if (!idea) return null;
                  return (
                    <tr 
                      key={idea._id} 
                      className="recording-row-interactive"
                      style={{ borderBottom: "1px solid #EAE5DB", cursor: "pointer" }}
                      onClick={() => {
                        setSelectedIdeaId(idea._id);
                        setActivePage("details");
                      }}
                    >
                      <td style={{ padding: "0.85rem 1rem", fontWeight: "bold" }}>
                        {idea.title || "Untitled Capture"}
                      </td>
                      <td style={{ padding: "0.85rem 1rem" }}>
                        <span className={`badge ${getCategoryBadgeClass(idea.category)}`} style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                          {getCategoryIcon(idea.category)}
                          {idea.category}
                        </span>
                      </td>
                      <td style={{ padding: "0.85rem 1rem", fontFamily: "var(--font-mono)", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                        {formatDate(idea.createdAt)}
                      </td>
                      <td style={{ padding: "0.85rem 1rem", textAlign: "right" }} onClick={(e) => e.stopPropagation()}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem", color: "var(--danger)", borderColor: "var(--danger)" }}
                          onClick={(e) => handleRemoveIdeaFromCollection(idea._id, e)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal: Add Capture */}
        {showAddCaptureModal && (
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
              maxWidth: "500px",
              background: "#FFFFFF",
              padding: "1.5rem",
              boxShadow: "5px 5px 0px #1A1A1A"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", borderBottom: "1.5px solid #1A1A1A", paddingBottom: "0.5rem" }}>
                <h3 style={{ fontFamily: "var(--font-mono)", fontWeight: "bold", fontSize: "1.1rem" }}>Add Capture to {activeCollection.name}</h3>
                <button 
                  style={{ background: "none", border: "none", cursor: "pointer" }}
                  onClick={() => setShowAddCaptureModal(false)}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Search captures */}
              <div className="form-group" style={{ marginBottom: "1rem" }}>
                <div className="search-input-wrapper">
                  <Search className="search-icon" size={16} />
                  <input
                    type="text"
                    placeholder="Search captures to add..."
                    className="search-input"
                    value={captureSearchQuery}
                    onChange={(e) => setCaptureSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Captures list scrollbox */}
              <div style={{ maxHeight: "300px", overflowY: "auto", border: "1.5px solid #1A1A1A", borderRadius: "4px", backgroundColor: "var(--bg-sidebar)" }}>
                {ideasAvailableToAdd.length === 0 ? (
                  <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                    No captures available to add.
                  </div>
                ) : (
                  ideasAvailableToAdd.map((idea) => (
                    <div 
                      key={idea._id}
                      style={{
                        padding: "0.75rem 1rem",
                        borderBottom: "1px solid #EAE5DB",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        cursor: "pointer",
                        backgroundColor: "#FFFFFF"
                      }}
                      onClick={() => handleAddIdeaToCollection(idea._id)}
                      className="recording-row-interactive"
                    >
                      <div>
                        <div style={{ fontWeight: "bold", fontSize: "0.9rem" }}>{idea.title || "Untitled Capture"}</div>
                        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginTop: "0.2rem" }}>
                          <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
                            {formatDate(idea.createdAt)}
                          </span>
                          <span className={`badge ${getCategoryBadgeClass(idea.category)}`} style={{ fontSize: "0.6rem", padding: "0.1rem 0.25rem" }}>
                            {idea.category}
                          </span>
                        </div>
                      </div>
                      <PlusCircle size={18} style={{ color: "var(--primary)" }} />
                    </div>
                  ))
                )}
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowAddCaptureModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Render Collection Folders List Grid
  return (
    <div>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="page-title">Collections</h1>
          <p className="page-subtitle">Group related voice recordings, notes, and reminders into folders.</p>
        </div>
        <button 
          className="btn btn-primary"
          style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
          onClick={() => setShowCreateModal(true)}
        >
          <Plus size={16} />
          New Folder
        </button>
      </div>

      {/* Controls: Search */}
      <div className="controls-container">
        <div className="search-input-wrapper" style={{ maxWidth: "450px" }}>
          <Search className="search-icon" size={16} />
          <input
            type="text"
            placeholder="Search folders..."
            className="search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Folders list grid */}
      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
          <div className="pulse-glow" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>Loading collections...</div>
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
          <button className="btn btn-primary" onClick={fetchCollections}>Retry Connection</button>
        </div>
      ) : filteredCollections.length === 0 ? (
        <div className="glass-card" style={{
          display: "flex", 
          flexDirection: "column",
          alignItems: "center", 
          gap: "1rem", 
          padding: "4rem", 
          color: "var(--text-muted)",
          textAlign: "center"
        }}>
          <Folder size={36} style={{ opacity: 0.3 }} />
          <div>
            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, color: "var(--text-primary)" }}>No Collections</h3>
            <p style={{ fontSize: "0.85rem", marginTop: "0.25rem" }}>
              {searchQuery ? "No matches. Try a different search." : "Organize your mind. Click 'New Folder' to create a collection!"}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {filteredCollections.map((folder) => (
            <div 
              key={folder._id} 
              className="glass-card collection-folder-card" 
              style={{ 
                display: "flex", 
                flexDirection: "column", 
                justifyContent: "space-between", 
                minHeight: "180px",
                cursor: "pointer",
                position: "relative"
              }}
              onClick={() => setActiveCollection(folder)}
            >
              {/* Folder Design Accent Top */}
              <div style={{
                position: "absolute",
                top: "-10px",
                left: "15px",
                height: "10px",
                width: "60px",
                backgroundColor: "var(--bg-sidebar)",
                borderTop: "1.5px solid #1A1A1A",
                borderLeft: "1.5px solid #1A1A1A",
                borderRight: "1.5px solid #1A1A1A",
                borderTopLeftRadius: "4px",
                borderTopRightRadius: "4px",
                zIndex: 0
              }}></div>
              
              <div style={{ zIndex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="badge badge-cat-other" style={{ backgroundColor: "var(--secondary)" }}>
                    <Folder size={12} />
                    <span style={{ marginLeft: "0.25rem", fontFamily: "var(--font-mono)" }}>Collection</span>
                  </span>
                  <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", fontWeight: "bold", color: "var(--primary)" }}>
                    {folder.ideas?.length || 0} items
                  </span>
                </div>
                
                <h3 style={{ 
                  fontFamily: "var(--font-title)", 
                  fontSize: "1.15rem", 
                  fontWeight: "800", 
                  color: "var(--text-primary)", 
                  marginTop: "0.75rem" 
                }}>
                  {folder.name || "Unnamed Folder"}
                </h3>

                <p style={{ 
                  color: "var(--text-secondary)", 
                  fontSize: "0.8rem", 
                  marginTop: "0.4rem", 
                  overflow: "hidden", 
                  textOverflow: "ellipsis", 
                  display: "-webkit-box", 
                  WebkitLineClamp: 3, 
                  WebkitBoxOrient: "vertical" 
                }}>
                  {folder.description || "No description."}
                </p>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px dashed var(--text-muted)", paddingTop: "0.6rem", marginTop: "1rem", zIndex: 1 }}>
                <span style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontFamily: "var(--font-mono)", fontSize: "0.7rem", color: "var(--text-muted)" }}>
                  <Calendar size={11} />
                  {formatDate(folder.createdAt)}
                </span>
                
                <div style={{ display: "flex", gap: "0.25rem" }} onClick={(e) => e.stopPropagation()}>
                  <button 
                    style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: "0.25rem" }}
                    onClick={(e) => handleDeleteCollection(folder._id, folder.name, e)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Creation Modal */}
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
              <h3 style={{ fontFamily: "var(--font-mono)", fontWeight: "bold", fontSize: "1.1rem" }}>Create New Folder</h3>
              <button 
                style={{ background: "none", border: "none", cursor: "pointer" }}
                onClick={() => setShowCreateModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateCollection} className="settings-form">
              <div className="form-group">
                <label className="form-label">Folder Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="e.g. Side Projects"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  style={{ minHeight: "80px", resize: "none" }}
                  value={newFolderDesc}
                  onChange={(e) => setNewFolderDesc(e.target.value)}
                  placeholder="What will you keep in this folder?"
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
                  {isCreating ? "Creating..." : "Create Folder"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
