"use client";
import { useAuth } from '@/providers/AuthProvider';
import UsersGrid from "@/modules/users/ui/components/UsersGrid";

export default function UsersPage() {
  const { user, orgId, loading } = useAuth();

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user || !orgId) {
    return <div className="flex items-center justify-center min-h-screen">Please log in</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">Users Management</h1>
        <p className="text-gray-600">Manage your team members and their roles</p>
      </header>
      
      <UsersGrid orgId={orgId} />
    </div>
  );
}