/**
 * Idea Routes — All API endpoints
 */

const express = require("express");
const router = express.Router();
const upload = require("../services/upload");
const {
    uploadAudio,
    getAllIdeas,
    getIdeaById,
    deleteIdea,
    getStats,
    updateIdea,
    createManualIdea,
} = require("../controllers/ideaController");

// POST   /api/upload-audio  → upload + transcribe + analyze
router.post("/upload-audio", upload.single("audio"), uploadAudio);

// POST   /api/ideas          → create manual text capture
router.post("/ideas", createManualIdea);

// GET    /api/ideas          → all ideas (?category=Idea&search=fishing&limit=10)
router.get("/ideas", getAllIdeas);

// GET    /api/ideas/:id      → single idea with full details
router.get("/ideas/:id", getIdeaById);

// PUT    /api/ideas/:id      → update idea (e.g. title)
router.put("/ideas/:id", updateIdea);

// DELETE /api/ideas/:id      → delete idea + audio file
router.delete("/ideas/:id", deleteIdea);


// GET    /api/stats          → counts by category
router.get("/stats", getStats);

module.exports = router;
