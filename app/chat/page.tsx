import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';
import { BackgroundBeams } from '../components/background';
import { BorderBeam } from '../components/border-beam';

export default async function Chat() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  // Mock chat messages
  const messages = [
    { id: 1, type: 'user', content: 'How can I create a responsive navigation menu?', timestamp: '2:30 PM' },
    { id: 2, type: 'ai', content: 'I can help you create a responsive navigation menu! Here\'s a modern approach using CSS Grid and Flexbox...', timestamp: '2:31 PM' },
    { id: 3, type: 'user', content: 'Can you show me the code for that?', timestamp: '2:32 PM' },
    { id: 4, type: 'ai', content: 'Absolutely! Here\'s a complete example with HTML and CSS...', timestamp: '2:33 PM' }
  ];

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
              <span className="text-gray-300 text-sm">AI Chat</span>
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
          <h1 className="text-3xl font-bold text-white mb-2">AI Development Assistant</h1>
          <p className="text-gray-400">Get help with coding, design, and development questions</p>
        </div>

        {/* Chat Interface */}
        <div className="relative">
          <BorderBeam 
            size={400} 
            duration={25} 
            colorFrom="#8b5cf6" 
            colorTo="#ec4899" 
            borderWidth={2}
          />
          <div className="relative bg-gray-900/50 backdrop-blur-sm border border-white/20 rounded-2xl overflow-hidden">
            {/* Chat Messages */}
            <div className="h-96 overflow-y-auto p-6 space-y-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                    message.type === 'user' 
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white' 
                      : 'bg-gray-800/50 text-gray-200 border border-white/10'
                  }`}>
                    <p className="text-sm">{message.content}</p>
                    <p className={`text-xs mt-2 ${
                      message.type === 'user' ? 'text-purple-200' : 'text-gray-400'
                    }`}>
                      {message.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Chat Input */}
            <div className="border-t border-white/10 p-4">
              <div className="flex space-x-3">
                <input
                  type="text"
                  placeholder="Ask me anything about development..."
                  className="flex-1 px-4 py-3 bg-gray-800/50 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 transition-all duration-200 hover-lift">
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-white mb-4">Quick Questions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              'How do I implement authentication?',
              'Best practices for responsive design?',
              'How to optimize performance?',
              'Setting up a database?',
              'Deployment strategies?',
              'Testing best practices?'
            ].map((question, index) => (
              <button
                key={index}
                className="text-left p-4 bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-lg text-gray-300 hover:bg-gray-900/70 hover:border-purple-500/30 transition-all duration-300 hover-lift"
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        {/* AI Capabilities */}
        <div className="mt-12">
          <h3 className="text-lg font-semibold text-white mb-4">What I can help you with:</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-lg">
              <div className="text-2xl mb-2">💻</div>
              <h4 className="text-white font-medium mb-2">Code Generation</h4>
              <p className="text-gray-400 text-sm">Generate code snippets and complete functions</p>
            </div>
            <div className="text-center p-4 bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-lg">
              <div className="text-2xl mb-2">🎨</div>
              <h4 className="text-white font-medium mb-2">Design Help</h4>
              <p className="text-gray-400 text-sm">Get guidance on UI/UX and design patterns</p>
            </div>
            <div className="text-center p-4 bg-gray-900/50 backdrop-blur-sm border border-white/10 rounded-lg">
              <div className="text-2xl mb-2">🔧</div>
              <h4 className="text-white font-medium mb-2">Debugging</h4>
              <p className="text-gray-400 text-sm">Help troubleshoot and fix code issues</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
