import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  LayoutDashboard, 
  Lightbulb, 
  Mic, 
  Settings as SettingsIcon, 
  FileText,
  Bell,
  Heart,
  FolderOpen,
  BarChart3,
  HelpCircle,
  LogOut,
  Search,
  ChevronDown,
  ChevronLeft,
  Menu
} from "lucide-react";

import Dashboard from "./pages/Dashboard";
import IdeasList from "./pages/IdeasList";
import IdeaDetails from "./pages/IdeaDetails";
import Recordings from "./pages/Recordings";
import Settings from "./pages/Settings";
import NotesList from "./pages/NotesList";
import RemindersList from "./pages/RemindersList";
import FavoritesList from "./pages/FavoritesList";
import CollectionsList from "./pages/CollectionsList";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";


export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [selectedIdeaId, setSelectedIdeaId] = useState(null);
  const [backendStatus, setBackendStatus] = useState("offline");
  const [globalSearch, setGlobalSearch] = useState("");
  const [userName, setUserName] = useState("Bruce Wayne");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Check Backend Server Status
  const checkBackendHealth = async () => {
    try {
      const res = await axios.get("http://localhost:3000/");
      if (res.data && res.data.status === "ok") {
        setBackendStatus("online");
      } else {
        setBackendStatus("offline");
      }
    } catch (err) {
      setBackendStatus("offline");
    }
  };

  useEffect(() => {
    checkBackendHealth();
    const interval = setInterval(checkBackendHealth, 10000);
    
    // Read custom username if saved in settings
    const savedName = localStorage.getItem("pocket_user_name");
    if (savedName) setUserName(savedName);

    return () => clearInterval(interval);
  }, []);

  // Listen to local storage changes to keep username synced
  useEffect(() => {
    const handleStorageChange = () => {
      const savedName = localStorage.getItem("pocket_user_name");
      if (savedName) setUserName(savedName);
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setGlobalSearch(val);
    if (activePage !== "ideas" && activePage !== "details") {
      setActivePage("ideas");
    }
  };

  const handleComingSoon = (featureName) => {
    alert(`"${featureName}" is part of Version 2/3 roadmap and will be fully integrated soon!`);
  };

  const renderActivePage = () => {
    switch (activePage) {
      case "dashboard":
        return (
          <Dashboard 
            setActivePage={setActivePage} 
            setSelectedIdeaId={setSelectedIdeaId} 
          />
        );
      case "ideas":
        return (
          <IdeasList 
            setActivePage={setActivePage} 
            setSelectedIdeaId={setSelectedIdeaId} 
            searchQuery={globalSearch}
            setSearchQuery={setGlobalSearch}
          />
        );
      case "details":
        return (
          <IdeaDetails 
            selectedId={selectedIdeaId} 
            setActivePage={setActivePage} 
          />
        );
      case "recordings":
        return <Recordings />;
      case "settings":
        return <Settings />;
      case "notes":
        return (
          <NotesList 
            setActivePage={setActivePage} 
            setSelectedIdeaId={setSelectedIdeaId} 
          />
        );
      case "reminders":
        return <RemindersList />;
      case "favorites":
        return (
          <FavoritesList 
            setActivePage={setActivePage} 
            setSelectedIdeaId={setSelectedIdeaId} 
          />
        );
      case "collections":
        return (
          <CollectionsList 
            setActivePage={setActivePage} 
            setSelectedIdeaId={setSelectedIdeaId} 
          />
        );
      case "analytics":
        return <AnalyticsDashboard />;
      default:
        return (
          <Dashboard 
            setActivePage={setActivePage} 
            setSelectedIdeaId={setSelectedIdeaId} 
          />
        );
    }
  };

  return (
    <div className="app-container">
      
      {/* Sidebar Navigation */}
      <aside className={`sidebar ${isSidebarCollapsed ? "collapsed" : ""}`}>
        <div className="logo-container" style={{ display: "flex", justifyContent: isSidebarCollapsed ? "center" : "space-between", alignItems: "center", width: "100%" }}>
          {!isSidebarCollapsed && (
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <div className="logo-icon">
                {/* SVG Flame icon matching image.png */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C11.5 2 10.9 2.5 10.6 3.1C8.2 7.7 5 10 5 14C5 17.9 8.1 21 12 21C15.9 21 19 17.9 19 14C19 9.5 16 7.5 13.4 3.1C13.1 2.5 12.5 2 12 2ZM12 18.5C10.1 18.5 8.5 16.9 8.5 15C8.5 13.9 9.5 12.5 11.2 10.5C11.6 10 12.4 10 12.8 10.5C14.5 12.5 15.5 13.9 15.5 15C15.5 16.9 13.9 18.5 12 18.5Z"/>
                </svg>
              </div>
              <span className="logo-text">AI Pocket<br/>Recorder</span>
            </div>
          )}
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} 
            className="sidebar-toggle-btn"
            title={isSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isSidebarCollapsed ? (
              <Menu size={16} />
            ) : (
              <ChevronLeft size={16} />
            )}
          </button>
        </div>

        <nav className="nav-links">
          <li>
            <div
              className={`nav-link-item ${activePage === "dashboard" ? "active" : ""}`}
              onClick={() => setActivePage("dashboard")}
            >
              <LayoutDashboard size={16} />
              <span>Home</span>
            </div>
          </li>
          <li>
            <div
              className={`nav-link-item ${activePage === "ideas" || activePage === "details" ? "active" : ""}`}
              onClick={() => setActivePage("ideas")}
            >
              <Lightbulb size={16} />
              <span>Ideas</span>
            </div>
          </li>
          <li>
            <div
              className={`nav-link-item ${activePage === "recordings" ? "active" : ""}`}
              onClick={() => setActivePage("recordings")}
            >
              <Mic size={16} />
              <span>Recordings</span>
            </div>
          </li>
          
          {/* Version 2 Active Links */}
          <li>
            <div
              className={`nav-link-item ${activePage === "notes" ? "active" : ""}`}
              onClick={() => setActivePage("notes")}
            >
              <FileText size={16} />
              <span>Notes</span>
            </div>
          </li>
          <li>
            <div
              className={`nav-link-item ${activePage === "reminders" ? "active" : ""}`}
              onClick={() => setActivePage("reminders")}
            >
              <Bell size={16} />
              <span>Reminders</span>
            </div>
          </li>
          <li>
            <div
              className={`nav-link-item ${activePage === "favorites" ? "active" : ""}`}
              onClick={() => setActivePage("favorites")}
            >
              <Heart size={16} />
              <span>Favorites</span>
            </div>
          </li>
          <li>
            <div
              className={`nav-link-item ${activePage === "collections" ? "active" : ""}`}
              onClick={() => setActivePage("collections")}
            >
              <FolderOpen size={16} />
              <span>Collections</span>
            </div>
          </li>
          <li>
            <div
              className={`nav-link-item ${activePage === "analytics" ? "active" : ""}`}
              onClick={() => setActivePage("analytics")}
            >
              <BarChart3 size={16} />
              <span>Analytics</span>
            </div>
          </li>
          
          {/* Active Settings */}
          <li>
            <div
              className={`nav-link-item ${activePage === "settings" ? "active" : ""}`}
              onClick={() => setActivePage("settings")}
            >
              <SettingsIcon size={16} />
              <span>Settings</span>
            </div>
          </li>

          {/* Help & Logout */}
          <li>
            <div className="nav-link-item" onClick={() => handleComingSoon("Help & Support Desk")}>
              <HelpCircle size={16} />
              <span>Help & Support</span>
            </div>
          </li>
          <li>
            <div className="nav-link-item" onClick={() => handleComingSoon("User Logout")}>
              <LogOut size={16} />
              <span>Logout</span>
            </div>
          </li>
        </nav>


      </aside>

      {/* Page Frame (Banner Header + Content View) */}
      <div className="page-frame">
        
        {/* Yellow Search and Profile Banner Header */}
        <header className="top-header-banner">
          
          {/* Brutalist Search Bar */}
          <div className="search-container-brutal">
            <Search className="search-icon-brutal" size={16} />
            <input
              type="text"
              className="search-input-brutal"
              placeholder="Search ideas, transcripts, categories..."
              value={globalSearch}
              onChange={handleSearchChange}
            />
          </div>

          <div className="header-right-widgets">
            
            {/* Notification Bell Outline */}
            <button className="notification-bell-btn" onClick={() => handleComingSoon("Notifications")}>
              <Bell size={18} />
            </button>

            {/* Profile badge */}
            <div className="profile-card-badge" onClick={() => setActivePage("settings")}>
              <div className="profile-avatar-box">
                {/* Embedded simple pixel avatar */}
                <svg width="100%" height="100%" viewBox="0 0 32 32">
                  <rect width="32" height="32" fill="#FBBF24"/>
                  {/* Face outline */}
                  <rect x="8" y="8" width="16" height="16" fill="#F59E0B" stroke="#1A1A1A" strokeWidth="1.5"/>
                  {/* Hair */}
                  <rect x="6" y="4" width="20" height="6" fill="#1A1A1A"/>
                  {/* Eyes */}
                  <rect x="11" y="13" width="2" height="2" fill="#1A1A1A"/>
                  {/* Glasses */}
                  <rect x="10" y="12" width="4" height="4" fill="none" stroke="#1A1A1A" strokeWidth="1.5"/>
                  <rect x="18" y="12" width="4" height="4" fill="none" stroke="#1A1A1A" strokeWidth="1.5"/>
                  <line x1="14" y1="14" x2="18" y2="14" stroke="#1A1A1A" strokeWidth="1.5"/>
                  {/* Smile */}
                  <path d="M12 20 Q16 23 20 20" fill="none" stroke="#1A1A1A" strokeWidth="1.5"/>
                </svg>
              </div>
              <div className="profile-info-text">
                <span className="profile-name-bold">{userName}</span>
                <span className="profile-role-sub">Story Seeker</span>
              </div>
              <ChevronDown size={14} style={{ color: "var(--text-muted)", marginLeft: "0.25rem" }} />
            </div>

          </div>

        </header>

        {/* Content View */}
        <main className="main-content">
          {renderActivePage()}
        </main>

      </div>
      
    </div>
  );
}
