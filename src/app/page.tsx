"use client";
import { useAuth } from '@/providers/AuthProvider';
import { LoginForm } from '@/components/auth/LoginForm';
import Link from 'next/link';

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-full max-w-md space-y-4">
          <h1 className="text-2xl font-bold text-center">Mothership</h1>
          <LoginForm />
          <p className="text-center">
            Don't have an account? <Link href="/signup" className="text-blue-600 hover:underline">Sign up</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Mothership Dashboard</h1>
        <p className="text-gray-600">Welcome back, {user.email}</p>
      </header>
      
      <nav className="mb-8">
        <div className="flex space-x-4">
          <Link href="/users" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            Users
          </Link>
          <Link href="/properties" className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700">
            Properties (Coming Soon)
          </Link>
          <Link href="/work-orders" className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700">
            Work Orders (Coming Soon)
          </Link>
        </div>
      </nav>

      <main>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-2">Users</h2>
            <p className="text-gray-600 mb-4">Manage team members and their access</p>
            <Link href="/users" className="text-blue-600 hover:underline">View Users →</Link>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-2">Properties</h2>
            <p className="text-gray-600 mb-4">Track and manage your real estate portfolio</p>
            <span className="text-gray-400">Coming Soon</span>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-2">Work Orders</h2>
            <p className="text-gray-600 mb-4">Assign and track maintenance requests</p>
            <span className="text-gray-400">Coming Soon</span>
          </div>
        </div>
      </main>
    </div>
  );
}