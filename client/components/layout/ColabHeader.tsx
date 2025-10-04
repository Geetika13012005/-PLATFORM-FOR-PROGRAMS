import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  User,
  Settings,
  HelpCircle,
  LogOut,
  Search,
  Plus,
  Upload,
  Download,
  Github,
  Copy,
  Share2,
  FileText,
  Folder,
  Save,
  Undo,
  Redo,
  Play,
  Square,
  RotateCcw,
  Zap,
  Palette,
  Eye,
  Code,
  Terminal,
  Keyboard,
  Info,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

interface ColabHeaderProps {
  showMenus?: boolean;
  currentNotebook?: string;
  onNewNotebook?: () => void;
  onSave?: () => void;
  isAuthenticated?: boolean;
  showFileMenu?: boolean;
}

export default function ColabHeader({
  showMenus = false,
  currentNotebook,
  onNewNotebook,
  onSave,
  isAuthenticated = false,
  showFileMenu = false
}: ColabHeaderProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchFocused, setSearchFocused] = useState(false);

  const handleNewNotebook = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (onNewNotebook) {
      onNewNotebook();
    } else {
      // Create new notebook and navigate
      try {
        const token = localStorage.getItem('auth_token');
        const response = await fetch('/api/notebooks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ title: 'Untitled Notebook' }),
        });

        if (response.ok) {
          const newNotebook = await response.json();
          navigate(`/notebook/${newNotebook.id}`);
        }
      } catch (error) {
        console.error('Error creating notebook:', error);
      }
    }
  };

  return (
    <header className="bg-colab-header text-colab-header-foreground border-b border-gray-700">
      <div className="flex items-center h-12 px-4">
        {/* Left Section - Logo and Menus */}
        <div className="flex items-center space-x-0">
          {/* Colab Logo */}
          <Link to={isAuthenticated ? "/dashboard" : "/"} className="flex items-center space-x-2 mr-6">
            <div className="w-7 h-7 bg-colab-orange rounded-sm flex items-center justify-center">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            <span className="font-normal text-base hidden sm:inline">Colaboratory</span>
          </Link>

          {/* Dropdown Menus */}
          <div className="flex items-center space-x-0">
            {/* File Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-colab-header-foreground hover:bg-gray-700 px-3 py-1 h-8 text-sm font-normal">
                  File
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem onClick={handleNewNotebook}>
                  <Plus className="h-4 w-4 mr-3" />
                  New notebook
                  <span className="ml-auto text-xs text-gray-500">Ctrl+N</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Upload className="h-4 w-4 mr-3" />
                  Upload notebook
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to={isAuthenticated ? "/dashboard" : "/login"}>
                    <Folder className="h-4 w-4 mr-3" />
                    Open notebook
                    <span className="ml-auto text-xs text-gray-500">Ctrl+O</span>
                  </Link>
                </DropdownMenuItem>
                {showMenus && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onSave}>
                      <Save className="h-4 w-4 mr-3" />
                      Save
                      <span className="ml-auto text-xs text-gray-500">Ctrl+S</span>
                    </DropdownMenuItem>
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger>
                        <Download className="h-4 w-4 mr-3" />
                        Download
                        <ChevronRight className="ml-auto h-4 w-4" />
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent>
                        <DropdownMenuItem>Download .ipynb</DropdownMenuItem>
                        <DropdownMenuItem>Download .py</DropdownMenuItem>
                        <DropdownMenuItem>Download .html</DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    <DropdownMenuItem>
                      <Copy className="h-4 w-4 mr-3" />
                      Save a copy in Drive
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Edit Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-colab-header-foreground hover:bg-gray-700 px-3 py-1 h-8 text-sm font-normal">
                  Edit
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem>
                  <Undo className="h-4 w-4 mr-3" />
                  Undo
                  <span className="ml-auto text-xs text-gray-500">Ctrl+Z</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Redo className="h-4 w-4 mr-3" />
                  Redo
                  <span className="ml-auto text-xs text-gray-500">Ctrl+Y</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Search className="h-4 w-4 mr-3" />
                  Find and replace
                  <span className="ml-auto text-xs text-gray-500">Ctrl+H</span>
                </DropdownMenuItem>
                {showMenus && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Clear all outputs</DropdownMenuItem>
                    <DropdownMenuItem>Notebook settings</DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* View Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-colab-header-foreground hover:bg-gray-700 px-3 py-1 h-8 text-sm font-normal">
                  View
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem>
                  <Eye className="h-4 w-4 mr-3" />
                  Table of contents
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Code className="h-4 w-4 mr-3" />
                  Show code
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Palette className="h-4 w-4 mr-3" />
                  Expand sections
                </DropdownMenuItem>
                <DropdownMenuItem>Collapse sections</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Insert Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-colab-header-foreground hover:bg-gray-700 px-3 py-1 h-8 text-sm font-normal">
                  Insert
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem>
                  <Plus className="h-4 w-4 mr-3" />
                  Code cell
                  <span className="ml-auto text-xs text-gray-500">Ctrl+M B</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <FileText className="h-4 w-4 mr-3" />
                  Text cell
                  <span className="ml-auto text-xs text-gray-500">Ctrl+M M</span>
                </DropdownMenuItem>
                {showMenus && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem>Code cell below</DropdownMenuItem>
                    <DropdownMenuItem>Code cell above</DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Runtime Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-colab-header-foreground hover:bg-gray-700 px-3 py-1 h-8 text-sm font-normal">
                  Runtime
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem>
                  <Play className="h-4 w-4 mr-3" />
                  Run all
                  <span className="ml-auto text-xs text-gray-500">Ctrl+F9</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Square className="h-4 w-4 mr-3" />
                  Interrupt execution
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <RotateCcw className="h-4 w-4 mr-3" />
                  Restart runtime
                </DropdownMenuItem>
                <DropdownMenuItem>Disconnect and delete runtime</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Zap className="h-4 w-4 mr-3" />
                  Change runtime type
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Tools Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-colab-header-foreground hover:bg-gray-700 px-3 py-1 h-8 text-sm font-normal">
                  Tools
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem>
                  <Terminal className="h-4 w-4 mr-3" />
                  Command palette
                  <span className="ml-auto text-xs text-gray-500">Ctrl+Shift+P</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Keyboard className="h-4 w-4 mr-3" />
                  Keyboard shortcuts
                  <span className="ml-auto text-xs text-gray-500">Ctrl+M H</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Settings className="h-4 w-4 mr-3" />
                  Settings
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Help Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-colab-header-foreground hover:bg-gray-700 px-3 py-1 h-8 text-sm font-normal">
                  Help
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem>
                  <HelpCircle className="h-4 w-4 mr-3" />
                  Search help
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Info className="h-4 w-4 mr-3" />
                  View help
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <ExternalLink className="h-4 w-4 mr-3" />
                  Report a bug
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Github className="h-4 w-4 mr-3" />
                  GitHub
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Center Section - Notebook Title */}
        {currentNotebook && (
          <div className="flex-1 flex justify-center">
            <span className="text-sm text-gray-300 max-w-md truncate px-4">
              {currentNotebook}
            </span>
          </div>
        )}

        {/* Right Section - Search and User */}
        <div className="flex items-center space-x-3 ml-auto">
          {/* Search */}
          <div className="relative hidden md:block">
            <div className={`flex items-center space-x-2 bg-gray-700 rounded px-3 py-1 transition-all ${
              searchFocused ? 'ring-1 ring-colab-orange' : ''
            }`}>
              <Search className="h-3 w-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search"
                className="bg-transparent border-0 text-sm text-white placeholder-gray-400 focus:outline-none w-24"
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
              />
            </div>
          </div>

          {/* User Menu or Auth Buttons */}
          {isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 hover:bg-gray-700 px-3 py-1 flex items-center space-x-2">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="bg-colab-orange text-white text-xs">
                      {user.name?.charAt(0).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm text-colab-header-foreground hidden sm:inline max-w-24 truncate">
                    {user.email?.split('@')[0] || user.name}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-72" align="end" forceMount>
                <div className="flex items-center space-x-3 p-4 border-b">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-colab-orange text-white text-base">
                      {user.name?.charAt(0).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {user.email}
                    </p>
                  </div>
                </div>
                <div className="py-2">
                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                      <User className="mr-3 h-4 w-4" />
                      <span>Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <Settings className="mr-3 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="my-1" />
                  <DropdownMenuItem onClick={logout} className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <LogOut className="mr-3 h-4 w-4" />
                    <span>Sign out</span>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center space-x-2">
              <Link to="/login">
                <Button variant="ghost" size="sm" className="text-colab-header-foreground hover:bg-gray-700 px-4 py-2 h-8 text-sm">
                  Sign in
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 h-8 text-sm">
                  Sign up
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
