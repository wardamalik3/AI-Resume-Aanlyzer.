const JobDescription = require('../models/JobDescription');
const JobMatch = require('../models/JobMatch');
const Resume = require('../models/Resume');
const { extractSkillsFromText, calculateMatch } = require('../services/jobMatchService');

exports.matchJobDescription = async (req, res) => {
  try {
    const { title, companyName, rawText, resumeId } = req.body;
    const userId = req.user._id;

    if (!rawText || !resumeId) {
      return res.status(400).json({ success: false, message: 'Job Description text and Resume Selection are required.' });
    }

    // 1. Fetch Resume
    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (!resume || !resume.extractedText) {
      return res.status(404).json({ success: false, message: 'Resume not found or not parsed.' });
    }

    // 2. Process Job Description
    const extractedSkills = extractSkillsFromText(rawText);
    
    let jobDescription = new JobDescription({
      userId,
      title: title || 'Untitled Job',
      companyName,
      rawText,
      extractedSkills
    });
    
    await jobDescription.save();

    // 3. Calculate Match
    const matchAnalysis = await calculateMatch(rawText, resume.extractedText);

    // 4. Save Match Record
    const jobMatch = new JobMatch({
      userId,
      resumeId,
      jobDescriptionId: jobDescription._id,
      matchScore: matchAnalysis.matchScore,
      matchedSkills: matchAnalysis.matchedSkills,
      missingSkills: matchAnalysis.missingSkills,
      recommendedSkills: matchAnalysis.recommendedSkills,
      summary: matchAnalysis.summary
    });

    await jobMatch.save();

    res.status(201).json({
      success: true,
      message: 'Job match calculated successfully',
      data: jobMatch
    });

  } catch (error) {
    console.error('Error in matchJobDescription:', error);
    res.status(500).json({ success: false, message: 'Server Error during job matching', error: error.message });
  }
};

exports.getRecentMatches = async (req, res) => {
  try {
    const matches = await JobMatch.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('resumeId', 'title')
      .populate('jobDescriptionId', 'title companyName')
      .limit(10);
      
    res.status(200).json({ success: true, data: matches });
  } catch (error) {
    console.error('Error in getRecentMatches:', error);
    res.status(500).json({ success: false, message: 'Server Error fetching matches' });
  }
};
