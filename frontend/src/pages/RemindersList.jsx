import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Bell, 
  Plus, 
  Trash2, 
  Calendar, 
  Clock, 
  CheckSquare, 
  Square,
  AlertCircle,
  XCircle,
  X
} from "lucide-react";

export default function RemindersList() {
  const [reminders, setReminders] = useState([]);
  const [activeTab, setActiveTab] = useState("upcoming");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State for Quick Reminder
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const fetchReminders = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("http://localhost:3000/api/ideas?category=Reminder");
      if (res.data && res.data.success) {
        setReminders(res.data.ideas);
      }
    } catch (err) {
      console.error("Failed to fetch reminders:", err);
      setError("Unable to load reminders. Make sure your server is online.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  const handleToggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === "upcoming" ? "completed" : "upcoming";
    try {
      // Optimistic Update
      setReminders(reminders.map(item => item._id === id ? { ...item, reminderStatus: nextStatus } : item));
      
      await axios.put(`http://localhost:3000/api/ideas/${id}`, {
        reminderStatus: nextStatus
      });
    } catch (err) {
      console.error("Toggle reminder failed:", err);
      // Revert if API failed
      setReminders(reminders.map(item => item._id === id ? { ...item, reminderStatus: currentStatus } : item));
      alert("Failed to update status.");
    }
  };

  const handleCreateReminder = async (e) => {
    e.preventDefault();
    if (newTitle.trim() === "") return;
    
    try {
      setIsCreating(true);
      const content = newTime ? `Remind at: ${newTime}` : "No time specified";
      const res = await axios.post("http://localhost:3000/api/ideas", {
        title: newTitle,
        category: "Reminder",
        transcript: content,
        reminderStatus: "upcoming"
      });
      if (res.data && res.data.success) {
        setReminders([res.data.idea, ...reminders]);
        setNewTitle("");
        setNewTime("");
        setShowCreateModal(false);
      }
    } catch (err) {
      console.error("Reminder creation failed:", err);
      alert("Failed to create reminder.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this reminder?")) {
      return;
    }
    try {
      const res = await axios.delete(`http://localhost:3000/api/ideas/${id}`);
      if (res.data && res.data.success) {
        setReminders(reminders.filter(item => item._id !== id));
      }
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete reminder.");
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

  const getCycleBgClass = (index) => {
    const classes = [
      "card-bg-lavender",
      "card-bg-rosered",
      "card-bg-blue",
      "card-bg-green"
    ];
    return classes[index % 4];
  };

  // Filter reminders based on tab
  const filteredReminders = reminders.filter(item => item.reminderStatus === activeTab);

  return (
    <div>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="page-title">Voice Reminders</h1>
          <p className="page-subtitle">Track, complete, and organize your voice-based and text-based reminders.</p>
        </div>
        <button 
          className="btn btn-primary"
          style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
          onClick={() => setShowCreateModal(true)}
        >
          <Plus size={16} />
          Add Reminder
        </button>
      </div>

      {/* Tabs */}
      <div className="controls-container">
        <div className="filter-tabs">
          <button
            className={`filter-tab ${activeTab === "upcoming" ? "active" : ""}`}
            onClick={() => setActiveTab("upcoming")}
          >
            Upcoming Reminders ({reminders.filter(r => r.reminderStatus === "upcoming").length})
          </button>
          <button
            className={`filter-tab ${activeTab === "completed" ? "active" : ""}`}
            onClick={() => setActiveTab("completed")}
          >
            Completed Reminders ({reminders.filter(r => r.reminderStatus === "completed").length})
          </button>
        </div>
      </div>

      {/* Reminders List */}
      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "300px" }}>
          <div className="pulse-glow" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>Loading reminders...</div>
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
          <button className="btn btn-primary" onClick={fetchReminders}>Retry Connection</button>
        </div>
      ) : filteredReminders.length === 0 ? (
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
            <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, color: "var(--text-primary)" }}>
              No {activeTab} reminders
            </h3>
            <p style={{ fontSize: "0.85rem", marginTop: "0.25rem" }}>
              {activeTab === "upcoming" ? "Great job! All your tasks are completed." : "Your completed tasks will show up here."}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid-3">
          {filteredReminders.map((rem, idx) => {
            const isCompleted = rem.reminderStatus === "completed";
            const bgClass = getCycleBgClass(idx);
            return (
              <div 
                key={rem._id} 
                className={`glass-card reminder-card-fixed ${bgClass}`} 
                style={{ 
                  opacity: isCompleted ? 0.6 : 1,
                  transition: "opacity 0.2s"
                }}
              >
                {/* Header Row: Checkbox & Delete button */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                  {/* Brutalist Checkbox */}
                  <button
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: 0,
                      color: "var(--text-primary)",
                      display: "flex",
                      alignItems: "center"
                    }}
                    onClick={() => handleToggleStatus(rem._id, rem.reminderStatus)}
                    title={isCompleted ? "Mark as Upcoming" : "Mark as Completed"}
                  >
                    {isCompleted ? (
                      <CheckSquare size={22} style={{ color: "var(--primary)" }} />
                    ) : (
                      <Square size={22} />
                    )}
                  </button>

                  <button
                    className="btn btn-danger"
                    style={{ padding: "0.3rem 0.5rem", borderRadius: "4px", minHeight: "auto", boxShadow: "1px 1px 0px #1A1A1A" }}
                    onClick={() => handleDelete(rem._id)}
                    title="Delete Reminder"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                {/* Content: Title (clamped) */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", margin: "0.5rem 0", minWidth: 0 }}>
                  <h3 className="reminder-card-title-clamped" style={{ 
                    textDecoration: isCompleted ? "line-through" : "none",
                    color: "var(--text-primary)"
                  }}>
                    {rem.title || "Untitled Reminder"}
                  </h3>
                </div>

                {/* Footer: Date & Time */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", borderTop: "1px dashed rgba(26, 26, 26, 0.2)", paddingTop: "0.5rem", fontSize: "0.75rem", color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                    <Calendar size={11} />
                    <span>{formatDate(rem.createdAt)}</span>
                  </div>
                  {rem.transcript && (
                    <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                      <Clock size={11} />
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {rem.transcript.replace("Remind at: ", "")}
                      </span>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Add Reminder Modal */}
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
              <h3 style={{ fontFamily: "var(--font-mono)", fontWeight: "bold", fontSize: "1.1rem" }}>Add Manual Reminder</h3>
              <button 
                style={{ background: "none", border: "none", cursor: "pointer" }}
                onClick={() => setShowCreateModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateReminder} className="settings-form">
              <div className="form-group">
                <label className="form-label">Reminder Text</label>
                <input
                  type="text"
                  className="form-control"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Call the team at 5pm"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Due Time / Note (Optional)</label>
                <input
                  type="text"
                  className="form-control"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  placeholder="e.g. 5:00 PM / Tomorrow morning"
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
                  {isCreating ? "Saving..." : "Save Reminder"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
