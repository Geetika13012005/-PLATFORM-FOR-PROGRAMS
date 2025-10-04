import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Notebook } from '@shared/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Folder, 
  Search, 
  Plus,
  MoreVertical,
  FolderOpen,
  Upload,
  Download,
  Trash2,
  Star,
  Clock,
  Share2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ColabFileBrowserProps {
  currentNotebook?: Notebook;
  onCreateNotebook?: () => void;
}

export default function ColabFileBrowser({ currentNotebook, onCreateNotebook }: ColabFileBrowserProps) {
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['notebooks']));

  useEffect(() => {
    fetchNotebooks();
  }, []);

  const fetchNotebooks = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/notebooks', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setNotebooks(data);
      }
    } catch (error) {
      console.error('Error fetching notebooks:', error);
    }
  };

  const filteredNotebooks = notebooks.filter(notebook =>
    notebook.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleFolder = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  return (
    <div className="w-72 bg-colab-sidebar border-r border-colab-sidebar-border flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-colab-sidebar-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium text-colab-sidebar-foreground">Files</h2>
          <Button 
            size="sm" 
            variant="ghost" 
            className="h-6 w-6 p-0 hover:bg-gray-100"
            onClick={onCreateNotebook}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-3 w-3" />
          <Input
            type="text"
            placeholder="Search files"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-7 h-8 text-xs bg-gray-50 border-gray-200"
          />
        </div>
      </div>

      {/* File Tree */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {/* Sample Data folder (Colab style) */}
          <div className="mb-2">
            <div 
              className="flex items-center py-1 px-2 hover:bg-gray-100 rounded text-sm cursor-pointer"
              onClick={() => toggleFolder('sample-data')}
            >
              {expandedFolders.has('sample-data') ? (
                <FolderOpen className="h-4 w-4 mr-2 text-blue-600" />
              ) : (
                <Folder className="h-4 w-4 mr-2 text-blue-600" />
              )}
              <span className="text-gray-700">sample_data</span>
            </div>
            {expandedFolders.has('sample-data') && (
              <div className="ml-6 space-y-1">
                <div className="flex items-center py-1 px-2 hover:bg-gray-100 rounded text-xs text-gray-600">
                  <FileText className="h-3 w-3 mr-2" />
                  README.md
                </div>
                <div className="flex items-center py-1 px-2 hover:bg-gray-100 rounded text-xs text-gray-600">
                  <FileText className="h-3 w-3 mr-2" />
                  california_housing_test.csv
                </div>
                <div className="flex items-center py-1 px-2 hover:bg-gray-100 rounded text-xs text-gray-600">
                  <FileText className="h-3 w-3 mr-2" />
                  california_housing_train.csv
                </div>
              </div>
            )}
          </div>

          {/* Notebooks folder */}
          <div className="mb-2">
            <div 
              className="flex items-center py-1 px-2 hover:bg-gray-100 rounded text-sm cursor-pointer"
              onClick={() => toggleFolder('notebooks')}
            >
              {expandedFolders.has('notebooks') ? (
                <FolderOpen className="h-4 w-4 mr-2 text-blue-600" />
              ) : (
                <Folder className="h-4 w-4 mr-2 text-blue-600" />
              )}
              <span className="text-gray-700">My Notebooks</span>
            </div>
            {expandedFolders.has('notebooks') && (
              <div className="ml-6 space-y-1">
                {filteredNotebooks.map((notebook) => (
                  <div key={notebook.id} className="group flex items-center justify-between py-1 px-2 hover:bg-gray-100 rounded">
                    <Link 
                      to={`/notebook/${notebook.id}`}
                      className="flex items-center flex-1 min-w-0"
                    >
                      <div className="flex items-center min-w-0">
                        <FileText className={`h-3 w-3 mr-2 flex-shrink-0 ${
                          currentNotebook?.id === notebook.id ? 'text-colab-orange' : 'text-gray-500'
                        }`} />
                        <span className={`text-xs truncate ${
                          currentNotebook?.id === notebook.id ? 'text-colab-orange font-medium' : 'text-gray-700'
                        }`}>
                          {notebook.title}
                        </span>
                      </div>
                    </Link>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-5 w-5 p-0 opacity-0 group-hover:opacity-100"
                        >
                          <MoreVertical className="h-3 w-3" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem asChild>
                          <Link to={`/notebook/${notebook.id}`}>
                            Open
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Star className="h-3 w-3 mr-2" />
                          Add to starred
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Share2 className="h-3 w-3 mr-2" />
                          Share
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          <Download className="h-3 w-3 mr-2" />
                          Download
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">
                          <Trash2 className="h-3 w-3 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
                
                {filteredNotebooks.length === 0 && !searchTerm && (
                  <div className="text-center py-4 text-xs text-gray-500">
                    No notebooks yet
                  </div>
                )}
                
                {filteredNotebooks.length === 0 && searchTerm && (
                  <div className="text-center py-4 text-xs text-gray-500">
                    No notebooks found
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Recent folder */}
          <div className="mb-2">
            <div 
              className="flex items-center py-1 px-2 hover:bg-gray-100 rounded text-sm cursor-pointer"
              onClick={() => toggleFolder('recent')}
            >
              {expandedFolders.has('recent') ? (
                <FolderOpen className="h-4 w-4 mr-2 text-blue-600" />
              ) : (
                <Folder className="h-4 w-4 mr-2 text-blue-600" />
              )}
              <span className="text-gray-700">Recent</span>
            </div>
            {expandedFolders.has('recent') && (
              <div className="ml-6 space-y-1">
                {notebooks.slice(0, 3).map((notebook) => (
                  <Link 
                    key={notebook.id}
                    to={`/notebook/${notebook.id}`}
                    className="flex items-center py-1 px-2 hover:bg-gray-100 rounded group"
                  >
                    <Clock className="h-3 w-3 mr-2 text-gray-400" />
                    <span className="text-xs text-gray-600 truncate">
                      {notebook.title}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>

      {/* Actions */}
      <div className="p-2 border-t border-colab-sidebar-border">
        <div className="space-y-1">
          <Button 
            variant="ghost" 
            size="sm" 
            className="w-full justify-start text-xs h-7"
            onClick={onCreateNotebook}
          >
            <Plus className="h-3 w-3 mr-2" />
            New notebook
          </Button>
          <Button variant="ghost" size="sm" className="w-full justify-start text-xs h-7">
            <Upload className="h-3 w-3 mr-2" />
            Upload
          </Button>
        </div>
      </div>
    </div>
  );
}
