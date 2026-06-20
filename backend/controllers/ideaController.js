/**
 * Idea Controller
 * Handles the full pipeline: upload → transcribe → analyze → save
 * Plus GET, DELETE, and search/filter operations.
 */

const Idea = require("../model/idea");
const { transcribe } = require("../services/sttService");
const { analyzeIdea } = require("../services/aiService");
const fs = require("fs");
const path = require("path");

// ════════════════════════════════════════════════════
//  POST /api/upload-audio
//  Full pipeline: save file → STT → AI analysis → MongoDB
// ════════════════════════════════════════════════════

const uploadAudio = async (req, res) => {
    try {
        // 1. Validate file
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No audio file uploaded",
            });
        }

        // 2. Validate category
        const category = req.body.category;
        if (!category) {
            return res.status(400).json({
                success: false,
                message: "Category is required (Idea, Note, Reminder, or Other)",
            });
        }

        // 3. Calculate audio duration (16-bit mono @ 16kHz, minus 44-byte WAV header)
        const duration = parseFloat(((req.file.size - 44) / (16000 * 2)).toFixed(2));

        console.log(`\n[UPLOAD] Received ${category}: ${req.file.filename} (${duration}s)`);

        // 4. Create idea document with status "uploaded"
        const idea = new Idea({
            category,
            audioPath: req.file.path,
            duration,
            status: "uploaded",
        });
        await idea.save();

        // 5. Speech-to-Text
        idea.status = "transcribing";
        await idea.save();

        try {
            const transcript = await transcribe(req.file.path);
            idea.transcript = transcript;
            // Auto-generate title from first 6 words
            idea.title = transcript.split(" ").slice(0, 6).join(" ");
            if (transcript.split(" ").length > 6) idea.title += "...";
        } catch (sttError) {
            console.error("[UPLOAD] STT failed:", sttError.message);
            idea.status = "failed";
            await idea.save();
            return res.status(201).json({
                success: true,
                idea,
                warning: "Audio saved but transcription failed: " + sttError.message,
            });
        }

        // 6. AI Analysis
        idea.status = "analyzing";
        await idea.save();

        try {
            const analysis = await analyzeIdea(idea.transcript, category);
            idea.summary = analysis.summary || "";
            idea.analysis = {
                businessPotential: analysis.businessPotential || "",
                targetAudience: analysis.targetAudience || "",
                prd: analysis.prd || "",
                trd: analysis.trd || "",
                features: analysis.features || [],
                improvements: analysis.improvements || [],
                score: analysis.score || 0,
            };
        } catch (aiError) {
            console.error("[UPLOAD] AI analysis failed:", aiError.message);
            // Continue without analysis — transcript is still saved
            idea.summary = idea.transcript.substring(0, 100) + "...";
        }

        // 7. Mark complete and save
        idea.status = "completed";
        await idea.save();

        console.log(`[UPLOAD] Complete: "${idea.title}" [${category}]`);

        return res.status(201).json({
            success: true,
            message: "Audio uploaded, transcribed, and analyzed",
            idea,
        });

    } catch (error) {
        console.error("[UPLOAD] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error during upload",
            error: error.message,
        });
    }
};

// ════════════════════════════════════════════════════
//  GET /api/ideas
//  Supports: ?category=Idea  ?search=fishing  ?limit=10
// ════════════════════════════════════════════════════

const getAllIdeas = async (req, res) => {
    try {
        const { category, search, limit } = req.query;

        // Build filter
        let filter = {};
        if (category) filter.category = category;
        if (search) {
            filter.$or = [
                { transcript: { $regex: search, $options: "i" } },
                { title: { $regex: search, $options: "i" } },
                { summary: { $regex: search, $options: "i" } },
            ];
        }

        const maxResults = parseInt(limit) || 50;

        const ideas = await Idea.find(filter)
            .sort({ createdAt: -1 })
            .limit(maxResults)
            .select("-__v");

        return res.json({
            success: true,
            count: ideas.length,
            ideas,
        });

    } catch (error) {
        console.error("[GET ALL] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message,
        });
    }
};

