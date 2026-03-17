const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

const extractText = async (filePath, fileType) => {
  try {
    if (fileType === 'pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      return data.text;
    } else if (fileType === 'docx') {
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value;
    }
    throw new Error('Unsupported file type');
  } catch (error) {
    console.error('Error extracting text:', error);
    throw error;
  }
};

const parseSections = (text) => {
  // A very basic heuristic parser to extract sections based on common headings.
  // In a real-world scenario, this would be much more sophisticated or use an AI model.
  const sections = {
    summary: '',
    education: [],
    experience: [],
    skills: [],
    projects: [],
    certifications: [],
    others: []
  };

  if (!text) return sections;

  const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
  
  let currentSection = 'summary'; // Assume starting with summary

  // Common keywords for sections
  const keywords = {
    education: ['education', 'academic background', 'educational qualifications'],
    experience: ['experience', 'work experience', 'employment history', 'professional experience'],
    skills: ['skills', 'technical skills', 'core competencies'],
    projects: ['projects', 'personal projects', 'key projects'],
    certifications: ['certifications', 'licenses', 'courses']
  };

  const getSectionFromHeader = (line) => {
    const lowerLine = line.toLowerCase();
    for (const [key, aliases] of Object.entries(keywords)) {
      if (aliases.includes(lowerLine)) {
        return key;
      }
    }
    return null;
  };

  let currentBlock = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const newSection = getSectionFromHeader(line);

    if (newSection) {
      // Save current block to current section
      if (currentBlock.length > 0) {
        if (currentSection === 'summary') {
          sections.summary = currentBlock.join('\n');
        } else {
          sections[currentSection].push(currentBlock.join('\n'));
        }
      }
      currentSection = newSection;
      currentBlock = []; // Reset block for new section
    } else {
      currentBlock.push(line);
    }
  }

  // Save the last block
  if (currentBlock.length > 0) {
    if (currentSection === 'summary' && !sections.summary) {
       sections.summary = currentBlock.join('\n');
    } else if (currentSection !== 'summary') {
       sections[currentSection].push(currentBlock.join('\n'));
    }
  }

  return sections;
};

module.exports = {
  extractText,
  parseSections
};
