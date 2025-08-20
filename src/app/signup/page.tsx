"use client";
import { SignupForm } from '@/components/auth/SignupForm';
import Link from 'next/link';

export default function SignupPage() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md space-y-4">
        <h1 className="text-2xl font-bold text-center">Create Account</h1>
        <SignupForm />
        <p className="text-center">
          Already have an account? <Link href="/" className="text-blue-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}