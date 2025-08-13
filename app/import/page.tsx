import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { BackgroundBeams } from '../components/background';
import { BorderBeam } from '../components/border-beam';

export default async function Import() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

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
              <span className="text-gray-300 text-sm">Import Code</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2 text-sm text-gray-400">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>AI System Online</span>
              </div>
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 sm:px-6 relative z-10">
        {/* Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Import Your Code</h1>
          <p className="text-gray-400">Bring your existing projects into Godfather AI for AI-powered enhancements</p>
        </div>

        {/* Import Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* GitHub Import */}
          <div className="relative group">
            <BorderBeam 
              size={250} 
              duration={20} 
              colorFrom="#8b5cf6" 
              colorTo="#ec4899" 
              borderWidth={1.5}
            />
            <div className="relative bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-gray-900/70 hover-lift transition-all duration-300">
              <div className="text-center mb-4">
                <div className="text-4xl mb-3">🐙</div>
                <h3 className="text-xl font-semibold text-white mb-2">GitHub Repository</h3>
                <p className="text-gray-400 text-sm">Import directly from your GitHub repos</p>
              </div>
              <button className="w-full bg-gray-800 text-white py-3 rounded-lg font-medium hover:bg-gray-700 transition-all duration-200">
                Connect GitHub
              </button>
            </div>
          </div>

          {/* File Upload */}
          <div className="relative group">
            <BorderBeam 
              size={250} 
              duration={20} 
              colorFrom="#ec4899" 
              colorTo="#8b5cf6" 
              borderWidth={1.5}
              delay={0.5}
            />
            <div className="relative bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-gray-900/70 hover-lift transition-all duration-300">
              <div className="text-center mb-4">
                <div className="text-4xl mb-3">📁</div>
                <h3 className="text-xl font-semibold text-white mb-2">File Upload</h3>
                <p className="text-gray-400 text-sm">Upload ZIP files or individual files</p>
              </div>
              <button className="w-full bg-gray-800 text-white py-3 rounded-lg font-medium hover:bg-gray-700 transition-all duration-200">
                Choose Files
              </button>
            </div>
          </div>
        </div>

        {/* Import Form */}
        <div className="relative">
          <BorderBeam 
            size={400} 
            duration={25} 
            colorFrom="#8b5cf6" 
            colorTo="#ec4899" 
            borderWidth={2}
          />
          <div className="relative bg-gray-900/50 backdrop-blur-sm border border-white/20 rounded-2xl p-8">
            <h3 className="text-xl font-semibold text-white mb-6">Project Details</h3>
            
            <form className="space-y-6">
              <div>
                <label htmlFor="projectName" className="block text-sm font-medium text-gray-300 mb-2">
                  Project Name
                </label>
                <input
                  type="text"
                  id="projectName"
                  name="projectName"
                  className="w-full px-4 py-3 bg-gray-800/50 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Enter project name"
                />
              </div>
              
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Describe your project..."
                ></textarea>
              </div>
              
              <div>
                <label htmlFor="framework" className="block text-sm font-medium text-gray-300 mb-2">
                  Primary Framework
                </label>
                <select
                  id="framework"
                  name="framework"
                  className="w-full px-4 py-3 bg-gray-800/50 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select framework</option>
                  <option value="nextjs">Next.js</option>
                  <option value="react">React</option>
                  <option value="vue">Vue.js</option>
                  <option value="angular">Angular</option>
                  <option value="vanilla">Vanilla JavaScript</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="language" className="block text-sm font-medium text-gray-300 mb-2">
                  Primary Language
                </label>
                <select
                  id="language"
                  name="language"
                  className="w-full px-4 py-3 bg-gray-800/50 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select language</option>
                  <option value="javascript">JavaScript</option>
                  <option value="typescript">TypeScript</option>
                  <option value="python">Python</option>
                  <option value="java">Java</option>
                  <option value="csharp">C#</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div className="flex items-center space-x-4">
                <input
                  type="checkbox"
                  id="enhanceWithAI"
                  name="enhanceWithAI"
                  className="w-4 h-4 text-purple-600 bg-gray-800 border-white/20 rounded focus:ring-purple-500 focus:ring-2"
                />
                <label htmlFor="enhanceWithAI" className="text-sm text-gray-300">
                  Enhance code with AI suggestions
                </label>
              </div>
              
              <div className="flex items-center space-x-4">
                <input
                  type="checkbox"
                  id="generateDocs"
                  name="generateDocs"
                  className="w-4 h-4 text-purple-600 bg-gray-800 border-white/20 rounded focus:ring-purple-500 focus:ring-2"
                />
                <label htmlFor="generateDocs" className="text-sm text-gray-300">
                  Generate documentation
                </label>
              </div>
              
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 rounded-lg font-semibold text-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 transform hover:scale-105 shadow-2xl shadow-purple-500/25"
              >
                Import Project
              </button>
            </form>
          </div>
        </div>

        {/* Benefits */}
        <div className="mt-12">
          <h3 className="text-lg font-semibold text-white mb-6 text-center">Why Import to Godfather AI?</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-xl">
              <div className="text-3xl mb-3">🚀</div>
              <h4 className="text-white font-semibold mb-2">AI Enhancement</h4>
              <p className="text-gray-400 text-sm">Get AI-powered suggestions to improve your existing code</p>
            </div>
            <div className="text-center p-6 bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-xl">
              <div className="text-3xl mb-3">📚</div>
              <h4 className="text-white font-semibold mb-2">Documentation</h4>
              <p className="text-gray-400 text-sm">Automatically generate comprehensive documentation</p>
            </div>
            <div className="text-center p-6 bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-xl">
              <div className="text-3xl mb-3">🔍</div>
              <h4 className="text-white font-semibold mb-2">Code Analysis</h4>
              <p className="text-gray-400 text-sm">Identify potential improvements and optimizations</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
