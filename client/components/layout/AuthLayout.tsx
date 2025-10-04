import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ColabHeader from './ColabHeader';

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* Consistent ColabHeader across all pages */}
      <ColabHeader
        isAuthenticated={!!user}
        showFileMenu={true}
      />

      {/* Auth Page Content */}
      <main className="flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
