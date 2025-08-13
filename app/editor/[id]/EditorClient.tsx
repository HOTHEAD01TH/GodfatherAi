'use client';

import { useState, useEffect } from 'react';
import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
  FileTabs,
  SandpackFiles,
  UnstyledOpenInCodeSandboxButton,
  useSandpack
} from '@codesandbox/sandpack-react';
import { UserButton } from '@clerk/nextjs';
import { projectsStore } from '@/stores/projects';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Sparkles, Bot, Package, Play, Lightbulb, Globe, AlertTriangle, Plus } from 'lucide-react';

interface ProjectData {
  files: Record<string, string>;
  explanation: string;
}

interface EditorClientProps {
  projectId: string;
}

function RunButton() {
  const { sandpack } = useSandpack();
  
  return (
    <button
      onClick={() => sandpack.runSandpack()}
      className="group px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 font-medium shadow-lg shadow-green-500/25 transform hover:scale-105"
    >
      <Play className="w-4 h-4 inline mr-2" />
      Run Code
      <span className="ml-2 group-hover:translate-x-1 transition-transform duration-200">→</span>
    </button>
  );
}

export default function EditorClient({ projectId }: EditorClientProps) {
  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('editor');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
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

  const handleExportZip = async () => {
    if (!project) return;
    
    setIsExporting(true);
    try {
      const zip = new JSZip();
      
      // Check if we have multiple HTML files
      const htmlFiles = Object.keys(project.files).filter(file => 
        file.endsWith('.html') || file.endsWith('.htm')
      );
      
      if (htmlFiles.length > 1) {
        // For multi-page websites, create a proper navigation system
        const navigationHtml = `<!DOCTYPE html>
<html>
<head>
    <title>Multi-Page Website</title>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            margin: 0; 
            padding: 0; 
            background: #f8fafc;
        }
        .nav { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 1.5rem; 
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        .nav a { 
            color: white; 
            text-decoration: none; 
            margin-right: 1rem; 
            padding: 0.75rem 1.5rem; 
            border-radius: 8px; 
            font-weight: 500;
            transition: all 0.2s ease;
            border: 1px solid transparent;
        }
        .nav a:hover { 
            background: rgba(255, 255, 255, 0.1); 
            transform: translateY(-1px);
        }
        .nav a.active { 
            background: rgba(255, 255, 255, 0.2); 
            border-color: rgba(255, 255, 255, 0.3);
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .content { 
            padding: 2rem; 
            max-width: 1200px;
            margin: 0 auto;
        }
        iframe { 
            width: 100%; 
            height: 80vh; 
            border: none; 
            border-radius: 12px; 
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
            background: white;
        }
        .page-info { 
            background: white; 
            padding: 1.5rem; 
            border-radius: 12px; 
            margin-bottom: 1.5rem; 
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            border: 1px solid #e2e8f0;
        }
        .page-info h2 {
            color: #1e293b;
            margin: 0 0 0.5rem 0;
            font-size: 1.5rem;
            font-weight: 600;
        }
        .page-info p {
            color: #64748b;
            margin: 0;
            line-height: 1.6;
        }
        .nav-container {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5rem;
            align-items: center;
        }
        @media (max-width: 768px) {
            .nav { padding: 1rem; }
            .nav a { 
                margin-right: 0.5rem; 
                padding: 0.5rem 1rem; 
                font-size: 0.875rem;
            }
            .content { padding: 1rem; }
        }
    </style>
</head>
<body>
    <div class="nav">
        <div class="nav-container" id="navigation">
            ${htmlFiles.map((file, index) => {
              const fileName = file.split('/').pop()?.replace('.html', '').replace('.htm', '') || 'Page';
              const displayName = fileName === 'index' ? 'Home' : fileName.charAt(0).toUpperCase() + fileName.slice(1);
              return `<a href="#" onclick="loadPage('${fileName}.html', this)" ${index === 0 ? 'class="active"' : ''}>${displayName}</a>`;
            }).join('')}
        </div>
    </div>
    
    <div class="content">
        <div class="page-info">
            <h2>🌐 Multi-Page Website</h2>
            <p>This is a multi-page website generated by Godfather AI. Use the navigation above to switch between different pages. Each page is fully functional and can be edited independently.</p>
        </div>
        <iframe id="pageFrame" src="${htmlFiles[0].split('/').pop()}" title="Page Preview"></iframe>
    </div>

    <script>
        function loadPage(pagePath, linkElement) {
            // Remove active class from all links
            document.querySelectorAll('.nav a').forEach(a => a.classList.remove('active'));
            // Add active class to clicked link
            linkElement.classList.add('active');
            // Load the page in the iframe
            document.getElementById('pageFrame').src = pagePath;
        }
        
        // Handle iframe load errors
        document.getElementById('pageFrame').onerror = function() {
            this.src = 'data:text/html,<div style="padding: 2rem; text-align: center; color: #64748b;"><h1>Page not found</h1><p>The requested page could not be loaded.</p></div>';
        };
        
        // Add loading state
        document.getElementById('pageFrame').onload = function() {
            // Optional: Add any post-load logic here
        };
    </script>
</body>
</html>`;
        
        // Add the navigation HTML as index.html
        zip.file('index.html', navigationHtml);
        
        // Add all other HTML files with proper names
        htmlFiles.forEach(file => {
          const fileName = file.split('/').pop() || 'page.html';
          zip.file(fileName, project.files[file]);
        });
      } else {
        // Single page website - add all files as is
        Object.entries(project.files).forEach(([path, content]) => {
          // Remove leading slash if present
          const filePath = path.startsWith('/') ? path.substring(1) : path;
          zip.file(filePath, content);
        });
      }
      
      // Add default files if not already included
      const fileNames = Object.keys(project.files).map(file => 
        file.startsWith('/') ? file.substring(1) : file
      );
      
      if (!fileNames.includes('index.html') && htmlFiles.length <= 1) {
        zip.file('index.html', `<!DOCTYPE html>
<html>
  <head>
    <title>Project</title>
    <meta charset="UTF-8" />
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <div id="app"></div>
    <script src="index.js"></script>
  </body>
</html>`);
      }
      
      if (!fileNames.includes('styles.css')) {
        zip.file('styles.css', `body {
  font-family: sans-serif;
  margin: 0;
  padding: 20px;
  background: #f5f5f5;
}

#app {
  max-width: 1200px;
  margin: 0 auto;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}`);
      }
      
      // Generate and download the zip file
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, 'project.zip');
    } catch (error) {
      console.error('Failed to export project:', error);
      alert('Failed to export project');
    } finally {
      setIsExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 via-transparent to-pink-500/20"></div>
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(139,92,246,0.1),transparent_50%)]"></div>
        </div>
        
        <div className="text-center relative z-10">
          <div className="w-20 h-20 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin mx-auto mb-6"></div>
          <h2 className="text-2xl font-bold text-white mb-2">Loading Project</h2>
          <p className="text-gray-400">Preparing your development environment...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 via-transparent to-pink-500/20"></div>
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(139,92,246,0.1),transparent_50%)]"></div>
        </div>
        
        <div className="text-center relative z-10 max-w-md mx-auto">
          <div className="w-20 h-20 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Project Not Found</h2>
          <p className="text-gray-400 mb-6">The project you're looking for doesn't exist or has been removed.</p>
          <Link 
            href="/new" 
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-200 font-semibold shadow-lg shadow-purple-500/25 transform hover:scale-105"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create New Project
            <span className="ml-2 group-hover:translate-x-1 transition-transform duration-200">→</span>
          </Link>
        </div>
      </div>
    );
  }

  // Prepare files for Sandpack with default HTML if not provided
  const sandpackFiles: SandpackFiles = {};
  
  // First add all project files
  Object.entries(project.files).forEach(([path, content]) => {
    // Ensure all paths start with a slash for consistency
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    sandpackFiles[normalizedPath] = { code: content };
  });
  
  // Check if we have multiple HTML files
  const htmlFiles = Object.keys(sandpackFiles).filter(file => 
    file.endsWith('.html') || file.endsWith('.htm')
  );
  
  // If we have multiple HTML files, create a navigation system
  if (htmlFiles.length > 1) {
    // Create a main index.html that serves as a router
    const navigationHtml = `<!DOCTYPE html>
<html>
<head>
    <title>Multi-Page Website</title>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            margin: 0; 
            padding: 0; 
            background: #f8fafc;
        }
        .nav { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 1.5rem; 
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }
        .nav a { 
            color: white; 
            text-decoration: none; 
            margin-right: 1rem; 
            padding: 0.75rem 1.5rem; 
            border-radius: 8px; 
            font-weight: 500;
            transition: all 0.2s ease;
            border: 1px solid transparent;
        }
        .nav a:hover { 
            background: rgba(255, 255, 255, 0.1); 
            transform: translateY(-1px);
        }
        .nav a.active { 
            background: rgba(255, 255, 255, 0.2); 
            border-color: rgba(255, 255, 255, 0.3);
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .content { 
            padding: 2rem; 
            max-width: 1200px;
            margin: 0 auto;
        }
        iframe { 
            width: 100%; 
            height: 80vh; 
            border: none; 
            border-radius: 12px; 
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
            background: white;
        }
        .page-info { 
            background: white; 
            padding: 1.5rem; 
            border-radius: 12px; 
            margin-bottom: 1.5rem; 
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            border: 1px solid #e2e8f0;
        }
        .page-info h2 {
            color: #1e293b;
            margin: 0 0 0.5rem 0;
            font-size: 1.5rem;
            font-weight: 600;
        }
        .page-info p {
            color: #64748b;
            margin: 0;
            line-height: 1.6;
        }
        .nav-container {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5rem;
            align-items: center;
        }
        @media (max-width: 768px) {
            .nav { padding: 1rem; }
            .nav a { 
                margin-right: 0.5rem; 
                padding: 0.5rem 1rem; 
                font-size: 0.875rem;
            }
            .content { padding: 1rem; }
        }
    </style>
</head>
<body>
    <div class="nav">
        <div class="nav-container" id="navigation">
            ${htmlFiles.map((file, index) => {
              const fileName = file.split('/').pop()?.replace('.html', '').replace('.htm', '') || 'Page';
              const displayName = fileName === 'index' ? 'Home' : fileName.charAt(0).toUpperCase() + fileName.slice(1);
              return `<a href="#" onclick="loadPage('${fileName}.html', this)" ${index === 0 ? 'class="active"' : ''}>${displayName}</a>`;
            }).join('')}
        </div>
    </div>
    
    <div class="content">
        <div class="page-info">
            <h2>🌐 Multi-Page Website</h2>
            <p>This is a multi-page website generated by Godfather AI. Use the navigation above to switch between different pages. Each page is fully functional and can be edited independently.</p>
        </div>
        <iframe id="pageFrame" src="${htmlFiles[0].split('/').pop()}" title="Page Preview"></iframe>
    </div>

    <script>
        function loadPage(pagePath, linkElement) {
            // Remove active class from all links
            document.querySelectorAll('.nav a').forEach(a => a.classList.remove('active'));
            // Add active class to clicked link
            linkElement.classList.add('active');
            // Load the page in the iframe
            document.getElementById('pageFrame').src = pagePath;
        }
        
        // Handle iframe load errors
        document.getElementById('pageFrame').onerror = function() {
            this.src = 'data:text/html,<div style="padding: 2rem; text-align: center; color: #64748b;"><h1>Page not found</h1><p>The requested page could not be loaded.</p></div>';
        };
        
        // Add loading state
        document.getElementById('pageFrame').onload = function() {
            // Optional: Add any post-load logic here
        };
    </script>
</body>
</html>`;
    
    sandpackFiles['/index.html'] = { code: navigationHtml };
  } else {
    // Single page or no HTML files - add default index.html
    const hasIndexHtml = Object.keys(sandpackFiles).some(file => file.includes('index.html'));
    if (!hasIndexHtml) {
      sandpackFiles['/index.html'] = {
        code: `<!DOCTYPE html>
<html>
  <head>
    <title>Project</title>
    <meta charset="UTF-8" />
    <link rel="stylesheet" href="styles.css">
  </head>
  <body>
    <div id="app"></div>
    <script src="index.js"></script>
  </body>
</html>`
      };
    }
  }
  
  // Ensure we have styles.css file
  const hasStyles = Object.keys(sandpackFiles).some(file => file.includes('styles.css'));
  if (!hasStyles) {
    sandpackFiles['/styles.css'] = {
      code: `body {
  font-family: sans-serif;
  margin: 0;
  padding: 20px;
  background: #f5f5f5;
}

#app {
  max-width: 1200px;
  margin: 0 auto;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}`
    };
  }

  return (
    <div className="h-screen w-full flex flex-col bg-black overflow-hidden relative">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 via-transparent to-pink-500/20"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(139,92,246,0.1),transparent_50%)]"></div>
      </div>
      
      {/* Enhanced Header with new design */}
      <header className="relative z-10 bg-gray-900/80 backdrop-blur-xl border-b border-white/10 shadow-lg">
        <div className="w-full px-4 py-4 sm:px-6 flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Godfather AI
            </Link>
            <div className="hidden md:block w-px h-8 bg-white/20"></div>
            <div className="flex space-x-1">
              <button
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  activeTab === 'editor'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
                onClick={() => setActiveTab('editor')}
              >
                <Sparkles className="w-4 h-4 inline mr-2" />
                Code Editor
              </button>
              <button
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  activeTab === 'ai'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
                onClick={() => setActiveTab('ai')}
                title="Didn't like it? Make changes to your website with AI assistance"
              >
                <Bot className="w-4 h-4 inline mr-2" />
                AI Assistant
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center space-x-2 text-sm text-gray-400">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span>AI System Online</span>
            </div>
            
            <button
              onClick={handleExportZip}
              disabled={isExporting}
              className="group px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium shadow-lg shadow-purple-500/25 transform hover:scale-105"
            >
              {isExporting ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Exporting...
                </div>
              ) : (
                <>
                  <Package className="w-4 h-4 inline mr-2" />
                  Export ZIP
                  <span className="ml-2 group-hover:translate-x-1 transition-transform duration-200">→</span>
                </>
              )}
            </button>
            
            <Link href="/dashboard" className="px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200 font-medium">
              Dashboard
            </Link>
            
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col overflow-hidden">
        {activeTab === 'editor' ? (
          <div className="flex-1 overflow-hidden">
            <SandpackProvider
              theme="dark"
              files={sandpackFiles}
              template="vanilla"
              customSetup={{
                entry: "/index.html",
              }}
              options={{
                autorun: false,
                externalResources: ["https://cdn.tailwindcss.com"]
              }}
            >
              <div className="flex h-full flex-col">
                {/* Enhanced toolbar */}
                <div className="flex items-center justify-between bg-gray-800/80 backdrop-blur-sm p-3 border-b border-gray-700/50">
                  <div className="flex items-center space-x-3">
                    <RunButton />
                    
                    <UnstyledOpenInCodeSandboxButton className="px-4 py-2 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200 font-medium" />
                  </div>
                  
                  <div className="flex items-center space-x-2 text-sm text-gray-400">
                    <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                    <span>Live Preview Active</span>
                  </div>
                </div>
                
                <div className="flex-1 flex">
                  <div className="w-1/2 h-full relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                    <SandpackCodeEditor 
                      showLineNumbers={true} 
                      showInlineErrors={true}
                      wrapContent={true}
                      className="w-full h-full"
                      style={{ height: 'calc(100vh - 140px)' }}
                    />
                  </div>
                  <div className="w-1/2 h-full relative">
                    <div className="absolute inset-0 bg-gradient-to-l from-pink-500/5 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                    <SandpackPreview 
                      showRefreshButton={true}
                      showOpenInCodeSandbox={false}
                      className="w-full h-full" 
                      style={{ height: 'calc(100vh - 140px)' }}
                    />
                  </div>
                </div>
              </div>
            </SandpackProvider>
          </div>
        ) : (
          <div className="flex-1 p-6 bg-gray-900/50 overflow-auto">
            <div className="max-w-4xl mx-auto">
             
              
              {/* AI Assistant Form */}
              <div className="p-6 bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-600/50 shadow-xl">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-white">AI Code Assistant</h3>
                    <p className="text-gray-400 text-sm">Describe what you want to change and let AI help you</p>
                  </div>
                </div>
                
                <form onSubmit={handleAiAssist} className="space-y-6">
                  <div>
                    <label htmlFor="ai-prompt" className="block text-sm font-medium text-gray-300 mb-3">
                      What would you like to modify?
                    </label>
                    <textarea
                      id="ai-prompt"
                      className="w-full h-40 p-4 bg-gray-700/80 border border-gray-600/50 rounded-xl text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 resize-none placeholder-gray-400"
                      placeholder="Example: Add dark mode to the application, or create a new contact page"
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      required
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      Be specific about what you want to change or add to your project
                    </p>
                  </div>
                  
                  <button
                    type="submit"
                    disabled={isGenerating || !aiPrompt.trim()}
                    className="group w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold text-lg shadow-lg shadow-purple-500/25 transform hover:scale-105"
                  >
                    {isGenerating ? (
                      <div className="flex items-center justify-center">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                        AI is thinking...
                      </div>
                    ) : (
                      <>
                        <Lightbulb className="w-5 h-5 inline mr-2" />
                        Update Code with AI
                        <span className="ml-2 group-hover:translate-x-1 transition-transform duration-200">→</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
              <br></br>
               {/* Project Explanation Card */}
               <div className="mb-6 p-6 bg-gray-800/60 backdrop-blur-sm rounded-2xl border border-gray-600/50 shadow-xl">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                    <Lightbulb className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white">Project Explanation</h3>
                </div>
                <p className="text-gray-300 leading-relaxed">{project.explanation}</p>
              </div>
              
              {/* Multi-page website info */}
              {Object.keys(project.files).filter(file => 
                file.endsWith('.html') || file.endsWith('.htm')
              ).length > 1 && (
                <div className="mb-6 p-6 bg-blue-600/10 border border-blue-500/30 rounded-2xl backdrop-blur-sm">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Globe className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-blue-300 mb-2">Multi-Page Website Detected</h4>
                      <p className="text-blue-200 leading-relaxed">
                        This project contains multiple HTML pages. The live preview will show a navigation system 
                        allowing you to switch between pages. When you export, you'll get a complete multi-page 
                        website with proper navigation.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
          </div>
        )}
      </div>
    </div>
  );
} 