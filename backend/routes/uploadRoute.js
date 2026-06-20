const express = require('express');
const router = express.Router();
const upload = require("../services/upload");
const { uploadAudio } = require("../controllers/ideaController");

// POST /api/upload-audio → multer handles file, controller saves to DB
router.post("/", upload.single("audio"), uploadAudio);

module.exports = router;