const Resume = require('../models/Resume');
const { extractText, parseSections } = require('../services/resumeParser');
const fs = require('fs');
const path = require('path');

exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const { title, versionNumber, parentResumeGroupId } = req.body;
    const userId = req.user._id; // Provided by auth middleware
    const file = req.file;

    // Determine file type
    const fileExtension = path.extname(file.originalname).toLowerCase();
    const fileType = fileExtension === '.pdf' ? 'pdf' : 'docx';

    // Extract Text based on file type
    const extractedText = await extractText(file.path, fileType);
    
    // Parse Sections heuristically
    const parsedSections = parseSections(extractedText);

    // Ensure backwards compatibility with old local storage
    const fileUrl = `/uploads/${file.filename}`;

    const newResume = new Resume({
      userId,
      title: title || file.originalname,
      originalFileName: file.originalname,
      storedFileName: file.filename,
      fileUrl,
      fileType,
      fileSize: file.size,
      versionNumber: versionNumber || 1,
      parentResumeGroupId,
      extractedText,
      parsedSections,
      uploadStatus: 'parsed'
    });

    await newResume.save();

    res.status(201).json({
      success: true,
      message: 'Resume uploaded and parsed successfully',
      data: newResume
    });

  } catch (error) {
    console.error('Error in uploadResume:', error);
    // If it fails during extraction or saving, we could either save with status 'failed'
    // or just return the error. For now we will return error.
    res.status(500).json({ success: false, message: 'Server Error during resume upload', error: error.message });
  }
};

exports.getResumes = async (req, res) => {
  try {
    const resumes = await Resume.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: resumes.length, data: resumes });
  } catch (error) {
    console.error('Error in getResumes:', error);
    res.status(500).json({ success: false, message: 'Server Error fetching resumes' });
  }
};

exports.getResumeById = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ success: false, message: 'Resume not found' });
    }
    res.status(200).json({ success: true, data: resume });
  } catch (error) {
    console.error('Error in getResumeById:', error);
    res.status(500).json({ success: false, message: 'Server Error fetching resume' });
  }
};
