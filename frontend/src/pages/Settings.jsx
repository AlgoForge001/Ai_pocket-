import React, { useState, useEffect } from "react";
import { 
  User, 
  Cpu, 
  Brain, 
  Sun, 
  Moon, 
  Save, 
  Check, 
  RotateCw,
  Info
} from "lucide-react";

export default function Settings() {
  const [userName, setUserName] = useState("Bruce Wayne");
  const [deviceName, setDeviceName] = useState("AI Pocket Device v1");
  const [aiMode, setAiMode] = useState("detailed");
  const [summaryStyle, setSummaryStyle] = useState("bullets");
  
  // Theme state
  const [isLightMode, setIsLightMode] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState("Synced successfully");
  const [isSaved, setIsSaved] = useState(false);

  // Initialize values from localStorage on mount
  useEffect(() => {
    const savedName = localStorage.getItem("pocket_user_name");
    if (savedName) setUserName(savedName);
    else setUserName("Bruce Wayne");
    
    const savedDevice = localStorage.getItem("pocket_device_name");
    if (savedDevice) setDeviceName(savedDevice);
    
    const savedAiMode = localStorage.getItem("pocket_ai_mode");
    if (savedAiMode) setAiMode(savedAiMode);
    
    const savedStyle = localStorage.getItem("pocket_summary_style");
    if (savedStyle) setSummaryStyle(savedStyle);

    // Theme initialization
    const theme = localStorage.getItem("pocket_theme");
    const light = theme === "light";
    setIsLightMode(light);
    if (light) {
      document.body.classList.add("light-theme");
    } else {
      document.body.classList.remove("light-theme");
    }
  }, []);

  const handleThemeToggle = () => {
    const nextMode = !isLightMode;
    setIsLightMode(nextMode);
    if (nextMode) {
      document.body.classList.add("light-theme");
      localStorage.setItem("pocket_theme", "light");
    } else {
      document.body.classList.remove("light-theme");
      localStorage.setItem("pocket_theme", "dark");
    }
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setIsSaved(true);
    
    localStorage.setItem("pocket_user_name", userName);
    localStorage.setItem("pocket_device_name", deviceName);
    localStorage.setItem("pocket_ai_mode", aiMode);
    localStorage.setItem("pocket_summary_style", summaryStyle);

    // Dispatch a dummy storage event so App.jsx notices the username change instantly!
    window.dispatchEvent(new Event("storage"));

    setTimeout(() => {
      setIsSaved(false);
    }, 2000);
  };

  const handleManualSync = () => {
    setIsSyncing(true);
    setSyncStatus("Querying device...");
    setTimeout(() => {
      setIsSyncing(false);
      setSyncStatus(`Sync successful: ${new Date().toLocaleTimeString()}`);
    }, 1200);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Configure your profile, connect hardware devices, and manage AI preferences.</p>
      </div>

      <div className="grid-2">
        {/* Left Side: General Profile & AI preferences */}
        <form className="glass-card settings-form" onSubmit={handleSaveSettings}>
          <h2 className="section-title">
            <User size={18} style={{ color: "var(--primary)" }} />
            User Settings
          </h2>

          <div className="form-group">
            <label className="form-label">User Name</label>
            <input 
              type="text" 
              className="form-control" 
              value={userName} 
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. Bruce Wayne"
              required
            />
          </div>

          <h2 className="section-title" style={{ marginTop: "1rem" }}>
            <Brain size={18} style={{ color: "var(--primary)" }} />
            AI Processing Settings
          </h2>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Analysis Mode</label>
              <select 
                className="form-control"
                style={{ padding: "0.5rem" }}
                value={aiMode}
                onChange={(e) => setAiMode(e.target.value)}
              >
                <option value="detailed">Detailed (Business potential + features)</option>
                <option value="simple">Simple Summary Only</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Summary Style</label>
              <select 
                className="form-control"
                style={{ padding: "0.5rem" }}
                value={summaryStyle}
                onChange={(e) => setSummaryStyle(e.target.value)}
              >
                <option value="bullets">Bulleted List</option>
                <option value="paragraph">Paragraph Text</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
            <button type="submit" className="btn btn-primary" style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              {isSaved ? (
                <>
                  <Check size={16} />
                  Settings Saved
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right Side: Device Sync & Theme Options */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          
          {/* Device Sync Card */}
          <div className="glass-card">
            <h2 className="section-title">
              <Cpu size={18} style={{ color: "var(--primary)" }} />
              Device Sync Settings
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.8rem", marginBottom: "1rem" }}>
              Manage synchronization between your handheld ESP32 mic recorder and this dashboard.
            </p>

            <div className="form-group" style={{ marginBottom: "0.75rem" }}>
              <label className="form-label">Device Identifier Name</label>
              <input 
                type="text" 
                className="form-control" 
                value={deviceName} 
                onChange={(e) => setDeviceName(e.target.value)}
                placeholder="e.g. AI Pocket Device v1"
              />
            </div>

            <div style={{ 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "center",
              backgroundColor: "var(--bg-sidebar)",
              border: "1.5px solid #1A1A1A",
              padding: "0.5rem 0.75rem",
              borderRadius: "6px",
              fontSize: "0.75rem",
              color: "var(--text-primary)"
            }}>
              <span>Last Sync Status:</span>
              <span style={{ color: syncStatus.includes("successful") || syncStatus.includes("successful") ? "var(--success)" : "var(--primary)", fontWeight: "700", fontFamily: "var(--font-mono)" }}>
                {syncStatus}
              </span>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
              <button 
                className="btn btn-secondary" 
                style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
                onClick={handleManualSync}
                disabled={isSyncing}
                type="button"
              >
                <RotateCw size={12} className={isSyncing ? "pulse-glow" : ""} />
                {isSyncing ? "Syncing..." : "Sync Device Now"}
              </button>
            </div>
          </div>

          {/* Theme Option Card */}
          <div className="glass-card">
            <h2 className="section-title">
              {isLightMode ? <Sun size={18} style={{ color: "var(--primary)" }} /> : <Moon size={18} style={{ color: "var(--primary)" }} />}
              Appearance Settings
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.8rem", marginBottom: "1rem" }}>
              Toggle the theme styling interface between sleek neon dark layout and high-contrast light mode.
            </p>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)", fontWeight: "500" }}>
                Currently in: <strong style={{ color: "var(--text-primary)" }}>{isLightMode ? "Light Theme" : "Dark Theme"}</strong>
              </span>
              <button type="button" className="btn btn-secondary" onClick={handleThemeToggle}>
                {isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"}
              </button>
            </div>
          </div>

          {/* Info Card */}
          <div className="glass-card" style={{ display: "flex", gap: "0.5rem", background: "var(--bg-sidebar)", padding: "0.75rem" }}>
            <Info size={18} style={{ color: "var(--primary)", flexShrink: 0 }} />
            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", lineHeight: "1.4" }}>
              <strong>AI Pocket Dashboard v1.0.0 (MVP)</strong>
              <div style={{ marginTop: "0.15rem" }}>
                Redesigned to brutalist retro specifications using Space Mono monospace metrics.
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
