
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Zap, Target, FileText } from 'lucide-react';
import Navbar from '../components/Navbar';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-10">
            <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-purple-500 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-[0%] left-[-10%] w-96 h-96 bg-indigo-500 rounded-full blur-[100px]"></div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6">
              Landing Your Dream Job Just Got <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                AI-Powered
              </span>
            </h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-10 leading-relaxed">
              KraftVen Job Application System uses advanced AI to tailor your resume and cover letter 
              to any job description in seconds. Stand out from the crowd and get more interviews.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white rounded-xl font-semibold text-lg hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-200 flex items-center justify-center"
              >
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-xl font-semibold text-lg hover:bg-slate-50 transition-all"
              >
                Login to Dashboard
              </Link>
            </div>

            <div className="mt-16 relative">
               <img 
                 src="https://picsum.photos/seed/kraftven/1200/600" 
                 alt="Dashboard Preview" 
                 className="rounded-2xl shadow-2xl border border-slate-200 mx-auto max-w-full h-auto"
               />
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Why choose KraftVen?</h2>
              <p className="mt-4 text-lg text-slate-600">Everything you need to automate your job application process.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: "Personalized Content",
                  desc: "Our AI analyzes the specific keywords and requirements of your target job to create a matching profile.",
                  icon: Target,
                  color: "bg-blue-100 text-blue-600"
                },
                {
                  title: "Rapid Generation",
                  desc: "Get high-quality PDF resumes and cover letters delivered straight to your email in under 60 seconds.",
                  icon: Zap,
                  color: "bg-amber-100 text-amber-600"
                },
                {
                  title: "Professional Formats",
                  desc: "Outputs follow industry-standard guidelines to ensure ATS compatibility and recruiter readability.",
                  icon: FileText,
                  color: "bg-emerald-100 text-emerald-600"
                }
              ].map((feature, i) => (
                <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                  <div className={`w-12 h-12 ${feature.color} rounded-lg flex items-center justify-center mb-6`}>
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} KraftVen Job Application System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
