'use client';

import { useState, useEffect } from 'react';
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
  FileTabs,
  SandpackFiles
} from '@codesandbox/sandpack-react';
import { UserButton } from '@clerk/nextjs';
import { projectsStore } from '@/stores/projects';
import { useRouter } from 'next/navigation';

interface ProjectData {
  files: Record<string, string>;
  explanation: string;
}

interface EditorClientProps {
  projectId: string;
}

export default function EditorClient({ projectId }: EditorClientProps) {
  // Rest of your component code, replacing all params.id with projectId prop
  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('editor');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const router = useRouter();

  const getProject = projectsStore(state => state.get);
  
  useEffect(() => {
    const fetchProject = async () => {
      try {
        const projectData = getProject(projectId);
        if (projectData) {
          setProject(projectData);
        } else {
          router.push('/new');
          return;
        }
      } catch (error) {
        console.error('Error fetching project:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [projectId, getProject, router]);

  const handleAiAssist = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsGenerating(true);
    
    try {
      // Call the AI API to get code suggestions
      const response = await fetch('/api/ai/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          projectId: projectId,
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
        projectsStore.setState(state => ({
          ...state,
          files: data.files,
          explanation: data.explanation
        }));
      }
      
      setAiPrompt('');
    } catch (error) {
      console.error('Error updating project with AI:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">Loading...</div>;
  }

  if (!project) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">Project not found</div>;
  }

  // Prepare files for Sandpack
  const sandpackFiles: SandpackFiles = {};
  Object.entries(project.files).forEach(([path, content]) => {
    sandpackFiles[path] = { code: content };
  });

  return (
    <div className="min-h-screen flex flex-col bg-gray-900">
      <header className="bg-gray-800 shadow z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 flex justify-between items-center">
          <h1 className="text-xl font-bold text-white">AI Code Builder</h1>
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>

      <div className="flex-1 flex flex-col">
        <SandpackProvider
          template="vanilla"
          files={sandpackFiles}
          theme="dark"
          customSetup={{
            entry: "/index.html",
            files: {
              "/index.html": {
                code: `<!DOCTYPE html>
<html>
  <head>
    <title>Todo App</title>
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <div id="app"></div>
    <script src="index.js"></script>
  </body>
</html>`
              },
              "/styles.css": sandpackFiles["styles.css"] || { code: "" },
              "/index.js": sandpackFiles["index.js"] || sandpackFiles["script.js"] || { code: "" }
            }
          }}
          options={{
            showNavigator: false,
            showTabs: true,
            showLineNumbers: true,
            showInlineErrors: true,
            wrapContent: true,
            editorHeight: "70vh",
            classes: {
              "sp-wrapper": "!bg-gray-900",
              "sp-layout": "!bg-gray-900",
              "sp-tab-button": "!bg-gray-800 !text-gray-300",
              "sp-tab-button-active": "!bg-gray-700 !text-white"
            }
          }}
        >
          <div className="flex-1 flex flex-col">
            <div className="border-b border-gray-700">
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex space-x-8">
                  <button
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'editor'
                        ? 'border-blue-500 text-blue-400'
                        : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-600'
                    }`}
                    onClick={() => setActiveTab('editor')}
                  >
                    Code Editor
                  </button>
                  <button
                    className={`py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'ai'
                        ? 'border-blue-500 text-blue-400'
                        : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-600'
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
                <SandpackLayout className="!bg-gray-900">
                  <div className="flex-1 flex flex-col">
                    <FileTabs />
                    <div className="flex-1 overflow-hidden">
                      <SandpackCodeEditor 
                        showLineNumbers={true} 
                        showInlineErrors 
                        wrapContent 
                        style={{ height: '70vh' }}
                      />
                    </div>
                  </div>
                  <div className="flex-1">
                    <SandpackPreview style={{ height: '70vh' }} />
                  </div>
                </SandpackLayout>
              ) : (
                <div className="flex-1 flex flex-col p-4 bg-gray-800">
                  <div className="mb-4 p-4 bg-gray-700 rounded-lg">
                    <h3 className="font-medium mb-2 text-white">Project Explanation</h3>
                    <p className="text-gray-300">{project.explanation}</p>
                  </div>
                  
                  <form onSubmit={handleAiAssist} className="flex-1 flex flex-col">
                    <div className="mb-4 flex-1">
                      <label htmlFor="ai-prompt" className="block text-sm font-medium text-gray-300 mb-2">
                        Ask AI to modify your code
                      </label>
                      <textarea
                        id="ai-prompt"
                        className="w-full h-40 p-3 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-blue-500 focus:border-blue-500"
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