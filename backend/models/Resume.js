const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  originalFileName: {
    type: String,
    required: true
  },
  storedFileName: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String
  },
  fileType: {
    type: String,
    enum: ['pdf', 'docx'],
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  versionNumber: {
    type: Number,
    default: 1
  },
  parentResumeGroupId: {
    type: String
  },
  extractedText: {
    type: String
  },
  parsedSections: {
    summary: String,
    education: [String],
    experience: [String],
    skills: [String],
    projects: [String],
    certifications: [String],
    others: [String]
  },
  uploadStatus: {
    type: String,
    enum: ['uploaded', 'parsed', 'failed'],
    default: 'uploaded'
  }
}, { timestamps: true });

module.exports = mongoose.model('Resume', resumeSchema);
