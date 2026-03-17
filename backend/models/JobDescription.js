const mongoose = require('mongoose');

const jobDescriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  companyName: {
    type: String
  },
  rawText: {
    type: String,
    required: true
  },
  extractedKeywords: {
    type: [String],
    default: []
  },
  extractedSkills: {
    type: [String],
    default: []
  }
}, { timestamps: true });

module.exports = mongoose.model('JobDescription', jobDescriptionSchema);
