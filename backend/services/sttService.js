/**
 * Speech-to-Text Service
 * Uses Groq's FREE Whisper API (whisper-large-v3-turbo).
 * Much faster and completely free — no balance needed.
 * 
 * Get your free API key at: https://console.groq.com
 */

const fs = require("fs");
const path = require("path");

const GROQ_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const MODEL = "whisper-large-v3-turbo";

async function transcribe(audioFilePath) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
        throw new Error("GROQ_API_KEY not set in .env — get a free key at console.groq.com");
    }

    // 1. Read the WAV file
    const fileBuffer = fs.readFileSync(audioFilePath);
    const blob = new Blob([fileBuffer], { type: "audio/wav" });

    // 2. Build multipart form data
    const formData = new FormData();
    formData.append("file", blob, path.basename(audioFilePath));
    formData.append("model", MODEL);
    formData.append("response_format", "text");

    // 3. Send to Groq's Whisper API
    const response = await fetch(GROQ_URL, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${apiKey}`,
        },
        body: formData,
    });

    if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`Groq STT error ${response.status}: ${errBody}`);
    }

    // response_format: "text" returns plain text directly
    const transcript = (await response.text()).trim();

    console.log(`[STT] Transcribed: "${transcript.substring(0, 80)}${transcript.length > 80 ? '...' : ''}"`);
    return transcript;
}

module.exports = { transcribe };
