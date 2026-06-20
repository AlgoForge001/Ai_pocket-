const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Auto-create uploads/audio folder if it doesn't exist
const audioDir = path.join(__dirname, '..', 'uploads', 'audio');
if (!fs.existsSync(audioDir)) fs.mkdirSync(audioDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, audioDir);
    },

    filename: (req, file, cb) => {
        const uniqueName = `idea_${Date.now()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    },
});

const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    if (ext === ".wav") {
        cb(null, true);
    } else {
        cb(new Error("Only wav files are allowed to upload"), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024,
    },
});

module.exports = upload;