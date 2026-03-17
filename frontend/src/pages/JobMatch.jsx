import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, FileText, Search, CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react';
import { toast } from 'react-toastify';
import { resumeService } from '../services/resumeService';
import { jobMatchService } from '../services/jobMatchService';

export default function JobMatch() {
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  
  const [isCalculating, setIsCalculating] = useState(false);
  const [matchResult, setMatchResult] = useState(null);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await resumeService.getResumes();
      setResumes(res.data);
      if (res.data.length > 0) {
        setSelectedResume(res.data[0]._id);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load resumes');
    }
  };

  const handleMatch = async () => {
    if (!selectedResume) {
      toast.warning('Please select a resume to match against.');
      return;
    }
    if (!jobDescription.trim()) {
      toast.warning('Please paste a job description.');
      return;
    }

    setIsCalculating(true);
    try {
      const res = await jobMatchService.calculateMatch({
        resumeId: selectedResume,
        rawText: jobDescription,
        title: jobTitle || 'Target Job'
      });
      setMatchResult(res.data);
      toast.success('Match calculated successfully!');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to calculate match');
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-6 md:p-12 font-sans relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        <header className="mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-2">
            Job Match Simulator
          </h1>
          <p className="text-gray-400">See how well your resume matches a specific job description.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* LEFT COLUMN: Inputs */}
          <div className="space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-brand-300">
                <FileText className="w-5 h-5" /> Select Resume
              </h3>
              {resumes.length === 0 ? (
                <p className="text-gray-400 text-sm">No resumes uploaded yet. Go to Dashboard to upload one.</p>
              ) : (
                <div className="space-y-3">
                  {resumes.map(r => (
                    <label 
                      key={r._id} 
                      className={`flex items-center p-3 rounded-xl border cursor-pointer transition-colors ${
                        selectedResume === r._id ? 'border-brand-500 bg-brand-500/10' : 'border-white/10 hover:border-white/20'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="resumeId" 
                        value={r._id}
                        checked={selectedResume === r._id}
                        onChange={(e) => setSelectedResume(e.target.value)}
                        className="hidden"
                      />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-200">{r.title}</h4>
                        <p className="text-xs text-gray-500">Uploaded {new Date(r.createdAt).toLocaleDateString()}</p>
                      </div>
                      {selectedResume === r._id && <CheckCircle2 className="w-5 h-5 text-brand-400" />}
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-4 text-purple-300">
                <Briefcase className="w-5 h-5" /> Job Details
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Job Title (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Frontend Engineer"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all font-sans"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Job Description</label>
                  <textarea
                    placeholder="Paste the full job description here..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all min-h-[200px] resize-y font-sans leading-relaxed"
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                </div>
              </div>

              <button
                onClick={handleMatch}
                disabled={isCalculating || !selectedResume || !jobDescription.trim()}
                className="w-full mt-6 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-brand-500/25 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isCalculating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Calculating Match...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" /> Calculate Match Score
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: Results */}
          <div className="h-full">
            {matchResult ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }} 
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card rounded-3xl p-8 h-full flex flex-col items-center"
              >
                <h3 className="text-gray-400 font-medium mb-8 uppercase tracking-wider text-sm">Match Analysis Result</h3>
                
                {/* Score Dial */}
                <div className="relative w-48 h-48 flex items-center justify-center mb-8">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                    <motion.circle 
                      cx="50" cy="50" r="45" fill="none" 
                      stroke={matchResult.matchScore >= 80 ? '#10B981' : matchResult.matchScore >= 50 ? '#F59E0B' : '#EF4444'} 
                      strokeWidth="8"
                      strokeDasharray={`${(matchResult.matchScore / 100) * 283} 283`}
                      strokeLinecap="round"
                      initial={{ strokeDasharray: "0 283" }}
                      animate={{ strokeDasharray: `${(matchResult.matchScore / 100) * 283} 283` }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-6xl font-bold">{matchResult.matchScore}%</span>
                    <span className="text-xs text-gray-500 mt-1 uppercase tracking-wider">Match</span>
                  </div>
                </div>

                <p className="text-center text-gray-300 mb-8 max-w-sm">
                  {matchResult.summary}
                </p>

                <div className="w-full grid md:grid-cols-2 gap-6 mt-auto">
                  {/* Matched Skills */}
                  <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-5">
                    <h4 className="text-green-400 font-medium flex items-center gap-2 mb-3 text-sm uppercase tracking-wider">
                      <CheckCircle2 className="w-4 h-4" /> You Have
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {matchResult.matchedSkills.length > 0 ? (
                        matchResult.matchedSkills.map((skill, i) => (
                          <span key={i} className="px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-xs font-medium">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-gray-500">No matching skills found.</span>
                      )}
                    </div>
                  </div>

                  {/* Missing Skills */}
                  <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5">
                    <h4 className="text-red-400 font-medium flex items-center gap-2 mb-3 text-sm uppercase tracking-wider">
                      <AlertCircle className="w-4 h-4" /> Missing
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {matchResult.missingSkills.length > 0 ? (
                        matchResult.missingSkills.map((skill, i) => (
                          <span key={i} className="px-3 py-1 bg-red-500/20 text-red-300 rounded-full text-xs font-medium">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-gray-500">No skills missing!</span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>

            ) : (
              <div className="glass-card rounded-3xl h-full flex flex-col items-center justify-center p-8 text-center text-gray-500 border-dashed border-2 border-white/5">
                <TrendingUp className="w-16 h-16 text-gray-600 mb-4 opacity-50" />
                <p>Paste a job description and click calculate to see your match score and missing skills.</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
