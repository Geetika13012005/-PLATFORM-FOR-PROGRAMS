import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ColabHeader from './ColabHeader';

interface LayoutProps {
  children: ReactNode;
  showMenus?: boolean;
  currentNotebook?: string;
  onNewNotebook?: () => void;
  onSave?: () => void;
  showFileMenu?: boolean;
}

export default function Layout({ 
  children, 
  showMenus = false,
  currentNotebook,
  onNewNotebook,
  onSave,
  showFileMenu = true
}: LayoutProps) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* Constant Google Colab Header with Menu and Profile */}
      <ColabHeader
        showMenus={showMenus}
        currentNotebook={currentNotebook}
        onNewNotebook={onNewNotebook}
        onSave={onSave}
        isAuthenticated={!!user}
        showFileMenu={showFileMenu}
      />
      
      {/* Page Content */}
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
