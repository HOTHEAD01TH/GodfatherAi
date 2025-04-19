import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@clerk/nextjs/server';

export default async function Dashboard() {
  const { userId } = await auth();
  
  if (!userId) {
    redirect('/sign-in');
  }

  // In a real app, you'd fetch the user's projects from a database here
  const projects = []; // Mock empty projects array

  return (
    <div className="min-h-screen bg-gray-900">
      <header className="bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 flex justify-between items-center">
          <h1 className="text-xl font-bold text-white">AI Code Builder</h1>
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-white">Your Projects</h2>
          <Link href="/new" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            New Project
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-12 bg-gray-800 rounded-lg shadow border border-gray-700">
            <h3 className="text-lg font-medium mb-2 text-white">No projects yet</h3>
            <p className="text-gray-300 mb-4">Create your first project to get started</p>
            <Link href="/new" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Create Project
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Project cards would go here */}
          </div>
        )}
      </main>
    </div>
  );
}