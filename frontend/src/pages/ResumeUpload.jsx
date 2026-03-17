import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileText, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { resumeService } from '../services/resumeService';
import { toast } from 'react-toastify';

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const navigate = useNavigate();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (selectedFile) => {
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(selectedFile.type)) {
      toast.error('Only PDF and DOCX files are supported.');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB.');
      return;
    }
    setFile(selectedFile);
    if (!title) {
      setTitle(selectedFile.name.split('.')[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    try {
      await resumeService.uploadResume(file, title, (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percentCompleted);
      });
      toast.success('Resume uploaded successfully!');
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || 'Failed to upload resume');
      setUploadProgress(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] relative overflow-hidden font-sans text-white p-6 md:p-12">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center text-gray-400 hover:text-white transition-colors mb-8 group"
        >
          <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </button>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-8 md:p-12"
        >
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-brand-300 to-purple-400 bg-clip-text text-transparent">
              Upload Your Resume
            </h1>
            <p className="text-gray-400 text-lg">
              We'll parse your resume and prepare it for advanced AI analysis.
            </p>
          </div>

          <div className="space-y-8 max-w-2xl mx-auto">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Resume Title (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Frontend Developer Resume v2"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="glass-input block w-full rounded-xl py-3 px-4 text-sm"
              />
            </div>

            <div 
              className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
                dragActive ? 'border-brand-400 bg-brand-500/10' : 
                file ? 'border-green-500/50 bg-green-500/5' : 
                'border-gray-600 hover:border-brand-500/50 bg-white/5'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleChange}
                accept=".pdf,.docx"
              />
              
              <AnimatePresence mode="wait">
                {file ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4 text-green-400">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <p className="text-lg font-medium text-green-300 mb-1">{file.name}</p>
                    <p className="text-sm text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <button 
                      onClick={(e) => { e.preventDefault(); setFile(null); setTitle(''); }}
                      className="mt-4 text-sm text-red-400 hover:text-red-300 transition-colors z-20 relative"
                    >
                      Remove file
                    </button>
                  </motion.div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-16 h-16 bg-brand-500/20 rounded-full flex items-center justify-center mb-4 text-brand-400">
                      <UploadCloud className="w-8 h-8" />
                    </div>
                    <p className="text-lg font-medium text-gray-200 mb-2">
                      Drag & drop your resume here
                    </p>
                    <p className="text-sm text-gray-400 mb-6">
                      Supports PDF and DOCX up to 10MB
                    </p>
                    <div className="px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors pointer-events-none">
                      Browse Files
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Upload Progress */}
            {loading && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Uploading and Parsing...</span>
                  <span className="text-brand-300">{uploadProgress}%</span>
                </div>
                <div className="h-2 w-full bg-gray-800 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-brand-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={!file || loading}
              className="w-full py-4 px-6 rounded-xl font-medium text-white bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-brand-500/25 flex justify-center items-center"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Analyze My Resume
                </span>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
