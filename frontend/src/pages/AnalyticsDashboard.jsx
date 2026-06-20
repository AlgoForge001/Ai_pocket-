import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  TrendingUp, 
  BarChart3, 
  Sparkles, 
  Clock, 
  Award, 
  Download, 
  AlertCircle,
  Activity,
  Heart,
  ChevronRight
} from "lucide-react";

export default function AnalyticsDashboard() {
  const [ideas, setIdeas] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const ideasRes = await axios.get("http://localhost:3000/api/ideas");
      const collectionsRes = await axios.get("http://localhost:3000/api/collections");

      if (ideasRes.data && ideasRes.data.success) {
        setIdeas(ideasRes.data.ideas);
      }
      if (collectionsRes.data && collectionsRes.data.success) {
        setCollections(collectionsRes.data.collections);
      }
    } catch (err) {
      console.error("Failed to load analytics data:", err);
      setError("Unable to load analytics data. Verify backend is active.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ── Calculation Helpers ──

  // 1. General Metrics
  const totalCaptures = ideas.length;
  const voiceCaptures = ideas.filter(i => i.audioPath).length;
  const textCaptures = totalCaptures - voiceCaptures;

  const voiceDurations = ideas.filter(i => i.duration > 0).map(i => i.duration);
  const avgDuration = voiceDurations.length > 0 
    ? (voiceDurations.reduce((sum, val) => sum + val, 0) / voiceDurations.length).toFixed(1) 
    : "0.0";

  // 2. Average AI Viability Score
  const ideasWithScores = ideas.filter(i => i.category === "Idea" && i.analysis?.score > 0);
  const avgScore = ideasWithScores.length > 0
    ? Math.round(ideasWithScores.reduce((sum, val) => sum + val.analysis.score, 0) / ideasWithScores.length)
    : 0;

  // 3. Highest Viability Idea
  const highestViabilityIdea = ideasWithScores.length > 0
    ? [...ideasWithScores].sort((a, b) => b.analysis.score - a.analysis.score)[0]
    : null;

  // 4. Category Split Counts
  const categoryCounts = { Idea: 0, Note: 0, Reminder: 0, Other: 0 };
  ideas.forEach(item => {
    if (categoryCounts[item.category] !== undefined) {
      categoryCounts[item.category]++;
    } else {
      categoryCounts.Other++;
    }
  });

  // 5. Activity by Month (Past 6 Months)
  const getPast6MonthsData = () => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        label: d.toLocaleString("default", { month: "short" }),
        monthNum: d.getMonth(),
        year: d.getFullYear(),
        count: 0
      });
    }

    ideas.forEach(idea => {
      const ideaDate = new Date(idea.createdAt);
      months.forEach(m => {
        if (ideaDate.getMonth() === m.monthNum && ideaDate.getFullYear() === m.year) {
          m.count++;
        }
      });
    });

    return months;
  };

  const monthlyActivity = getPast6MonthsData();
  const maxMonthlyCount = Math.max(...monthlyActivity.map(m => m.count), 1);

  // 6. Most Active Month
  const getMostActiveMonth = () => {
    if (ideas.length === 0) return "N/A";
    const monthGroups = {};
    ideas.forEach(idea => {
      const d = new Date(idea.createdAt);
      const key = `${d.toLocaleString("default", { month: "long" })} ${d.getFullYear()}`;
      monthGroups[key] = (monthGroups[key] || 0) + 1;
    });

    let topMonth = "N/A";
    let maxVal = 0;
    Object.entries(monthGroups).forEach(([month, count]) => {
      if (count > maxVal) {
        maxVal = count;
        topMonth = month;
      }
    });
    return topMonth;
  };

  const mostActiveMonth = getMostActiveMonth();

  // 7. Most Active Day of Week
  const getMostActiveDay = () => {
    if (ideas.length === 0) return "N/A";
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const counts = [0, 0, 0, 0, 0, 0, 0];
    ideas.forEach(idea => {
      const day = new Date(idea.createdAt).getDay();
      counts[day]++;
    });

    const maxDayVal = Math.max(...counts);
    const dayIndex = counts.indexOf(maxDayVal);
    return maxDayVal > 0 ? days[dayIndex] : "N/A";
  };

  const mostActiveDay = getMostActiveDay();

  // 8. Top Category
  const getTopCategory = () => {
    let topCat = "N/A";
    let maxVal = -1;
    Object.entries(categoryCounts).forEach(([cat, val]) => {
      if (val > maxVal) {
        maxVal = val;
        topCat = cat;
      }
    });
    return topCat;
  };

  const topCategoryName = getTopCategory();

  // ── Export Center Action ──
  const handleExportAllData = () => {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      user: "Bruce Wayne",
      metrics: {
        totalCaptures,
        voiceCaptures,
        textCaptures,
        averageViabilityScore: avgScore,
        averageDurationSeconds: parseFloat(avgDuration)
      },
      collections: collections.map(c => ({
        id: c._id,
        name: c.name,
        description: c.description,
        createdAt: c.createdAt,
        capturesCount: c.ideas?.length || 0,
        captures: c.ideas?.map(idea => ({
          id: idea._id,
          title: idea.title,
          category: idea.category,
          transcript: idea.transcript,
          summary: idea.summary,
          score: idea.analysis?.score || 0,
          createdAt: idea.createdAt
        })) || []
      })),
      ideas: ideas.map(idea => ({
        id: idea._id,
        title: idea.title,
        category: idea.category,
        transcript: idea.transcript,
        summary: idea.summary,
        audioPath: idea.audioPath || null,
        duration: idea.duration,
        score: idea.analysis?.score || 0,
        businessPotential: idea.analysis?.businessPotential || "",
        targetAudience: idea.analysis?.targetAudience || "",
        features: idea.analysis?.features || [],
        improvements: idea.analysis?.improvements || [],
        createdAt: idea.createdAt,
        isFavorite: idea.isFavorite || false,
        reminderStatus: idea.reminderStatus || null
      }))
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `ai_pocket_complete_export_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "400px" }}>
        <div className="pulse-glow" style={{ fontFamily: "var(--font-mono)", fontSize: "0.85rem" }}>Loading analytics engine...</div>
      </div>
    );
  }

  if (error) {
    return (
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
          <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800 }}>Analytics Load Failure</h3>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{error}</p>
        </div>
        <button className="btn btn-primary" onClick={fetchData}>Retry</button>
      </div>
    );
  }

  return (
    <div>
      {/* Page Header */}
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 className="page-title">Analytics Dashboard</h1>
          <p className="page-subtitle">Visual overview of your creative outputs, voice captures, and metrics.</p>
        </div>
        
        <button 
          className="btn btn-primary" 
          onClick={handleExportAllData}
          style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}
        >
          <Download size={16} />
          Export All Data
        </button>
      </div>

      {/* Metrics Row */}
      <div className="widgets-grid" style={{ marginBottom: "2rem" }}>
        <div className="glass-card widget-card">
          <div className="widget-header">
            <span>TOTAL CAPTURES</span>
            <div className="widget-icon-box" style={{ backgroundColor: "var(--bg-sidebar)" }}><Activity size={16} /></div>
          </div>
          <div className="widget-value">{totalCaptures}</div>
          <div className="widget-footer">Voice: {voiceCaptures} | Manual: {textCaptures}</div>
        </div>

        <div className="glass-card widget-card">
          <div className="widget-header">
            <span>AVG VIABILITY SCORE</span>
            <div className="widget-icon-box" style={{ backgroundColor: "var(--bg-sidebar)" }}><Award size={16} /></div>
          </div>
          <div className="widget-value">{avgScore}/100</div>
          <div className="widget-footer">From {ideasWithScores.length} evaluated ideas</div>
        </div>

        <div className="glass-card widget-card">
          <div className="widget-header">
            <span>MOST ACTIVE DAY</span>
            <div className="widget-icon-box" style={{ backgroundColor: "var(--bg-sidebar)" }}><TrendingUp size={16} /></div>
          </div>
          <div className="widget-value" style={{ fontSize: "1.65rem", textTransform: "uppercase" }}>{mostActiveDay}</div>
          <div className="widget-footer">Based on capture timestamps</div>
        </div>

        <div className="glass-card widget-card">
          <div className="widget-header">
            <span>AVG VOICE RECORDING</span>
            <div className="widget-icon-box" style={{ backgroundColor: "var(--bg-sidebar)" }}><Clock size={16} /></div>
          </div>
          <div className="widget-value">{avgDuration}s</div>
          <div className="widget-footer">Total recording time: {voiceDurations.reduce((s, v) => s + v, 0).toFixed(0)}s</div>
        </div>
      </div>

      {/* SVG Charts Area */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(450px, 1fr))", gap: "2rem", marginBottom: "2rem" }}>
        
        {/* Chart 1: Monthly Activity Line Chart */}
        <div className="glass-card" style={{ padding: "1.5rem", display: "flex", flexDirection: "column" }}>
          <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.1rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <Activity size={18} style={{ color: "var(--primary)" }} />
            Monthly Capture Volume
          </h3>
          
          <div style={{ flexGrow: 1, minHeight: "220px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {totalCaptures === 0 ? (
              <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>No data available</span>
            ) : (
              <svg width="100%" height="220" viewBox="0 0 500 220" style={{ overflow: "visible" }}>
                {/* Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                  const y = 20 + ratio * 160;
                  return (
                    <line 
                      key={idx} 
                      x1="40" 
                      y1={y} 
                      x2="480" 
                      y2={y} 
                      stroke="#EAE5DB" 
                      strokeWidth="1" 
                      strokeDasharray="4 4" 
                    />
                  );
                })}
                
                {/* Graph Axes */}
                <line x1="40" y1="20" x2="40" y2="180" stroke="#1A1A1A" strokeWidth="1.5" />
                <line x1="40" y1="180" x2="480" y2="180" stroke="#1A1A1A" strokeWidth="1.5" />

                {/* Draw line path */}
                {(() => {
                  const paddingLeft = 60;
                  const stepX = 80;
                  const points = monthlyActivity.map((m, idx) => {
                    const cx = paddingLeft + idx * stepX;
                    const cy = 180 - (m.count / maxMonthlyCount) * 140;
                    return { cx, cy, count: m.count, label: m.label };
                  });

                  const pathD = points.reduce((acc, p, idx) => {
                    return idx === 0 ? `M ${p.cx} ${p.cy}` : `${acc} L ${p.cx} ${p.cy}`;
                  }, "");

                  return (
                    <>
                      {/* Drop shadow of line */}
                      <path 
                        d={pathD} 
                        fill="none" 
                        stroke="#1A1A1A" 
                        strokeWidth="5" 
                        style={{ opacity: 0.15, transform: "translate(2px, 2px)" }}
                      />
                      
                      {/* Core line */}
                      <path 
                        d={pathD} 
                        fill="none" 
                        stroke="var(--primary)" 
                        strokeWidth="2.5" 
                      />

                      {/* Dots and Labels */}
                      {points.map((p, idx) => (
                        <g key={idx}>
                          <circle 
                            cx={p.cx} 
                            cy={p.cy} 
                            r="5" 
                            fill="#FFFFFF" 
                            stroke="#1A1A1A" 
                            strokeWidth="2" 
                          />
                          <rect 
                            x={p.cx - 12} 
                            y={p.cy - 22} 
                            width="24" 
                            height="14" 
                            fill="#1A1A1A" 
                            rx="2"
                            style={{ display: p.count > 0 ? "block" : "none" }}
                          />
                          <text 
                            x={p.cx} 
                            y={p.cy - 12} 
                            fill="#FFFFFF" 
                            fontSize="8" 
                            fontWeight="bold" 
                            textAnchor="middle"
                            style={{ display: p.count > 0 ? "block" : "none" }}
                          >
                            {p.count}
                          </text>
                          {/* X label */}
                          <text 
                            x={p.cx} 
                            y="198" 
                            fill="var(--text-primary)" 
                            fontSize="10" 
                            fontFamily="var(--font-mono)" 
                            fontWeight="bold"
                            textAnchor="middle"
                          >
                            {p.label}
                          </text>
                        </g>
                      ))}
                    </>
                  );
                })()}

                {/* Y Axis Max indicator */}
                <text x="32" y="24" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)" textAnchor="end">
                  {maxMonthlyCount}
                </text>
                <text x="32" y="183" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)" textAnchor="end">
                  0
                </text>
              </svg>
            )}
          </div>
        </div>

        {/* Chart 2: Category Distribution Horizontal Bar Chart */}
        <div className="glass-card" style={{ padding: "1.5rem", display: "flex", flexDirection: "column" }}>
          <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.1rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <BarChart3 size={18} style={{ color: "var(--primary)" }} />
            Category Distribution
          </h3>
          
          <div style={{ flexGrow: 1, minHeight: "220px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {totalCaptures === 0 ? (
              <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>No data available</span>
            ) : (
              <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                {[
                  { name: "Ideas", count: categoryCounts.Idea, maxVal: totalCaptures, color: "var(--cat-idea)" },
                  { name: "Notes", count: categoryCounts.Note, maxVal: totalCaptures, color: "var(--cat-note)" },
                  { name: "Reminders", count: categoryCounts.Reminder, maxVal: totalCaptures, color: "var(--cat-reminder)" },
                  { name: "Others", count: categoryCounts.Other, maxVal: totalCaptures, color: "var(--cat-other)" }
                ].map((item, idx) => {
                  const percentage = totalCaptures > 0 ? (item.count / totalCaptures) * 100 : 0;
                  return (
                    <div key={idx} style={{ display: "flex", alignItems: "center", width: "100%" }}>
                      {/* Name Label */}
                      <div style={{ width: "90px", fontSize: "0.85rem", fontWeight: "bold", fontFamily: "var(--font-mono)" }}>
                        {item.name}
                      </div>
                      {/* Brutalist Bar Container */}
                      <div style={{
                        flexGrow: 1,
                        height: "22px",
                        backgroundColor: "#FFFFFF",
                        border: "1.5px solid #1A1A1A",
                        boxShadow: "2px 2px 0px #1A1A1A",
                        borderRadius: "3px",
                        position: "relative",
                        overflow: "hidden"
                      }}>
                        {item.count > 0 && (
                          <div style={{
                            width: `${percentage}%`,
                            height: "100%",
                            backgroundColor: item.color,
                            borderRight: percentage < 100 ? "1.5px solid #1A1A1A" : "none"
                          }}></div>
                        )}
                      </div>
                      {/* Number Count Label */}
                      <div style={{ width: "60px", textAlign: "right", fontSize: "0.85rem", fontWeight: "bold", fontFamily: "var(--font-mono)", color: "var(--text-primary)" }}>
                        {item.count} ({Math.round(percentage)}%)
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Row 2: AI Insights & Idea Growth Scatter plot */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(450px, 1fr))", gap: "2rem", marginBottom: "2rem" }}>
        
        {/* Chart 3: Idea Viability Scores Scatter/Block Chart */}
        <div className="glass-card" style={{ padding: "1.5rem", display: "flex", flexDirection: "column" }}>
          <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.1rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <Sparkles size={18} style={{ color: "var(--primary)" }} />
            AI Score Distribution (Viability)
          </h3>
          
          <div style={{ flexGrow: 1, minHeight: "220px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {ideasWithScores.length === 0 ? (
              <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)", textAlign: "center" }}>
                No evaluated ideas found.<br/>Record voice ideas to generate score plots.
              </span>
            ) : (
              <svg width="100%" height="220" viewBox="0 0 500 220" style={{ overflow: "visible" }}>
                {/* Horizontal guide lines for scores */}
                {[0, 25, 50, 75, 100].map((val) => {
                  const y = 180 - (val / 100) * 150;
                  return (
                    <g key={val}>
                      <line 
                        x1="40" 
                        y1={y} 
                        x2="480" 
                        y2={y} 
                        stroke="#EAE5DB" 
                        strokeWidth="1" 
                        strokeDasharray="4 4" 
                      />
                      <text x="32" y={y + 3} fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)" textAnchor="end">
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Graph Axes */}
                <line x1="40" y1="30" x2="40" y2="180" stroke="#1A1A1A" strokeWidth="1.5" />
                <line x1="40" y1="180" x2="480" y2="180" stroke="#1A1A1A" strokeWidth="1.5" />

                {/* Plot scatter blocks */}
                {(() => {
                  const paddingLeft = 60;
                  const chartWidth = 400;
                  const count = ideasWithScores.length;

                  return ideasWithScores.map((idea, idx) => {
                    const cx = count > 1 
                      ? paddingLeft + (idx / (count - 1)) * chartWidth 
                      : paddingLeft + chartWidth / 2;
                    const cy = 180 - (idea.analysis.score / 100) * 150;

                    return (
                      <g key={idea._id}>
                        <title>{idea.title}: {idea.analysis.score}/100</title>
                        {/* Shadow square */}
                        <rect 
                          x={cx - 5} 
                          y={cy - 5} 
                          width="10" 
                          height="10" 
                          fill="#1A1A1A" 
                          style={{ transform: "translate(1.5px, 1.5px)" }}
                        />
                        {/* Main retro neon square */}
                        <rect 
                          x={cx - 5} 
                          y={cy - 5} 
                          width="10" 
                          height="10" 
                          fill="var(--secondary)" 
                          stroke="#1A1A1A" 
                          strokeWidth="1.5" 
                          style={{ cursor: "pointer" }}
                        />
                        {/* Label beneath for highest/lowest or first/last if small */}
                        {idea.analysis.score >= 80 && (
                          <text 
                            x={cx} 
                            y={cy - 9} 
                            fontSize="8" 
                            fontWeight="bold" 
                            fontFamily="var(--font-mono)" 
                            textAnchor="middle" 
                            fill="var(--text-primary)"
                          >
                            ★ {idea.analysis.score}
                          </text>
                        )}
                      </g>
                    );
                  });
                })()}

                {/* X axis indicator */}
                <text x="260" y="200" fill="var(--text-muted)" fontSize="9" fontFamily="var(--font-mono)" textAnchor="middle">
                  Individual Ideas (Past to Present)
                </text>
              </svg>
            )}
          </div>
        </div>

        {/* AI Aggregated Insights Box */}
        <div className="glass-card" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", backgroundColor: "var(--bg-sidebar)" }}>
          <h3 style={{ fontFamily: "var(--font-title)", fontWeight: 800, fontSize: "1.1rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <Sparkles size={18} style={{ color: "var(--primary)" }} />
            AI Synaptic Insights
          </h3>
          
          <div style={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: "0.85rem", justifyContent: "center" }}>
            <div className="insight-sub-box">
              <div style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", color: "var(--text-muted)", fontWeight: "bold" }}>MOST ACTIVE CYCLE</div>
              <div style={{ fontWeight: "bold", fontSize: "1rem", marginTop: "0.15rem", display: "flex", justifyContent: "space-between" }}>
                <span>{mostActiveMonth}</span>
                <span style={{ color: "var(--primary)", fontSize: "0.85rem" }}>Frequency High</span>
              </div>
            </div>

            <div className="insight-sub-box">
              <div style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", color: "var(--text-muted)", fontWeight: "bold" }}>HIGHEST VIABILITY CAPTURE</div>
              {highestViabilityIdea ? (
                <div style={{ fontWeight: "bold", fontSize: "1rem", marginTop: "0.15rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", maxWidth: "250px" }}>
                    {highestViabilityIdea.title}
                  </span>
                  <span style={{ color: "var(--success)", fontSize: "0.85rem", fontFamily: "var(--font-mono)" }}>
                    ★ {highestViabilityIdea.analysis.score}/100
                  </span>
                </div>
              ) : (
                <div style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "0.15rem" }}>No ideas evaluated yet.</div>
              )}
            </div>

            <div className="insight-sub-box">
              <div style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", color: "var(--text-muted)", fontWeight: "bold" }}>CREATIVE PILLAR</div>
              <div style={{ fontWeight: "bold", fontSize: "1rem", marginTop: "0.15rem", display: "flex", justifyContent: "space-between" }}>
                <span style={{ textTransform: "capitalize" }}>{topCategoryName} Creation</span>
                <span style={{ color: "var(--info)", fontSize: "0.85rem", fontFamily: "var(--font-mono)" }}>
                  {categoryCounts[topCategoryName] || 0} items
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
