const mongoose = require('mongoose');

const suggestionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['grammar', 'bullet', 'section', 'keyword', 'formatting', 'verb'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  originalText: {
    type: String
  },
  improvedText: {
    type: String
  }
});

const analysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resumeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    required: true
  },
  atsScore: {
    type: Number,
    required: true,
    default: 0
  },
  sectionScore: {
    type: Number,
    default: 0
  },
  keywordScore: {
    type: Number,
    default: 0
  },
  formattingScore: {
    type: Number,
    default: 0
  },
  skillDiversityScore: {
    type: Number,
    default: 0
  },
  grammarIssues: {
    type: [String],
    default: []
  },
  weakPhrases: {
    type: [String],
    default: []
  },
  missingSections: {
    type: [String],
    default: []
  },
  extractedKeywords: {
    type: [String],
    default: []
  },
  extractedSkills: {
    type: [String],
    default: []
  },
  suggestions: [suggestionSchema]
}, { timestamps: true });

module.exports = mongoose.model('Analysis', analysisSchema);
