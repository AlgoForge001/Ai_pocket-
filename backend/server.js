/**
 * AI Pocket — Backend Server
 * Express + MongoDB + OpenRouter (STT + AI Analysis)
 */

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const ideaRoutes = require("./routes/ideaRoutes");
const collectionRoutes = require("./routes/collectionRoutes");

const app = express();
const PORT = 3000;

// ── Middleware ──
app.use(cors());
app.use(express.json());

// ── Serve audio files statically ──
// Access at: http://localhost:3000/audio/idea_1718825722123.wav
app.use("/audio", express.static(path.join(__dirname, "uploads", "audio")));

// ── MongoDB ──
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log("MongoDB Error:", err));

// ── Health Check ──
app.get("/", (req, res) => {
    res.json({
        message: "AI Pocket Idea Recorder",
        status: "ok",
        db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
        endpoints: {
            upload: "POST /api/upload-audio",
            ideas: "GET  /api/ideas",
            idea: "GET  /api/ideas/:id",
            delete: "DELETE /api/ideas/:id",
            stats: "GET  /api/stats",
            audio: "GET  /audio/:filename",
        },
    });
});

// ── API Routes ──
app.use("/api", ideaRoutes);
app.use("/api", collectionRoutes);

// ── Start ──
app.listen(PORT, () => {
    console.log(`\n══════════════════════════════════════`);
    console.log(`  AI Pocket Backend running on port ${PORT}`);
    console.log(`  http://localhost:${PORT}`);
    console.log(`══════════════════════════════════════\n`);
});