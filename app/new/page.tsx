'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { projectsStore } from '@/stores/projects';
import { useAuth } from '@clerk/nextjs';
import { BackgroundBeams } from '../components/background';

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
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="text-center">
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
    <div className="min-h-screen bg-black flex justify-center items-center p-4 relative overflow-hidden">
      <BackgroundBeams className="opacity-35" />
      
      <div className="max-w-3xl w-full bg-gray-900/60 backdrop-blur-sm p-8 rounded-lg shadow-xl border border-gray-600 relative z-10">
        <h1 className="text-3xl font-bold mb-8 text-white">Create New Project</h1>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-200 mb-2">
              Describe what you want to build
            </label>
            <textarea
              id="prompt"
              rows={6}
              className="w-full p-4 bg-gray-800 border border-gray-600 rounded-md focus:ring-blue-500 focus:border-blue-500 text-white"
              placeholder="Example: A todo list app with React and local storage for saving tasks"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              required
            />
          </div>
          
          <div className="flex justify-between">
            <Link href="/dashboard" className="px-5 py-2.5 border border-gray-600 text-gray-200 rounded hover:bg-gray-800">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isGenerating || !prompt.trim()}
              className="px-5 py-2.5 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isGenerating ? 'Generating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}