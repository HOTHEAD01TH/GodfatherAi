import Link from 'next/link';
import { auth } from '@clerk/nextjs/server';
import { BackgroundBeams } from './components/background';

export default async function Home() {
  const { userId } = await auth();
  const isSignedIn = !!userId;

  return (
    <div className="min-h-screen flex flex-col bg-black relative overflow-hidden">
      <BackgroundBeams className="opacity-40" />
      
      <div className="flex-grow flex flex-col items-center justify-center p-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
            Build Web Apps with AI
          </h1>
          <p className="text-xl mb-8 text-gray-200">
            Create web applications from natural language prompts, edit in the browser, and deploy instantly.
          </p>
          <div className="flex gap-4 justify-center">
            {isSignedIn ? (
              <Link href="/dashboard" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                Go to Dashboard
              </Link>
            ) : (
              <Link href="/sign-in" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
                Get Started
              </Link>
            )}
            <Link href="/templates" className="px-6 py-3 bg-gray-800 border border-gray-700 text-white rounded-lg hover:bg-gray-700 font-medium">
              Browse Templates
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}