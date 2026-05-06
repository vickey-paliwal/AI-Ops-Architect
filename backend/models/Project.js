const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
    title: { type: String, required: true },
    idea: String,
    techStack: [String],
    milestones: [{
        name: String,
        description: String,
        estimatedDays: Number,
        status: { type: String, default: 'pending' } // Values: pending, completed
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Project', ProjectSchema);