// ════════════════════════════════════════════════════
//  GET /api/ideas/:id
// ════════════════════════════════════════════════════

const getIdeaById = async (req, res) => {
    try {
        const idea = await Idea.findById(req.params.id).select("-__v");

        if (!idea) {
            return res.status(404).json({
                success: false,
                message: "Idea not found",
            });
        }

        return res.json({
            success: true,
            idea,
        });

    } catch (error) {
        console.error("[GET ONE] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message,
        });
    }
};

// ════════════════════════════════════════════════════
//  DELETE /api/ideas/:id
//  Deletes from MongoDB + removes audio file from disk
// ════════════════════════════════════════════════════

const deleteIdea = async (req, res) => {
    try {
        const idea = await Idea.findById(req.params.id);

        if (!idea) {
            return res.status(404).json({
                success: false,
                message: "Idea not found",
            });
        }

        // Delete audio file from disk
        if (idea.audioPath && fs.existsSync(idea.audioPath)) {
            fs.unlinkSync(idea.audioPath);
            console.log(`[DELETE] Removed audio file: ${idea.audioPath}`);
        }

        // Delete from database
        await Idea.findByIdAndDelete(req.params.id);

        return res.json({
            success: true,
            message: `Deleted: "${idea.title || idea._id}"`,
        });

    } catch (error) {
        console.error("[DELETE] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message,
        });
    }
};

// ════════════════════════════════════════════════════
//  GET /api/stats
//  Returns counts by category + total
// ════════════════════════════════════════════════════

const getStats = async (req, res) => {
    try {
        const total = await Idea.countDocuments();
        const byCategory = await Idea.aggregate([
            { $group: { _id: "$category", count: { $sum: 1 } } },
        ]);

        const stats = {
            total,
            categories: {},
        };

        byCategory.forEach((item) => {
            stats.categories[item._id] = item.count;
        });

        return res.json({ success: true, stats });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message,
        });
    }
};

// ════════════════════════════════════════════════════
//  PUT /api/ideas/:id
//  Updates idea details (e.g. title, isFavorite, reminderStatus)
// ════════════════════════════════════════════════════

const updateIdea = async (req, res) => {
    try {
        const { title, category, isFavorite, reminderStatus } = req.body;
        const idea = await Idea.findById(req.params.id);

        if (!idea) {
            return res.status(404).json({
                success: false,
                message: "Idea not found",
            });
        }

        if (title !== undefined) idea.title = title;
        if (category !== undefined) idea.category = category;
        if (isFavorite !== undefined) idea.isFavorite = isFavorite;
        if (reminderStatus !== undefined) idea.reminderStatus = reminderStatus;

        await idea.save();

        return res.json({
            success: true,
            message: "Idea updated successfully",
            idea,
        });
    } catch (error) {
        console.error("[UPDATE] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error during update",
            error: error.message,
        });
    }
};

// ════════════════════════════════════════════════════
//  POST /api/ideas
//  Creates a manual text-only capture (e.g. Note or Reminder)
// ════════════════════════════════════════════════════

const createManualIdea = async (req, res) => {
    try {
        const { title, category, transcript, reminderStatus } = req.body;
        
        if (!category) {
            return res.status(400).json({
                success: false,
                message: "Category is required (Idea, Note, Reminder, or Other)",
            });
        }

        const idea = new Idea({
            title: title || "Untitled Note",
            category,
            transcript: transcript || "",
            summary: transcript || "",
            status: "completed",
            audioPath: "",
            duration: 0,
            reminderStatus: reminderStatus || "upcoming",
        });

        await idea.save();

        return res.status(201).json({
            success: true,
            message: "Manual capture created successfully",
            idea,
        });
    } catch (error) {
        console.error("[CREATE MANUAL] Error:", error);
        return res.status(500).json({
            success: false,
            message: "Server error during manual creation",
            error: error.message,
        });
    }
};

module.exports = {
    uploadAudio,
    getAllIdeas,
    getIdeaById,
    deleteIdea,
    getStats,
    updateIdea,
    createManualIdea,
};

