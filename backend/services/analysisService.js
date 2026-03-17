const { OpenAI } = require('openai');

// Initialize OpenAI conditionally
let openai;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

// Keep lists of strong and weak verbs for heuristic analysis
const weakVerbs = ['helped', 'worked on', 'assisted', 'managed', 'did', 'was responsible for', 'handled', 'made'];
const strongVerbs = ['spearheaded', 'orchestrated', 'architected', 'engineered', 'championed', 'transformed', 'maximized', 'pioneered'];
const requiredSections = ['summary', 'education', 'experience', 'skills'];

/**
 * Analyzes the resume using heuristics and optionally OpenAI for deeper grammar/suggestions.
 */
const analyzeResume = async (resumeText, parsedSections) => {
  const analysisResult = {
    sectionScore: 0,
    formattingScore: 100, // Assuming basic text extraction means decent formatting
    keywordScore: 0,
    skillDiversityScore: 0,
    atsScore: 0,
    grammarIssues: [],
    weakPhrases: [],
    missingSections: [],
    extractedKeywords: [],
    extractedSkills: [],
    suggestions: []
  };

  // 1. Evaluate Section Completeness
  let sectionsFound = 0;
  requiredSections.forEach(section => {
    if (parsedSections[section] && parsedSections[section].length > 0) {
      sectionsFound++;
    } else {
      analysisResult.missingSections.push(section);
      analysisResult.suggestions.push({
        type: 'section',
        message: `Your resume is missing a clear '${section}' section. Including this helps ATS parsers properly categorize your background.`
      });
    }
  });
  analysisResult.sectionScore = Math.round((sectionsFound / requiredSections.length) * 100);

  // 2. Evaluate Weak Phrases using Heuristics
  const experienceText = parsedSections.experience ? parsedSections.experience.join(' ').toLowerCase() : '';
  const foundWeakVerbs = weakVerbs.filter(verb => experienceText.includes(` ${verb} `));

  if (foundWeakVerbs.length > 0) {
    analysisResult.weakPhrases = foundWeakVerbs;
    analysisResult.suggestions.push({
      type: 'verb',
      message: `Consider replacing weak action verbs like "${foundWeakVerbs.join(', ')}" with stronger alternatives like "Spearheaded", "Engineered", or "Orchestrated".`
    });
  }

  // 3. Extract Skills heuristically (simple mock logic for now, could be expanded)
  const allText = resumeText.toLowerCase();
  const commonTechSkills = ['javascript', 'python', 'react', 'node.js', 'java', 'c++', 'aws', 'docker', 'sql', 'mongodb', 'agile', 'git'];
  const foundSkills = commonTechSkills.filter(skill => allText.includes(skill));
  analysisResult.extractedSkills = foundSkills;
  
  if (foundSkills.length > 5) {
     analysisResult.skillDiversityScore = 100;
  } else if (foundSkills.length > 2) {
     analysisResult.skillDiversityScore = 60;
  } else {
     analysisResult.skillDiversityScore = 30;
  }
  
  // Keyword score as a proxy to skill diversity if no JD is provided
  analysisResult.keywordScore = analysisResult.skillDiversityScore;

  // 4. OpenAI Deep Integration (If API key exists)
  if (openai && parsedSections.experience && parsedSections.experience.length > 0) {
    try {
      // Send a chunk of experience for improvement
      const expSample = parsedSections.experience[0].substring(0, 500); // Send just a sample to save tokens
      const prompt = `Act as an expert ATS Resume Reviewer. Read the following work experience bullet points. Provide exactly ONE grammatical fix or professional rewrite to make it sound more impactful and quantifiable. Format your response strictly as JSON: {"originalText": "...", "improvedText": "...", "message": "Why it's better"}\n\nExperience: ${expSample}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" }
      });

      const aiSuggestion = JSON.parse(response.choices[0].message.content);
      if (aiSuggestion && aiSuggestion.originalText && aiSuggestion.improvedText) {
         analysisResult.suggestions.push({
            type: 'bullet',
            message: aiSuggestion.message || "AI suggested rewrite for better impact.",
            originalText: aiSuggestion.originalText,
            improvedText: aiSuggestion.improvedText
         });
      }
    } catch (error) {
      console.error("OpenAI API Error during analysis:", error.message);
      // Fail silently for OpenAI, we just won't add AI suggestions
    }
  }

  // Calculate Final ATS Score (Weighted Average)
  // Sections: 40%, Formatting: 20%, Keywords/Skills: 40%
  analysisResult.atsScore = Math.round(
    (analysisResult.sectionScore * 0.4) +
    (analysisResult.formattingScore * 0.2) +
    (analysisResult.keywordScore * 0.4)
  );
  
  // Penalty for missing sections or weak phrases
  if (analysisResult.missingSections.length > 0) analysisResult.atsScore -= 10;
  if (analysisResult.weakPhrases.length > 0) analysisResult.atsScore -= 5;

  // Bound score between 0 and 100
  analysisResult.atsScore = Math.max(0, Math.min(100, analysisResult.atsScore));

  return analysisResult;
};

module.exports = {
  analyzeResume
};
