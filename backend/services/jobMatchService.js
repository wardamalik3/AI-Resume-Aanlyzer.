const OpenAI = require('openai');

const getOpenAIClient = () => {
  if (!process.env.OPENAI_API_KEY) {
    return null;
  }
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
};

/**
 * A basic heuristic fallback service logic if OpenAI API Key is not present.
 */
const commonSkillDictionary = [
  'javascript', 'python', 'java', 'c++', 'c#', 'ruby', 'go', 'rust', 'php', 'swift', 'kotlin',
  'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask', 'spring', 'spring boot',
  'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'nosql', 'oracle',
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'ci/cd', 'terraform',
  'machine learning', 'data science', 'ai', 'artificial intelligence', 'nlp', 'pandas', 'tensorflow', 'pytorch',
  'agile', 'scrum', 'kanban', 'jira', 'confluence', 'leadership', 'management', 'communication',
  'figma', 'ui/ux', 'design', 'photoshop', 'illustrator'
];

const extractSkillsFromText = (text) => {
  if (!text) return [];
  const lowerText = text.toLowerCase();
  const cleanText = lowerText.replace(/[^\w\s\+#\-\.]/gi, ' ');
  return commonSkillDictionary.filter(skill => {
    const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    return regex.test(cleanText);
  });
};

const calculateHeuristicMatch = (jobRequiredSkills, resumeText) => {
  const result = {
    matchScore: 0,
    matchedSkills: [],
    missingSkills: [],
    recommendedSkills: [],
    summary: ""
  };

  if (!jobRequiredSkills || jobRequiredSkills.length === 0) {
    result.summary = "No standard skills were detected in the job description to match against.";
    return result;
  }

  const lowerResumeText = resumeText.toLowerCase();

  jobRequiredSkills.forEach(reqSkill => {
    const regex = new RegExp(`\\b${reqSkill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(lowerResumeText)) {
      result.matchedSkills.push(reqSkill);
    } else {
      result.missingSkills.push(reqSkill);
      result.recommendedSkills.push(reqSkill);
    }
  });

  result.matchScore = Math.round((result.matchedSkills.length / jobRequiredSkills.length) * 100);

  if (result.matchScore >= 80) {
    result.summary = "Excellent match! Your resume covers the vast majority of the required skills.";
  } else if (result.matchScore >= 50) {
    result.summary = "Good match, but you are missing some key requirements. Consider adding the missing skills if you possess them.";
  } else {
    result.summary = "Low compatibility. This job requires many skills not currently featured on your resume.";
  }

  return result;
};

/**
 * Advanced matching using OpenAI for semantic understanding vs fallback heuristic.
 */
const calculateMatch = async (jobDescriptionText, resumeText) => {
  const openai = getOpenAIClient();

  if (!openai) {
    // Fallback to basic heuristics if no key is provided
    const extractedSkills = extractSkillsFromText(jobDescriptionText);
    return calculateHeuristicMatch(extractedSkills, resumeText);
  }

  try {
    const prompt = `
    You are an expert Senior Technical Recruiter and ATS (Applicant Tracking System) algorithm.
    The user is applying for a job.
    I will provide you with the raw Job Description and the user's parsed Resume.

    Your task is to calculate a highly accurate compatibility match score based not just on exact string matches, but on semantic understanding of the candidate's experience level, technologies, and responsibilities vs the job requirements.

    Job Description:
    """
    ${jobDescriptionText.substring(0, 3000)}
    """

    User Resume:
    """
    ${resumeText.substring(0, 3000)}
    """

    Please return a JSON block (and ONLY valid JSON, do not wrap in markdown \`\`\`) with the following strict schema:
    {
      "matchScore": <Number between 0 and 100 representing overall compatibility>,
      "matchedSkills": [<Array of strings of key skills from the job description that the user possesses>],
      "missingSkills": [<Array of strings of critical skills from the job description that the user lacks>],
      "summary": "<A detailed 2-3 sentence paragraph explaining EXACTLY why they received this score, what they are missing, and actionable advice on what to highlight or learn. Make it sound professional.>"
    }
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2, // Low temperature for consistent JSON output
      response_format: { type: "json_object" }
    });

    const aiAnalysis = JSON.parse(response.choices[0].message.content);

    return {
      matchScore: aiAnalysis.matchScore || 0,
      matchedSkills: aiAnalysis.matchedSkills || [],
      missingSkills: aiAnalysis.missingSkills || [],
      recommendedSkills: aiAnalysis.missingSkills || [], // Keep backward compatibility shape
      summary: aiAnalysis.summary || "AI Analysis completed."
    };

  } catch (error) {
    console.error("OpenAI Match Error:", error);
    // If AI fails for any reason (rate limit, etc), fallback safely
    const extractedSkills = extractSkillsFromText(jobDescriptionText);
    return calculateHeuristicMatch(extractedSkills, resumeText);
  }
};

module.exports = {
  extractSkillsFromText,
  calculateMatch
};
