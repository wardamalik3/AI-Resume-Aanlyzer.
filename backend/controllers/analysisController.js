const Analysis = require('../models/Analysis');
const Resume = require('../models/Resume');
const { analyzeResume } = require('../services/analysisService');

exports.analyzeUserResume = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const userId = req.user._id; 

    const resume = await Resume.findOne({ _id: resumeId, userId });

    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }

    if (!resume.extractedText || !resume.parsedSections) {
      return res.status(400).json({ success: false, message: 'Resume text is missing or not parsed yet. Upload again.' });
    }

    // Call the core analysis service
    const analysisResults = await analyzeResume(resume.extractedText, resume.parsedSections);

    // Create or update the analysis record
    // We can use findOneAndUpdate with upsert: true to maintain one analysis per version, 
    // or just maintain history. We will keep it simple and overwrite/update the latest analysis for this resume.
    const savedAnalysis = await Analysis.findOneAndUpdate(
      { resumeId, userId },
      { 
        $set: {
          atsScore: analysisResults.atsScore,
          sectionScore: analysisResults.sectionScore,
          keywordScore: analysisResults.keywordScore,
          formattingScore: analysisResults.formattingScore,
          skillDiversityScore: analysisResults.skillDiversityScore,
          grammarIssues: analysisResults.grammarIssues,
          weakPhrases: analysisResults.weakPhrases,
          missingSections: analysisResults.missingSections,
          extractedKeywords: analysisResults.extractedKeywords,
          extractedSkills: analysisResults.extractedSkills,
          suggestions: analysisResults.suggestions
        }
      },
      { new: true, upsert: true }
    );

    res.status(200).json({
      success: true,
      message: 'Resume analyzed successfully',
      data: savedAnalysis
    });

  } catch (error) {
    console.error('Error in analyzeUserResume:', error);
    res.status(500).json({ success: false, message: 'Server Error during resume analysis', error: error.message });
  }
};

exports.getAnalysis = async (req, res) => {
  try {
    const { resumeId } = req.params;
    const analysis = await Analysis.findOne({ resumeId, userId: req.user._id });

    if (!analysis) {
      return res.status(404).json({ success: false, message: 'Analysis not found' });
    }

    res.status(200).json({ success: true, data: analysis });
  } catch (error) {
    console.error('Error in getAnalysis:', error);
    res.status(500).json({ success: false, message: 'Server Error fetching analysis' });
  }
};
