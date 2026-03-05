const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const Groq = require("groq-sdk");
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB connection
if (process.env.MONGODB_URI) {
    mongoose.connect(process.env.MONGODB_URI, {
        connectTimeoutMS: 10000,
        serverSelectionTimeoutMS: 10000
    })
        .then(() => console.log('✅ Connected to MongoDB successfully'))
        .catch(err => {
            console.warn('⚠️ MongoDB connection failed.');
            console.warn('Error details:', err.message);
        });
} else {
    console.log('⚠️ No MongoDB URI provided.');
}

// Models
const PresentationSchema = new mongoose.Schema({
    topic: String,
    format: String,
    date: { type: Date, default: Date.now },
    slides: [{
        title: String,
        tags: [String],
        bullets: [String],
        imageUrl: String
    }],
    images: [String]
});

const Presentation = mongoose.model('Presentation', PresentationSchema);

// multer setup
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, './uploads'),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});

const upload = multer({ storage });

// JSON extractor
function extractJSON(text) {
    try {
        let cleaned = text.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
        const match = cleaned.match(/\{[\s\S]*\}/);
        if (match) return JSON.parse(match[0]);
        throw new Error("No JSON found");
    } catch (e) {
        throw new Error(`JSON Parsing failed: ${e.message}`);
    }
}

// AI Call using GROQ
async function callAIWithRetry(apiKey, prompt, maxRetries = 2) {
    let lastError;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {

            console.log(`[AI] Attempt ${attempt}/${maxRetries}`);

            const groq = new Groq({
                apiKey: apiKey
            });

            const response = await groq.chat.completions.create({
                model: "llama-3.1-8b-instant",
                messages: [
                    { role: "user", content: prompt }
                ]
            });

            const text = response.choices[0].message.content;

            console.log("[AI] Response received");

            return text;

        } catch (err) {

            lastError = err;
            console.error(`[AI] Attempt ${attempt} failed: ${err.message}`);

            if (attempt < maxRetries) {
                await new Promise(r => setTimeout(r, 1500));
            }
        }
    }

    throw lastError;
}

// API route
app.post('/api/generate', upload.array('images', 10), async (req, res) => {

    try {

        const topic = req.body.topic;
        const format = req.body.format || "Standard";

        console.log("\n========== NEW REQUEST ==========");
        console.log(`[Request] Topic: ${topic}, Format: ${format}`);

        const host = req.get('host') || "localhost:5000";
        const protocol = host.includes('localhost') ? "http" : req.protocol;

        const images = req.files
            ? req.files.map(f => `${protocol}://${host}/uploads/${f.filename}`)
            : [];

        if (!images.length) {
            return res.status(400).json({ error: "Please upload at least one image." });
        }

        const apiKey = process.env.GROQ_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ error: "No GROQ API key configured." });
        }

        const powerPrompt = `
You are a professional presentation creator.

Topic: ${topic}

Create presentation slides.

Return JSON only using format:

{
"isValid": true,
"reason": "",
"slides": [
{
"title": "",
"tags": [],
"bullets": []
}
]
}

Rules:
- Create ${Math.min(images.length + 2, 6)} slides
- Each slide must contain 3-4 bullet points
- Content must relate to ${topic}
`;

        const responseText = await callAIWithRetry(apiKey, powerPrompt);

        const data = extractJSON(responseText);

        if (!data.slides) {
            return res.status(500).json({ error: "AI returned no slides." });
        }

        const finalSlides = data.slides.map((s, i) => ({
            ...s,
            imageUrl: images[i % images.length]
        }));

        try {

            const presentation = new Presentation({
                topic,
                format,
                images,
                slides: finalSlides
            });

            await presentation.save();

            console.log("✅ Presentation saved");

        } catch {
            console.warn("⚠️ Could not save presentation");
        }

        res.json({ slides: finalSlides });

    } catch (error) {

        console.error("[ERROR]", error.message);

        res.status(500).json({
            error: "Slide generation failed"
        });
    }
});

// history route
app.get('/api/memories', async (req, res) => {
    try {
        const history = await Presentation.find().sort({ date: -1 });
        res.json(history);
    } catch {
        res.status(500).json({ error: "Server error" });
    }
});

// ensure uploads folder
if (!fs.existsSync('./uploads')) fs.mkdirSync('./uploads');

app.listen(port, () => {
    console.log(`SmartSlide Backend running on port ${port}`);
});