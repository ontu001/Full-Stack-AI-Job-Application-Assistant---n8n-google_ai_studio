
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { 
  FileText, 
  Upload, 
  Send, 
  Loader2, 
  CheckCircle, 
  FileCheck,
  RefreshCw,
  FileDown,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { UserSession, GeneratedMaterials } from '../types';
import { submitGenerationRequest } from '../services/n8nService';
import { logRequest } from '../services/googleSheets';

const dashboardSchema = z.object({
  job_text: z.string().min(50, 'Please paste a more detailed job description (min 50 chars)'),
  user_email: z.string().email('Please enter a valid email address'),
});

type DashboardFormValues = z.infer<typeof dashboardSchema>;

const DashboardPage: React.FC = () => {
  const [session, setSession] = useState<UserSession | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [materials, setMaterials] = useState<GeneratedMaterials | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('kraftven_session');
    if (stored) {
      setSession(JSON.parse(stored));
    }
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<DashboardFormValues>({
    resolver: zodResolver(dashboardSchema),
    defaultValues: {
      user_email: '',
    },
  });

  useEffect(() => {
    if (session?.email) {
      setValue('user_email', session.email);
    }
  }, [session, setValue]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setFileError('Only PDF files are supported.');
        setSelectedFile(null);
      } else {
        setFileError(null);
        setSelectedFile(file);
      }
    }
  };

  const onSubmit = async (data: DashboardFormValues) => {
    if (!selectedFile) {
      setFileError('Please upload your existing resume.');
      return;
    }

    if (!session) return;

    setIsGenerating(true);
    setMaterials(null);
    
    try {
      const result = await submitGenerationRequest({
        job_text: data.job_text,
        resume_pdf: selectedFile,
        user_email: data.user_email,
        user_name: session.name,
      });

      console.log("[Dashboard] Materials Received:", result);
      setMaterials(result);
      logRequest(data.user_email, session.name);
      
      toast.success('Your tailored documents are ready!');
    } catch (error: any) {
      console.error("Submission Error:", error);
      toast.error(error.message || 'Something went wrong during generation.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setMaterials(null);
    setSelectedFile(null);
    reset({
      job_text: '',
      user_email: session?.email || ''
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar user={session} />

      <main className="flex-grow py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900">
              {materials ? 'Your AI Materials are Ready!' : 'Tailor Your Application'}
            </h1>
            <p className="mt-2 text-slate-600">
              {materials 
                ? 'Your resume and cover letter have been generated and optimized for the role.' 
                : 'Paste the job requirements and upload your resume. Our AI will handle the rest.'
              }
            </p>
          </div>

          {materials ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-white rounded-2xl shadow-xl border border-emerald-100 overflow-hidden">
                <div className="bg-emerald-600 px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center">
                    <CheckCircle className="h-6 w-6 text-emerald-100 mr-3" />
                    <h2 className="text-lg font-bold text-white uppercase tracking-wider">Ready for Download</h2>
                  </div>
                  <span className="text-xs text-emerald-100 font-medium bg-emerald-700 px-2 py-1 rounded">2 Documents</span>
                </div>
                
                <div className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    {/* Resume Card */}
                    <div className="group relative bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:border-indigo-400 hover:shadow-md transition-all">
                      <div className="flex items-start justify-between mb-4">
                        <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl">
                          <FileCheck className="h-8 w-8" />
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-1">Tailored Resume</h3>
                      <p className="text-sm text-slate-500 mb-6">Optimized for ATS and hiring requirements.</p>
                      <div className="flex gap-2">
                        {materials.resume_url ? (
                          <>
                            <a 
                              href={materials.resume_url} 
                              download={materials.resume_name || 'Tailored_Resume.pdf'}
                              className="flex-1 inline-flex items-center justify-center px-4 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors shadow-sm"
                            >
                              <FileDown className="h-4 w-4 mr-2" />
                              Download
                            </a>
                            <a 
                              href={materials.resume_url} 
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-3 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors"
                              title="Preview"
                            >
                              <ExternalLink className="h-5 w-5" />
                            </a>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400 italic">No resume generated</span>
                        )}
                      </div>
                    </div>

                    {/* Cover Letter Card */}
                    <div className="group relative bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:border-purple-400 hover:shadow-md transition-all">
                      <div className="flex items-start justify-between mb-4">
                        <div className="p-3 bg-purple-100 text-purple-600 rounded-xl">
                          <FileText className="h-8 w-8" />
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-1">Cover Letter</h3>
                      <p className="text-sm text-slate-500 mb-6">Persuasive letter tailored to the job description.</p>
                      <div className="flex gap-2">
                        {materials.cover_letter_url ? (
                          <>
                            <a 
                              href={materials.cover_letter_url} 
                              download={materials.cover_letter_name || 'Cover_Letter.pdf'}
                              className="flex-1 inline-flex items-center justify-center px-4 py-3 bg-purple-600 text-white rounded-xl font-bold text-sm hover:bg-purple-700 transition-colors shadow-sm"
                            >
                              <FileDown className="h-4 w-4 mr-2" />
                              Download
                            </a>
                            <a 
                              href={materials.cover_letter_url} 
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-3 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors"
                              title="Preview"
                            >
                              <ExternalLink className="h-5 w-5" />
                            </a>
                          </>
                        ) : (
                          <span className="text-xs text-slate-400 italic">No cover letter generated</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6 border-t border-slate-100">
                    <button
                      onClick={handleReset}
                      className="inline-flex items-center px-6 py-3 text-slate-600 font-semibold hover:text-indigo-600 transition-colors"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Generate New Application
                    </button>
                    <div className="flex items-center text-xs text-slate-400">
                      <Send className="h-3 w-3 mr-1" />
                      Notification sent to: <b>{session?.email}</b>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8 space-y-8">
                <div>
                  <label className="flex items-center text-sm font-semibold text-slate-700 mb-3">
                    <FileText className="h-4 w-4 mr-2 text-indigo-500" />
                    Target Job Description
                  </label>
                  <textarea
                    {...register('job_text')}
                    rows={8}
                    className={`block w-full px-4 py-3 border rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm ${
                      errors.job_text ? 'border-red-300' : 'border-slate-200'
                    }`}
                    placeholder="Paste the full job requirements, company name, and role description here..."
                  ></textarea>
                  {errors.job_text && (
                    <p className="mt-2 text-xs text-red-600">{errors.job_text.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="flex items-center text-sm font-semibold text-slate-700 mb-3">
                      <Upload className="h-4 w-4 mr-2 text-indigo-500" />
                      Current Resume (PDF)
                    </label>
                    <div className={`relative border-2 border-dashed rounded-xl p-6 transition-all ${selectedFile ? 'border-emerald-500 bg-emerald-50/50' : 'border-slate-300 hover:border-indigo-400 bg-slate-50/50'}`}>
                      <input type="file" accept=".pdf" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                      <div className="text-center">
                        {selectedFile ? (
                          <div className="flex flex-col items-center">
                            <FileCheck className="h-10 w-10 text-emerald-600 mb-2" />
                            <span className="text-sm font-medium text-emerald-800 truncate max-w-[200px]">{selectedFile.name}</span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <Upload className="h-10 w-10 text-slate-400 mb-2" />
                            <span className="text-sm font-medium text-slate-600">Upload Existing Resume</span>
                          </div>
                        )}
                      </div>
                    </div>
                    {fileError && <p className="mt-2 text-xs text-red-600">{fileError}</p>}
                  </div>

                  <div>
                    <label className="flex items-center text-sm font-semibold text-slate-700 mb-3">
                      <Send className="h-4 w-4 mr-2 text-indigo-500" />
                      Notification Email
                    </label>
                    <input
                      type="email"
                      {...register('user_email')}
                      className={`block w-full px-4 py-3 border rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm ${
                        errors.user_email ? 'border-red-300' : 'border-slate-200'
                      }`}
                    />
                    {errors.user_email && (
                      <p className="mt-2 text-xs text-red-600">{errors.user_email.message}</p>
                    )}
                    <p className="mt-2 text-[10px] text-slate-400 flex items-center">
                      <ChevronRight className="h-2.5 w-2.5 mr-0.5" />
                      We'll send the files to your email as well.
                    </p>
                  </div>
                </div>

                <div className="pt-4 flex justify-center">
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="w-full md:w-auto min-w-[280px] flex justify-center items-center py-4 px-8 border border-transparent rounded-xl shadow-lg text-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:transform-none"
                  >
                    {isGenerating ? (
                      <><Loader2 className="animate-spin h-6 w-6 mr-3" />Tailoring Materials...</>
                    ) : (
                      <><CheckCircle className="h-6 w-6 mr-2" />Generate Tailored Materials</>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
