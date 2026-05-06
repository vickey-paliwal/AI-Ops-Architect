const dns = require('node:dns');
dns.setServers(['8.8.8.8', '8.8.4.4']); // Force Google DNS
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const app = express();

// --- MIDDLEWARE ---
app.use(cors()); // Allows your React app to talk to this server
app.use(express.json()); // Allows server to parse JSON data in request bodies

// --- MONGODB SETUP ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected Successfully"))
    .catch(err => console.error("❌ MongoDB Connection Error:", err));

// --- DATA SCHEMA (The structure of your project in DB) ---
const projectSchema = new mongoose.Schema({
    title: String,
    idea: String,
    techStack: [String],
    milestones: [{
        name: String,
        description: String,
        estimatedDays: Number,
        status: { type: String, default: 'pending' }
    }],
    createdAt: { type: Date, default: Date.now }
});

const Project = mongoose.model('Project', projectSchema);

// --- GEMINI AI SETUP ---
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// --- ROUTES ---

// 1. Generate & Save Roadmap
app.post('/api/generate-roadmap', async (req, res) => {
    const { idea } = req.body;

    if (!idea) {
        return res.status(400).json({ error: "Please provide a project idea." });
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        // Specialized Prompt to get clean JSON
        const prompt = `Act as a Senior Project Manager. Create a detailed technical roadmap for the following idea: "${idea}". 
        Return the response ONLY as a JSON object with this exact structure:
        {
          "title": "Professional Project Name",
          "techStack": ["Tech 1", "Tech 2"],
          "milestones": [
            { "name": "Milestone Name", "description": "Short technical description", "estimatedDays": 5 }
          ]
        }
        Do not include any text before or after the JSON.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean AI response in case it wraps it in markdown code blocks
        const cleanJson = text.replace(/```json|```/g, "").trim();
        const data = JSON.parse(cleanJson);

        // Save to Database
        const newProject = new Project({
            title: data.title,
            idea: idea,
            techStack: data.techStack,
            milestones: data.milestones
        });

        const savedProject = await newProject.save();
        res.status(201).json(savedProject);

    } catch (error) {
        console.error("AI Error:", error);
        res.status(500).json({ error: "Failed to generate roadmap. Check API key and Prompt." });
    }
});

// 2. Get All Saved Projects (For a dashboard later)
app.get('/api/projects', async (req, res) => {
    try {
        const projects = await Project.find().sort({ createdAt: -1 });
        res.json(projects);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch projects" });
    }
});

// --- SERVER START ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});