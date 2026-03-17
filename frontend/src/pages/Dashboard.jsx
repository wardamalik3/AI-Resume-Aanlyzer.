import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { resumeService } from '../services/resumeService';
import { 
  Plus, FileText, Clock, ChevronRight, LayoutDashboard, Settings, LogOut,
  Briefcase
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const data = await resumeService.getResumes();
      setResumes(data.data || []);
    } catch (error) {
      console.error('Failed to fetch resumes', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#0a0a0f] text-white font-sans overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-white/5 bg-white/5 backdrop-blur-xl flex flex-col z-10 hidden md:flex">
        <div className="p-6">
          <h1 className="text-xl font-bold bg-gradient-to-r from-brand-300 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
            <span className="p-1.5 bg-brand-500/20 rounded-lg"><LayoutDashboard className="w-5 h-5 text-brand-400" /></span>
            AI Resume
          </h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          <button className="w-full flex items-center px-4 py-3 rounded-xl bg-white/5 text-white font-medium">
            <FileText className="w-5 h-5 mr-3 text-brand-400" />
            My Resumes
          </button>
          <button 
            onClick={() => navigate('/job-match')}
            className="w-full flex items-center px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors font-medium cursor-pointer"
          >
            <Briefcase className="w-5 h-5 mr-3 text-purple-400" />
            Job Matching
          </button>
          <button className="w-full flex items-center px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors font-medium">
            <Settings className="w-5 h-5 mr-3" />
            Settings
          </button>
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-4 py-3 mb-2 rounded-xl bg-white/5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-500 to-purple-500 flex items-center justify-center text-sm font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative z-10 p-6 md:p-10">
        <div className="max-w-5xl mx-auto">
          <header className="flex justify-between items-center mb-10">
            <div>
              <h2 className="text-3xl font-bold mb-1">Welcome back, {user?.name?.split(' ')[0]}</h2>
              <p className="text-gray-400">Here's a snapshot of your resumes and analyses.</p>
            </div>
            <button 
              onClick={() => navigate('/upload-resume')}
              className="hidden md:flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 transition-colors shadow-lg shadow-brand-500/20 font-medium"
            >
              <Plus className="w-5 h-5" />
              Upload Resume
            </button>
          </header>

          {/* Quick Stats (Placeholder layout) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {['Total Resumes', 'Avg. ATS Score', 'Interviews Won'].map((stat, i) => (
              <div key={i} className="glass-card rounded-2xl p-6">
                <p className="text-gray-400 text-sm mb-2">{stat}</p>
                <p className="text-3xl font-bold">{i === 0 ? resumes.length : '-'}</p>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-end mb-6">
            <h3 className="text-xl font-bold">Recent Resumes</h3>
            <button 
              onClick={() => navigate('/upload-resume')}
              className="md:hidden flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 transition-colors shadow-lg shadow-brand-500/20 font-medium text-sm"
            >
              <Plus className="w-4 h-4" />
              Upload
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-48">
              <div className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin" />
            </div>
          ) : resumes.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center bg-white/5"
            >
              <div className="w-16 h-16 bg-brand-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-brand-400">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-2">No resumes uploaded yet</h3>
              <p className="text-gray-400 max-w-sm mx-auto mb-6">
                Upload your first resume to get an ATS compatibility score, identify missing skills, and receive AI-driven improvement suggestions.
              </p>
              <button 
                onClick={() => navigate('/upload-resume')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black hover:bg-gray-100 transition-colors font-medium"
              >
                <Plus className="w-5 h-5" />
                Upload Your First Resume
              </button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resumes.map((resume, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={resume._id} 
                  className="glass-card rounded-2xl p-6 hover:border-brand-500/30 transition-colors group cursor-pointer flex flex-col h-full"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-brand-500/20 rounded-xl text-brand-400">
                      <FileText className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/10 text-gray-300">
                      v{resume.versionNumber}
                    </span>
                  </div>
                  
                  <h4 className="text-lg font-bold mb-2 group-hover:text-brand-300 transition-colors line-clamp-1">
                    {resume.title}
                  </h4>
                  
                  <div className="flex items-center gap-2 text-sm text-gray-400 mb-6 mt-auto">
                    <Clock className="w-4 h-4" />
                    {new Date(resume.createdAt).toLocaleDateString()}
                  </div>

                  <div 
                    onClick={() => navigate(`/analysis/${resume._id}`)}
                    className="border-t border-white/10 pt-4 flex justify-between items-center text-sm font-medium hover:bg-white/5 -mx-6 px-6 pb-2 mt-auto cursor-pointer transition-colors"
                  >
                    <span className="text-brand-400 mt-2">View Analysis</span>
                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-brand-400 transform group-hover:translate-x-1 transition-all mt-2" />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
