/**
 * AI Analysis Service
 * Uses OpenRouter API to analyze transcribed ideas/notes/reminders.
 * Returns structured JSON with summary, features, score, etc.
 */

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "google/gemini-2.5-flash";

async function analyzeIdea(transcript, category) {
    // Build prompt based on category
    let prompt;

    if (category === "Idea") {
        prompt = `Analyze this business/app idea:
"${transcript}"

Return a JSON object with exactly these fields:
{
    "summary": "2-3 line summary of the idea",
    "businessPotential": "Low" or "Medium" or "High",
    "targetAudience": "who would use this",
    "prd": "Create a detailed Product Requirement Document (PRD) in Markdown format. (Note: Inside the JSON string, escape double quotes as \\\" and newlines as \\n so it is valid JSON). Include Product Overview, Target Audience, Core Features, and Scope.",
    "trd": "Create a detailed Technical Requirement Document (TRD) in Markdown format. (Note: Inside the JSON string, escape double quotes as \\\" and newlines as \\n so it is valid JSON). Include: 1. Proposed Tech Stack & Architecture, 2. Technical Constraints & Security Considerations.",
    "score": a number from 1 to 100
}

Return ONLY valid JSON. No code blocks, no explanation.`;

    } else if (category === "Reminder") {
        prompt = `Extract the key reminder details from this:
"${transcript}"

Return a JSON object with exactly these fields:
{
    "summary": "clear description of what needs to be done and when",
    "businessPotential": "",
    "targetAudience": "",
    "features": [],
    "improvements": [],
    "score": 0
}

Return ONLY valid JSON. No markdown, no code blocks, no explanation.`;

    } else {
        // Note or Other
        prompt = `Summarize this note concisely:
"${transcript}"

Return a JSON object with exactly these fields:
{
    "summary": "clear and concise summary of the note",
    "businessPotential": "",
    "targetAudience": "",
    "features": [],
    "improvements": [],
    "score": 0
}

Return ONLY valid JSON. No markdown, no code blocks, no explanation.`;
    }

    const response = await fetch(OPENROUTER_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        },
        body: JSON.stringify({
            model: MODEL,
            max_tokens: 4000,
            response_format: { type: "json_object" },
            messages: [
                {
                    role: "system",
                    content: " You are an expert startup consultant, product strategist, business analyst, and note organizer. Your task is to analyze voice recordings, ideas, notes, and reminders.. Always respond with valid JSON only. Never wrap in code blocks.",
                },
                
                {
                    role: "user",
                    content: prompt,
                },
            ],
        }),
    });

    if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`AI API error ${response.status}: ${errBody}`);
    }

    const data = await response.json();
    let text = data.choices[0].message.content.trim();

    // Clean up: remove markdown code blocks if model adds them
    if (text.startsWith("```json")) text = text.slice(7);
    if (text.startsWith("```")) text = text.slice(3);
    if (text.endsWith("```")) text = text.slice(0, -3);
    text = text.trim();

    const analysis = JSON.parse(text);

    console.log(`[AI] Analyzed [${category}]: score=${analysis.score}, summary="${(analysis.summary || "").substring(0, 60)}..."`);
    return analysis;
}

module.exports = { analyzeIdea };
