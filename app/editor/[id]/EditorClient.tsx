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
      className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 m-2"
    >
      Run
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
    return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">Loading...</div>;
  }

  if (!project) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">Project not found</div>;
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
    <div className="h-screen w-full flex flex-col bg-gray-900 overflow-hidden">
      <header className="bg-gray-800 shadow z-10">
        <div className="w-full px-4 py-3 sm:px-6 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Link href="/" className="text-xl font-bold text-white">
              AI Code Builder
            </Link>
            <div className="flex space-x-4">
              <button
                className={`px-3 py-1 text-sm ${
                  activeTab === 'editor'
                    ? 'bg-blue-600 text-white rounded'
                    : 'text-gray-300 hover:text-white'
                }`}
                onClick={() => setActiveTab('editor')}
              >
                Code Editor
              </button>
              <button
                className={`px-3 py-1 text-sm ${
                  activeTab === 'ai'
                    ? 'bg-blue-600 text-white rounded'
                    : 'text-gray-300 hover:text-white'
                }`}
                onClick={() => setActiveTab('ai')}
              >
                AI Assistant
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={handleExportZip}
              disabled={isExporting}
              className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isExporting ? 'Exporting...' : 'Export ZIP'}
            </button>
            <Link href="/dashboard" className="text-sm text-gray-300 hover:text-white">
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
                <div className="flex items-center justify-between bg-gray-800 p-1 border-b border-gray-700">
    
                  <div className="flex items-center">
                    <RunButton />
                    <UnstyledOpenInCodeSandboxButton className="px-2 py-1 text-gray-300 hover:text-white text-sm" />
                  </div>
                </div>
                <div className="flex-1 flex">
                  <SandpackCodeEditor 
                    showLineNumbers={true} 
                    showInlineErrors={true}
                    wrapContent={true}
                    className="w-1/2 h-full"
                    style={{ height: 'calc(100vh - 100px)' }}
                  />
                  <SandpackPreview 
                    showRefreshButton={true}
                    showOpenInCodeSandbox={false}
                    className="w-1/2 h-full" 
                    style={{ height: 'calc(100vh - 100px)' }}
                  />
                </div>
              </div>
            </SandpackProvider>
          </div>
        ) : (
          <div className="flex-1 p-4 bg-gray-800 overflow-auto">
            <div className="mb-4 p-4 bg-gray-700 rounded-lg">
              <h3 className="font-medium mb-2 text-white">Project Explanation</h3>
              <p className="text-gray-300">{project.explanation}</p>
            </div>
            
            {/* Multi-page website info */}
            {Object.keys(project.files).filter(file => 
              file.endsWith('.html') || file.endsWith('.htm')
            ).length > 1 && (
              <div className="mb-4 p-4 bg-blue-600/20 border border-blue-500/30 rounded-lg">
                <h4 className="font-medium mb-2 text-blue-300">🌐 Multi-Page Website Detected</h4>
                <p className="text-blue-200 text-sm">
                  This project contains multiple HTML pages. The live preview will show a navigation system 
                  allowing you to switch between pages. When you export, you'll get a complete multi-page 
                  website with proper navigation.
                </p>
              </div>
            )}
            
            <form onSubmit={handleAiAssist} className="flex-1 flex flex-col">
              <div className="mb-4 flex-1">
                <label htmlFor="ai-prompt" className="block text-sm font-medium text-gray-300 mb-2">
                  Ask AI to modify your code
                </label>
                <textarea
                  id="ai-prompt"
                  className="w-full h-40 p-3 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Example: Add dark mode to the application, or create a new contact page"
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
  );
} 