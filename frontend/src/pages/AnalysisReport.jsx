import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { analysisService } from '../services/analysisService';
import { resumeService } from '../services/resumeService';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, FileText, CheckCircle2, AlertCircle, TrendingUp, 
  Award, FileWarning, Sparkles 
} from 'lucide-react';

export default function AnalysisReport() {
  const { resumeId } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [resumeId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch resume details first
      const resumeRes = await resumeService.getResumeById(resumeId);
      setResume(resumeRes.data);

      try {
        // Try to fetch existing analysis
        const analysisRes = await analysisService.getAnalysis(resumeId);
        setAnalysis(analysisRes.data);
      } catch (err) {
        // If 404, it means we need to generate it
        if (err.response && err.response.status === 404) {
          toast.info('Generating AI analysis. This might take a few seconds...');
          const newAnalysisRes = await analysisService.analyzeResume(resumeId);
          setAnalysis(newAnalysisRes.data);
          toast.success('Analysis complete!');
        } else {
          throw err;
        }
      }
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to load analysis');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
          <p className="text-xl font-medium animate-pulse bg-gradient-to-r from-brand-300 to-purple-400 bg-clip-text text-transparent">
            Analyzing Resume with AI...
          </p>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white font-sans p-6 md:p-12 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10">
        <header className="mb-10 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
          <div>
            <button 
              onClick={() => navigate('/dashboard')}
              className="flex items-center text-gray-400 hover:text-white transition-colors mb-4 group text-sm font-medium"
            >
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              Back to Dashboard
            </button>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-2">
              Analysis Report
            </h1>
            <p className="text-brand-300 flex items-center gap-2">
              <FileText className="w-4 h-4" /> {resume?.title || 'Unknown Resume'}
            </p>
          </div>
          <button 
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 transition-colors font-medium text-sm"
          >
            <TrendingUp className="w-4 h-4" />
            Re-Analyze
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Main Score Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="md:col-span-1 glass-card rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-2xl shadow-brand-900/20"
          >
            <h3 className="text-gray-400 font-medium mb-6 uppercase tracking-wider text-sm">ATS Compatibility Score</h3>
            
            {/* Simple CSS Dial implementation */}
            <div className="relative w-40 h-40 flex items-center justify-center mb-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                <motion.circle 
                  cx="50" cy="50" r="45" fill="none" 
                  stroke={analysis.atsScore > 80 ? '#10B981' : analysis.atsScore > 50 ? '#F59E0B' : '#EF4444'} 
                  strokeWidth="8"
                  strokeDasharray={`${(analysis.atsScore / 100) * 283} 283`}
                  strokeLinecap="round"
                  initial={{ strokeDasharray: "0 283" }}
                  animate={{ strokeDasharray: `${(analysis.atsScore / 100) * 283} 283` }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-5xl font-bold">{analysis.atsScore}</span>
                <span className="text-xs text-gray-500 mt-1">/ 100</span>
              </div>
            </div>
            
            <p className="text-sm text-gray-400">
              {analysis.atsScore > 80 ? 'Excellent! Your resume is highly optimized.' : 
               analysis.atsScore > 50 ? 'Good, but needs some improvements to pass ATS.' : 
               'Needs significant work. Follow the suggestions below.'}
            </p>
          </motion.div>

          {/* Breakdown Stats */}
          <div className="md:col-span-2 grid grid-cols-2 gap-4">
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-6">
              <div className="w-10 h-10 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 mb-4">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h4 className="text-gray-400 text-sm mb-1">Section Completeness</h4>
              <p className="text-2xl font-bold">{analysis.sectionScore}%</p>
            </motion.div>
            
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="glass-card rounded-2xl p-6">
              <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 mb-4">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="text-gray-400 text-sm mb-1">Skill Diversity</h4>
              <p className="text-2xl font-bold">{analysis.skillDiversityScore}%</p>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-2xl p-6 col-span-2 flex justify-between items-center">
              <div>
                <h4 className="text-gray-400 text-sm mb-1">Detected Skills</h4>
                <div className="flex flex-wrap gap-2 mt-3">
                  {analysis.extractedSkills.length > 0 ? (
                    analysis.extractedSkills.slice(0, 5).map(skill => (
                      <span key={skill} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-medium text-gray-300">
                        {skill}
                      </span>
                    ))
                  ) : <span className="text-sm text-gray-500">No major tech skills detected</span>}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Actionable Feedback Section */}
        <h2 className="text-2xl font-bold mb-6 mt-12 flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-brand-400" /> Actionable Feedback
        </h2>

        <div className="space-y-6">
          {/* Missing Sections */}
          {analysis.missingSections.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border border-red-500/20 bg-red-500/5 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-red-400 flex items-center gap-2 mb-4">
                <AlertCircle className="w-5 h-5" /> Missing Core Sections
              </h3>
              <ul className="space-y-3">
                {analysis.missingSections.map((sec, i) => (
                  <li key={i} className="flex gap-3 text-sm text-gray-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0" />
                    Your resume is missing a clear <strong>'{sec}'</strong> section. This is commonly looked for by ATS parsers.
                  </li>
                ))}
              </ul>
            </motion.div>
          )}

          {/* AI Suggestions */}
          {analysis.suggestions.length > 0 ? (
            <div className="grid gap-4">
              {analysis.suggestions.map((sug, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  key={i} 
                  className={`glass-card rounded-2xl p-6 border-l-4 ${
                    sug.type === 'bullet' ? 'border-l-brand-400' : 'border-l-yellow-400'
                  }`}
                >
                  <p className="font-medium text-gray-200 mb-3">{sug.message}</p>
                  
                  {sug.originalText && sug.improvedText && (
                    <div className="grid md:grid-cols-2 gap-4 mt-4">
                      <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                        <span className="text-xs font-bold text-red-400 uppercase tracking-wider mb-2 block">Current</span>
                        <p className="text-sm text-gray-300 italic">"{sug.originalText}"</p>
                      </div>
                      <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                        <span className="text-xs font-bold text-green-400 uppercase tracking-wider mb-2 block">AI Suggestion</span>
                        <p className="text-sm text-gray-200 font-medium">"{sug.improvedText}"</p>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          ) : (
             <div className="glass-card rounded-2xl p-8 text-center text-gray-400">
                <CheckCircle2 className="w-12 h-12 mx-auto text-green-400/50 mb-3" />
                <p>No major grammar or structural suggestions found. Great job!</p>
             </div>
          )}
        </div>

      </div>
    </div>
  );
}
