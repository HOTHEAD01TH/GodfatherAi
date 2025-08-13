import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { BackgroundBeams } from '../components/background';
import { BorderBeam } from '../components/border-beam';

export default async function Projects() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  // Mock data for demonstration
  const projects = [
    { id: 1, name: 'E-commerce Platform', status: 'completed', lastModified: '2 hours ago', type: 'Next.js', description: 'A full-stack e-commerce platform with payment integration and admin dashboard' },
    { id: 2, name: 'Portfolio Website', status: 'building', lastModified: '1 hour ago', type: 'React', description: 'Personal portfolio website with modern design and animations' },
    { id: 3, name: 'Blog System', status: 'completed', lastModified: '1 day ago', type: 'Vue.js', description: 'Content management system with markdown support and SEO optimization' },
    { id: 4, name: 'Dashboard App', status: 'completed', lastModified: '3 days ago', type: 'Angular', description: 'Analytics dashboard with real-time data visualization' },
    { id: 5, name: 'Task Manager', status: 'completed', lastModified: '1 week ago', type: 'React', description: 'Project management tool with team collaboration features' },
    { id: 6, name: 'Weather App', status: 'completed', lastModified: '2 weeks ago', type: 'Vue.js', description: 'Weather application with location-based forecasts' },
    { id: 7, name: 'Chat Application', status: 'planning', lastModified: '3 weeks ago', type: 'Next.js', description: 'Real-time chat application with video calling capabilities' },
    { id: 8, name: 'Recipe Finder', status: 'completed', lastModified: '1 month ago', type: 'React', description: 'Recipe search engine with ingredient-based filtering' }
  ];

  const statusColors = {
    completed: 'bg-green-500',
    building: 'bg-yellow-500',
    planning: 'bg-blue-500',
    paused: 'bg-gray-500'
  };

  const typeColors = {
    'Next.js': 'from-blue-500 to-purple-500',
    'React': 'from-blue-400 to-cyan-400',
    'Vue.js': 'from-green-400 to-emerald-400',
    'Angular': 'from-red-500 to-pink-500'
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
              <span className="text-gray-300 text-sm">Projects</span>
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

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 relative z-10">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Your Projects</h1>
            <p className="text-gray-400">Manage and organize all your AI-generated projects</p>
          </div>
          <Link href="/new" className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all duration-200 hover-lift">
            + New Project
          </Link>
        </div>

        {/* Filters and Search */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search projects..."
                className="w-full px-4 py-3 bg-gray-900/50 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <select className="px-4 py-3 bg-gray-900/50 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent">
              <option value="">All Types</option>
              <option value="nextjs">Next.js</option>
              <option value="react">React</option>
              <option value="vue">Vue.js</option>
              <option value="angular">Angular</option>
            </select>
            <select className="px-4 py-3 bg-gray-900/50 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent">
              <option value="">All Status</option>
              <option value="completed">Completed</option>
              <option value="building">Building</option>
              <option value="planning">Planning</option>
              <option value="paused">Paused</option>
            </select>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, index) => (
            <div key={project.id} className="relative group animate-fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
              <BorderBeam 
                size={200} 
                duration={15} 
                colorFrom="#8b5cf6" 
                colorTo="#ec4899" 
                borderWidth={1.5}
                delay={index * 0.2}
              />
              <div className="relative bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-gray-900/70 hover-lift transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-semibold text-lg">
                    {project.name.charAt(0)}
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${statusColors[project.status as keyof typeof statusColors]}`}></div>
                    <span className="text-xs text-gray-400 capitalize">{project.status}</span>
                  </div>
                </div>
                
                <h3 className="text-lg font-semibold text-white mb-2">{project.name}</h3>
                <p className="text-gray-400 text-sm mb-4 line-clamp-2">{project.description}</p>
                
                <div className="flex items-center justify-between mb-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${typeColors[project.type as keyof typeof typeColors]} bg-clip-text text-transparent`}>
                    {project.type}
                  </span>
                  <span className="text-xs text-gray-500">{project.lastModified}</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Link 
                    href={`/editor/${project.id}`} 
                    className="flex-1 text-center bg-gradient-to-r from-purple-600 to-pink-600 text-white py-2 rounded-lg text-sm font-medium hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
                  >
                    Edit
                  </Link>
                  <button className="px-3 py-2 text-gray-400 hover:text-white transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {projects.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4 animate-pulse-slow">🚀</div>
            <h3 className="text-2xl font-bold text-white mb-2">No projects yet</h3>
            <p className="text-gray-400 mb-6 max-w-md mx-auto">
              Start building your first AI-powered project. Our AI will help you create amazing web applications in minutes.
            </p>
            <Link href="/new" className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold text-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 hover-lift">
              Create Your First Project
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
