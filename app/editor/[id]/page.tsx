'use client';

import { useState, useEffect } from 'react';
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
  FileTabs
} from '@codesandbox/sandpack-react';
import { UserButton } from '@clerk/nextjs';

// Define interface for project data
interface ProjectFile {
  [key: string]: string;
}

interface ProjectData {
  files: Record<string, string>;
  explanation: string;
  [key: string]: any; // For any additional properties
}

// Temporary in-memory storage for demo purposes
// In a real app, you'd fetch this from an API/database
const projectsStore = new Map<string, ProjectData>();

export default function EditorPage({ params }: { params: { id: string } }) {
  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('editor');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // In a real app, fetch the project data from an API
    const fetchProject = async () => {
      try {
        // Simulate API call with local storage or session data
        const projectData = projectsStore.get(params.id);
        
        if (projectData) {
          setProject(projectData);
        } else {
          // For demo purposes: if no project exists, redirect to a new page
          window.location.href = '/new';
          return;
        }
      } catch (error) {
        console.error('Error fetching project:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [params.id]);

  const handleAiAssist = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsGenerating(true);
    
    try {
      // Call the AI API to get code suggestions
      const response = await fetch('/api/ai/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          projectId: params.id,
          prompt: aiPrompt,
          currentFiles: project?.files || {}
        }),
      });
      
      if (!response.ok) throw new Error('Failed to update project');
      
      const data = await response.json();
      
      // Update the project with new files
      setProject(prev => {
        if (!prev) return null;
        return {
          ...prev,
          files: data.files,
          explanation: data.explanation
        };
      });
      
      // Update in-memory store
      if (project) {
        projectsStore.set(params.id, {
          ...project,
          files: data.files,
          explanation: data.explanation
        });
      }
      
      setAiPrompt('');
    } catch (error) {
      console.error('Error updating project with AI:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!project) {
    return <div className="min-h-screen flex items-center justify-center">Project not found</div>;
  }

  // Prepare files for Sandpack
  const sandpackFiles: Record<string, { code: string }> = {};
  Object.entries(project.files).forEach(([path, content]) => {
    sandpackFiles[path] = { code: content };
  });

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white shadow z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">AI Code Builder</h1>
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>

      <div className="flex-1 flex flex-col">
        <SandpackProvider
          template="vanilla"
          files={sandpackFiles}
          theme="light"
        >
          <div className="flex-1 flex flex-col">
            <div className="border-b">
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex space-x-8">
                  <button
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'editor'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                    onClick={() => setActiveTab('editor')}
                  >
                    Code Editor
                  </button>
                  <button
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'ai'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                    onClick={() => setActiveTab('ai')}
                  >
                    AI Assistant
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 flex">
              {activeTab === 'editor' ? (
                <SandpackLayout>
                  <div className="flex-1 flex flex-col">
                    <FileTabs />
                    <div className="flex-1 overflow-hidden">
                      <SandpackCodeEditor showLineNumbers={true} showInlineErrors wrapContent />
                    </div>
                  </div>
                  <div className="flex-1">
                    <SandpackPreview />
                  </div>
                </SandpackLayout>
              ) : (
                <div className="flex-1 flex flex-col p-4">
                  <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-medium mb-2">Project Explanation</h3>
                    <p className="text-gray-700">{project.explanation}</p>
                  </div>
                  
                  <form onSubmit={handleAiAssist} className="flex-1 flex flex-col">
                    <div className="mb-4 flex-1">
                      <label htmlFor="ai-prompt" className="block text-sm font-medium text-gray-700 mb-2">
                        Ask AI to modify your code
                      </label>
                      <textarea
                        id="ai-prompt"
                        className="w-full h-40 p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Example: Add dark mode to the application"
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        required
                      />
                    </div>
                    
                    <button
                      type="submit"
                      disabled={isGenerating || !aiPrompt.trim()}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                      {isGenerating ? 'Generating...' : 'Update Code'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </SandpackProvider>
      </div>
    </div>
  );
}