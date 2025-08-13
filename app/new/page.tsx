'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { projectsStore } from '@/stores/projects';
import { useAuth } from '@clerk/nextjs';
import { BackgroundBeams } from '../components/background';
import { BorderBeam } from '../components/border-beam';

export default function NewProject() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const router = useRouter();
  const { isSignedIn, isLoaded } = useAuth();

  const setProject = projectsStore(state => state.set);

  // Redirect if not authenticated
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push('/sign-in');
    }
  }, [isLoaded, isSignedIn, router]);

  // Show loading state while checking auth
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-black flex justify-center items-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-lg text-gray-200">Loading...</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsGenerating(true);
    
    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      
      let data;
      try {
        data = await response.json();
      } catch (e) {
        console.error('Failed to parse response as JSON:', e);
        console.error('Response status:', response.status);
        console.error('Response headers:', response.headers);
        
        // Try to get the raw text to see what the server actually returned
        const rawText = await response.text();
        console.error('Raw response text:', rawText);
        
        throw new Error(`Failed to parse server response. Status: ${response.status}. Response: ${rawText.substring(0, 200)}...`);
      }
      
      if (!response.ok) {
        throw new Error(data.error || `Server error: ${response.status}`);
      }
      
      setProject(data.projectId, {   
        files: data.files,
        explanation: data.explanation
      });
      
      router.push(`/editor/${data.projectId}`);
    } catch (error) {
      console.error('Error generating project:', error);
      alert(error instanceof Error ? error.message : 'An unexpected error occurred. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      <BackgroundBeams className="opacity-30" />
      
      {/* Enhanced Header */}
      <header className="relative z-10 bg-gray-900/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Godfather AI
              </Link>
              <div className="hidden md:block w-px h-8 bg-white/20"></div>
              <span className="text-gray-300 text-sm">New Project</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2 text-sm text-gray-400">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>AI System Online</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 pt-20 pb-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          {/* Hero Section */}
          <div className="mb-12">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm font-medium mb-6">
              <span className="w-2 h-2 bg-purple-400 rounded-full mr-2 animate-pulse"></span>
              AI-Powered Project Creation
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white via-purple-100 to-pink-100 bg-clip-text text-transparent leading-tight">
              Create Your Next
              <br />
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Web Application
              </span>
            </h1>
            
            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              Describe what you want to build and let our AI generate a complete, 
              production-ready web application for you.
            </p>
          </div>

          {/* Project Creation Form */}
          <div className="relative mx-auto max-w-3xl">
            <BorderBeam 
              size={300} 
              duration={20} 
              colorFrom="#8b5cf6" 
              colorTo="#ec4899" 
              borderWidth={2}
            />
            <div className="relative bg-gray-900/60 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-gray-600">
              <form onSubmit={handleSubmit}>
                <div className="mb-8">
                  <label htmlFor="prompt" className="block text-lg font-semibold text-white mb-4 text-center">
                    What would you like to build today?
                  </label>
                  <textarea
                    id="prompt"
                    rows={8}
                    className="w-full p-6 bg-gray-800/80 border border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white text-lg placeholder-gray-400 resize-none transition-all duration-200"
                    placeholder="Example: A modern e-commerce website with home page, product catalog page, shopping cart page, and user authentication. Include responsive design with dark mode support."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    required
                  />
                  
                  {/* Multi-page website tip */}
                  <div className="mt-4 p-4 bg-blue-600/10 border border-blue-500/20 rounded-lg">
                    <div className="flex items-start space-x-3">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex-shrink-0 mt-0.5"></div>
                      <div>
                        <h4 className="text-sm font-medium text-blue-300 mb-1">💡 Multi-Page Website Support</h4>
                        <p className="text-blue-200 text-sm">
                          You can create multi-page websites! Just mention multiple pages in your description 
                          (e.g., "home page, about page, contact page") and our AI will generate a complete 
                          website with navigation between pages.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link 
                    href="/dashboard" 
                    className="px-8 py-4 border border-gray-600 text-gray-200 rounded-xl hover:bg-gray-800/80 transition-all duration-200 font-medium text-center"
                  >
                    ← Back to Dashboard
                  </Link>
                  <button
                    type="submit"
                    disabled={isGenerating || !prompt.trim()}
                    className="group px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold text-lg transform hover:scale-105 shadow-2xl shadow-purple-500/25"
                  >
                    {isGenerating ? (
                      <div className="flex items-center justify-center">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                        Creating Your Project...
                      </div>
                    ) : (
                      <>
                        🚀 Create Project
                        <span className="ml-2 group-hover:translate-x-1 transition-transform duration-200">→</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Features Preview */}
          <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="group p-6 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Lightning Fast</h3>
              <p className="text-gray-400 text-sm">
                Generate complete web applications in seconds with AI-powered development.
              </p>
            </div>

            <div className="group p-6 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">AI Intelligence</h3>
              <p className="text-gray-400 text-sm">
                Advanced AI models understand your requirements and generate production-ready code.
              </p>
            </div>

            <div className="group p-6 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Live Preview</h3>
              <p className="text-gray-400 text-sm">
                See your changes in real-time with integrated live preview and editing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}