const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Database Connection with Error Logging
mongoose.connect('mongodb://127.0.0.1:27017/startup_db')
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// 2. Schema
const IdeaSchema = new mongoose.Schema({
    title: { type: String, required: true },
    domain: { type: String, required: true },
    content: { type: String, required: true },
    history: [{ text: String, date: { type: Date, default: Date.now } }],
    comments: [{ text: String, user: String }]
});

const Idea = mongoose.model('Idea', IdeaSchema);

// 3. API Routes
app.get('/api/ideas', async (req, res) => {
    try {
        const ideas = await Idea.find().sort({ _id: -1 }); // Sort by newest first
        res.json(ideas);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch ideas" });
    }
});

app.post('/api/ideas', async (req, res) => {
    try {
        const { title, domain, content } = req.body;
        const newIdea = new Idea({ 
            title, 
            domain, 
            content, 
            history: [{ text: content }] 
        });
        await newIdea.save();
        res.status(201).json(newIdea);
    } catch (err) {
        res.status(400).json({ error: "Failed to save idea. Ensure all fields are filled." });
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));