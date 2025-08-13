import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { BackgroundBeams } from '../components/background';
import { BorderBeam } from '../components/border-beam';

export default async function Dashboard() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  // Mock data for demonstration
  const stats = [
    { label: 'Total Projects', value: '12', change: '+3', changeType: 'positive' },
    { label: 'Active Builds', value: '2', change: '+1', changeType: 'positive' },
    { label: 'Deployments', value: '8', change: '+2', changeType: 'positive' },
    { label: 'AI Credits', value: '1,250', change: '-50', changeType: 'negative' }
  ];

  const recentProjects = [
    { id: 1, name: 'E-commerce Platform', status: 'completed', lastModified: '2 hours ago', type: 'Next.js' },
    { id: 2, name: 'Portfolio Website', status: 'building', lastModified: '1 hour ago', type: 'React' },
    { id: 3, name: 'Blog System', status: 'completed', lastModified: '1 day ago', type: 'Vue.js' },
    { id: 4, name: 'Dashboard App', status: 'completed', lastModified: '3 days ago', type: 'Angular' }
  ];

  const quickActions = [
    { name: 'New Project', href: '/new', icon: '🚀', description: 'Start building from scratch' },
    { name: 'Templates', href: '/templates', icon: '📋', description: 'Browse project templates' },
    { name: 'Import Code', href: '/import', icon: '📥', description: 'Import existing codebase' },
    { name: 'AI Chat', href: '/chat', icon: '💬', description: 'Get AI assistance' }
  ];

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      <BackgroundBeams className="opacity-30" />
      
      {/* Enhanced Header */}
      <header className="relative z-10 bg-gray-900/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Godfather AI
              </h1>
              <div className="hidden md:block w-px h-8 bg-white/20"></div>
              <span className="text-gray-300 text-sm">Dashboard</span>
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
        {/* Welcome Section */}
        <div className="mb-8 animate-fade-in-up">
          <h2 className="text-3xl font-bold text-white mb-2">Welcome back, Developer! 👋</h2>
          <p className="text-gray-400">Ready to build something amazing today?</p>
        </div>

        {/* Stats Grid
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="relative group animate-fade-in-up" style={{ animationDelay: `${index * 0.1}s` }}>
              <BorderBeam 
                size={200} 
                duration={15} 
                colorFrom="#8b5cf6" 
                colorTo="#ec4899" 
                borderWidth={1.5}
                delay={index * 0.5}
              />
              <div className="relative bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-gray-900/70 hover-lift transition-all duration-300">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm font-medium">{stat.label}</p>
                    <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                  </div>
                  <div className={`text-sm font-medium ${
                    stat.changeType === 'positive' ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {stat.change}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div> */}

        {/* Quick Actions */}
        <div className="mb-8 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <h3 className="text-xl font-semibold text-white mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Link key={index} href={action.href} className="group">
                <div className="relative bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:bg-gray-900/70 hover:border-purple-500/30 hover-lift transition-all duration-300">
                  <div className="text-3xl mb-3">{action.icon}</div>
                  <h4 className="text-white font-semibold mb-2 group-hover:text-purple-400 transition-colors">
                    {action.name}
                  </h4>
                  <p className="text-gray-400 text-sm">{action.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Projects */}
        <div className="mb-8 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-white">Recent Projects</h3>
            <Link href="/projects" className="text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors">
              View All →
            </Link>
          </div>
          
          <div className="bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden glass-dark">
            {recentProjects.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4 animate-pulse-slow">🚀</div>
                <h3 className="text-lg font-medium mb-2 text-white">No projects yet</h3>
                <p className="text-gray-400 mb-4">Create your first project to get started</p>
                <Link href="/new" className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all duration-200 hover-lift">
                  Create Project
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {recentProjects.map((project, index) => (
                  <div key={project.id} className="p-6 hover:bg-gray-800/30 transition-colors animate-fade-in-up" style={{ animationDelay: `${0.8 + index * 0.1}s` }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-semibold">
                          {project.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-white font-medium">{project.name}</h4>
                          <div className="flex items-center space-x-3 text-sm text-gray-400">
                            <span className="flex items-center space-x-1">
                              <div className={`w-2 h-2 rounded-full ${
                                project.status === 'completed' ? 'bg-green-400' : 'bg-yellow-400'
                              }`}></div>
                              <span className="capitalize">{project.status}</span>
                            </span>
                            <span>•</span>
                            <span>{project.type}</span>
                            <span>•</span>
                            <span>{project.lastModified}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Link href={`/editor/${project.id}`} className="px-3 py-1 text-sm text-purple-400 hover:text-purple-300 transition-colors">
                          Edit
                        </Link>
                        <button className="px-3 py-1 text-sm text-gray-400 hover:text-white transition-colors">
                          ⋯
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* AI Insights */}
        <div className="mb-8 animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
          <h3 className="text-xl font-semibold text-white mb-4">AI Insights</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="relative animate-slide-in-left">
              <BorderBeam 
                size={250} 
                duration={20} 
                colorFrom="#8b5cf6" 
                colorTo="#ec4899" 
                borderWidth={1.5}
              />
              <div className="relative bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl p-6 backdrop-blur-sm glass">
                <h4 className="text-white font-semibold mb-3">💡 Pro Tip</h4>
                <p className="text-gray-300 mb-4">
                  Try using more descriptive prompts for better AI-generated code. Include specific requirements, 
                  design preferences, and functionality details.
                </p>
                <button className="text-purple-400 hover:text-purple-300 text-sm font-medium transition-colors">
                  Learn More →
                </button>
              </div>
            </div>
            
            <div className="relative animate-slide-in-right">
              <BorderBeam 
                size={250} 
                duration={20} 
                colorFrom="#ec4899" 
                colorTo="#8b5cf6" 
                borderWidth={1.5}
                delay={1}
              />
              <div className="relative bg-gradient-to-br from-pink-500/10 to-purple-500/10 border border-pink-500/20 rounded-xl p-6 backdrop-blur-sm glass">
                <h4 className="text-white font-semibold mb-3">🚀 Performance</h4>
                <p className="text-gray-300 mb-4">
                  Your projects are building 23% faster than last week! Keep up the great work with 
                  optimized prompts and clear specifications.
                </p>
                <button className="text-pink-400 hover:text-pink-300 text-sm font-medium transition-colors">
                  View Analytics →
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}