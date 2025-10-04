import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Notebook, NotebookCell, ExecuteCodeResponse, SupportedLanguage } from '@shared/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import ColabHeader from '@/components/layout/ColabHeader';
import ColabFileBrowser from '@/components/layout/ColabFileBrowser';
import ShareDialog from '@/components/features/ShareDialog';
import {
  Play,
  Plus,
  Save,
  Menu,
  ChevronLeft,
  Code,
  FileText,
  MoreVertical,
  Trash2,
  User,
  LogOut,
  Sidebar,
  Settings,
  Terminal
} from 'lucide-react';

interface CellComponentProps {
  cell: NotebookCell;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (content: string) => void;
  onLanguageChange: (language: SupportedLanguage) => void;
  onExecute: () => void;
  onDelete: () => void;
  onAddBelow: () => void;
  executionResult?: ExecuteCodeResponse;
  isExecuting?: boolean;
}

const LANGUAGE_TEMPLATES: Record<SupportedLanguage, string> = {
  python: `# 🐍 Python starter
print("Hello, Python!")

# Basic calculation
numbers = [1, 2, 3, 4, 5]
total = sum(numbers)
average = total / len(numbers)

print(f"Numbers: {numbers}")
print(f"Sum: {total}")
print(f"Average: {average}")

# Try ML libraries (optional)
try:
    import numpy as np
    data = np.array(numbers)
    print(f"NumPy mean: {np.mean(data):.2f}")
except ImportError:
    print("NumPy not available - install with: pip install numpy")`,
  cpp: `// ⚡ C++ starter
#include <iostream>
#include <vector>
#include <numeric>
using namespace std;

int main() {
    cout << "Hello, C++!" << endl;
    
    vector<int> numbers = {1, 2, 3, 4, 5};
    int total = accumulate(numbers.begin(), numbers.end(), 0);
    double average = static_cast<double>(total) / numbers.size();
    
    cout << "Sum: " << total << endl;
    cout << "Average: " << average << endl;
    
    return 0;
}`,
  javascript: `// 🟨 JavaScript starter
console.log("Hello, JavaScript!");

// Basic calculation
const numbers = [1, 2, 3, 4, 5];
const total = numbers.reduce((a, b) => a + b, 0);
const average = total / numbers.length;

console.log(\`Numbers: [\${numbers.join(', ')}]\`);
console.log(\`Sum: \${total}\`);
console.log(\`Average: \${average}\`);

// Simple data analysis
const mean = arr => arr.reduce((a, b) => a + b, 0) / arr.length;
const std = arr => {
    const avg = mean(arr);
    const variance = arr.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / arr.length;
    return Math.sqrt(variance);
};

console.log(\`Mean: \${mean(numbers).toFixed(2)}\`);
console.log(\`Standard deviation: \${std(numbers).toFixed(2)}\`);`
};

const LANGUAGE_INFO: Record<SupportedLanguage, { name: string; icon: string; color: string }> = {
  python: { name: 'Python', icon: '🐍', color: 'text-blue-600' },
  cpp: { name: 'C++', icon: '⚡', color: 'text-purple-600' },
  javascript: { name: 'JavaScript', icon: '🟨', color: 'text-yellow-600' }
};

const CellComponent: React.FC<CellComponentProps> = ({
  cell,
  isSelected,
  onSelect,
  onUpdate,
  onLanguageChange,
  onExecute,
  onDelete,
  onAddBelow,
  executionResult,
  isExecuting
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.max(100, textarea.scrollHeight)}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [cell.content]);

  const cellLanguage = cell.language || 'python';
  const languageInfo = LANGUAGE_INFO[cellLanguage];

  const handleLanguageChange = (newLanguage: SupportedLanguage) => {
    onLanguageChange(newLanguage);
    // If cell is empty, fill with template
    if (!cell.content.trim()) {
      onUpdate(LANGUAGE_TEMPLATES[newLanguage]);
    }
  };

  return (
    <div
      className={`group mx-6 mb-1 ${isSelected ? 'ring-2 ring-colab-orange ring-opacity-50' : ''} border border-colab-cell-border rounded-lg hover:shadow-sm transition-all`}
      onClick={onSelect}
    >
      <div className="flex">
        {/* Left gutter with execution order */}
        <div className="flex flex-col items-center justify-start p-3 bg-gray-50 border-r border-colab-cell-border min-w-[80px]">
          <div className="text-xs text-gray-500 text-center">
            {cell.type === 'code' ? (
              <div className="flex flex-col items-center space-y-1">
                <span className="font-mono">[{cell.executionOrder || ' '}]</span>
                <div className={`text-xs font-medium ${languageInfo.color} flex items-center space-x-1`}>
                  <span>{languageInfo.icon}</span>
                  <span>{languageInfo.name}</span>
                </div>
                {isExecuting && (
                  <div className="mt-1 w-3 h-3 border border-colab-orange border-t-transparent rounded-full animate-spin"></div>
                )}
              </div>
            ) : (
              <FileText className="h-4 w-4 mx-auto text-gray-400" />
            )}
          </div>
        </div>

        {/* Cell content */}
        <div className="flex-1 min-w-0 relative">
          <Textarea
            ref={textareaRef}
            value={cell.content}
            onChange={(e) => {
              onUpdate(e.target.value);
              adjustTextareaHeight();
            }}
            placeholder={cell.type === 'code' ?
              `# Write your ${languageInfo.name} code here` :
              'Write your markdown here'
            }
            className={`w-full resize-none border-0 p-4 bg-transparent focus:ring-0 focus:outline-none ${
              cell.type === 'code' ? 'font-mono text-sm bg-colab-code-bg' : 'text-sm'
            }`}
            style={{ minHeight: '60px' }}
          />

          {/* Cell actions toolbar */}
          <div className="absolute top-2 right-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {cell.type === 'code' && (
              <>
                {/* Language Selector */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 hover:bg-gray-200 text-xs"
                      title="Change language"
                    >
                      <Settings className="h-3 w-3 mr-1" />
                      {languageInfo.icon}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {(Object.keys(LANGUAGE_INFO) as SupportedLanguage[]).map(lang => {
                      const info = LANGUAGE_INFO[lang];
                      return (
                        <DropdownMenuItem
                          key={lang}
                          onClick={() => handleLanguageChange(lang)}
                          className={cellLanguage === lang ? 'bg-blue-50' : ''}
                        >
                          <span className="mr-2">{info.icon}</span>
                          {info.name}
                          {cellLanguage === lang && <span className="ml-auto">✓</span>}
                        </DropdownMenuItem>
                      );
                    })}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Run Button */}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={(e) => {
                    e.stopPropagation();
                    onExecute();
                  }}
                  disabled={isExecuting}
                  className="h-7 w-7 p-0 hover:bg-gray-200"
                  title={`Run ${languageInfo.name} cell`}
                >
                  <Play className="h-3 w-3" />
                </Button>
              </>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:bg-gray-200">
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onAddBelow}>
                  <Plus className="h-3 w-3 mr-2" />
                  Insert cell below
                </DropdownMenuItem>
                {cell.type === 'code' && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => onUpdate(LANGUAGE_TEMPLATES[cellLanguage])}>
                      <Terminal className="h-3 w-3 mr-2" />
                      Load template
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onDelete} className="text-red-600">
                  <Trash2 className="h-3 w-3 mr-2" />
                  Delete cell
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Output area */}
          {cell.type === 'code' && executionResult && (
            <div className="border-t border-colab-cell-border bg-white">
              <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-xs text-gray-600">
                  <span>Output</span>
                  {executionResult.executionTime && (
                    <span>• {executionResult.executionTime}ms</span>
                  )}
                  <span>• {LANGUAGE_INFO[executionResult.language || cellLanguage].name}</span>
                </div>
              </div>
              <div className="p-4 font-mono text-sm max-h-96 overflow-auto">
                {executionResult.error ? (
                  <div className="text-red-600 whitespace-pre-wrap">{executionResult.error}</div>
                ) : (
                  <div className="text-gray-800 whitespace-pre-wrap">{executionResult.output || '(no output)'}</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function NotebookPage() {
  const { id } = useParams<{ id: string }>();
  const { user, logout } = useAuth();
  const [notebook, setNotebook] = useState<Notebook | null>(null);
  const [selectedCellId, setSelectedCellId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [executingCells, setExecutingCells] = useState<Set<string>>(new Set());
  const [executionResults, setExecutionResults] = useState<Record<string, ExecuteCodeResponse>>({});
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (id) {
      fetchNotebook(id);
    }
  }, [id]);

  const fetchNotebook = async (notebookId: string) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`/api/notebooks/${notebookId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setNotebook(data);
        if (data.cells.length > 0) {
          setSelectedCellId(data.cells[0].id);
        }
      }
    } catch (error) {
      console.error('Error fetching notebook:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveNotebook = async () => {
    if (!notebook) return;
    
    setSaving(true);
    try {
      const token = localStorage.getItem('auth_token');
      await fetch(`/api/notebooks/${notebook.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: notebook.title,
          cells: notebook.cells,
        }),
      });
    } catch (error) {
      console.error('Error saving notebook:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateCellContent = (cellId: string, content: string) => {
    if (!notebook) return;

    setNotebook(prev => ({
      ...prev!,
      cells: prev!.cells.map(cell =>
        cell.id === cellId ? { ...cell, content } : cell
      ),
    }));
  };

  const updateCellLanguage = (cellId: string, language: SupportedLanguage) => {
    if (!notebook) return;

    setNotebook(prev => ({
      ...prev!,
      cells: prev!.cells.map(cell =>
        cell.id === cellId ? { ...cell, language } : cell
      ),
    }));
  };

  const executeCell = async (cellId: string) => {
    if (!notebook) return;

    const cell = notebook.cells.find(c => c.id === cellId);
    if (!cell || cell.type !== 'code') return;

    const language = cell.language || 'python';
    setExecutingCells(prev => new Set(prev).add(cellId));

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/notebooks/execute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: cell.content,
          cellId,
          notebookId: notebook.id,
          language,
        }),
      });

      if (response.ok) {
        const result: ExecuteCodeResponse = await response.json();
        setExecutionResults(prev => ({ ...prev, [cellId]: result }));

        // Update cell execution order
        setNotebook(prev => ({
          ...prev!,
          cells: prev!.cells.map(c =>
            c.id === cellId ? { ...c, executionOrder: result.executionOrder } : c
          ),
        }));
      } else {
        const errorData = await response.json();
        setExecutionResults(prev => ({
          ...prev,
          [cellId]: {
            output: '',
            error: errorData.message || 'Execution failed',
            executionOrder: 0,
            executionTime: 0,
            language
          }
        }));
      }
    } catch (error) {
      console.error('Error executing cell:', error);
      setExecutionResults(prev => ({
        ...prev,
        [cellId]: {
          output: '',
          error: 'Network error: Could not execute code',
          executionOrder: 0,
          executionTime: 0,
          language
        }
      }));
    } finally {
      setExecutingCells(prev => {
        const newSet = new Set(prev);
        newSet.delete(cellId);
        return newSet;
      });
    }
  };

  const addCell = (afterIndex: number, type: 'code' | 'text' = 'code', language: SupportedLanguage = 'python') => {
    if (!notebook) return;

    const newCell: NotebookCell = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      content: type === 'code' ? LANGUAGE_TEMPLATES[language] : '',
      language: type === 'code' ? language : undefined,
    };

    setNotebook(prev => ({
      ...prev!,
      cells: [
        ...prev!.cells.slice(0, afterIndex + 1),
        newCell,
        ...prev!.cells.slice(afterIndex + 1),
      ],
    }));

    setSelectedCellId(newCell.id);
  };

  const deleteCell = (cellId: string) => {
    if (!notebook || notebook.cells.length <= 1) return;
    
    setNotebook(prev => ({
      ...prev!,
      cells: prev!.cells.filter(cell => cell.id !== cellId),
    }));
    
    if (selectedCellId === cellId) {
      setSelectedCellId(notebook.cells[0]?.id || '');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!notebook) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Notebook not found</h2>
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Google Colab Header */}
      <ColabHeader
        currentNotebook={notebook.title}
        onNewNotebook={() => {}}
        showFileMenu={true}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* File Browser Sidebar */}
        <ColabFileBrowser currentNotebook={notebook} />

        {/* Notebook Content */}
        <main className="flex-1 flex flex-col overflow-hidden bg-white">
          {/* Notebook Toolbar */}
          <div className="border-b border-gray-200 px-6 py-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Input
                  value={notebook.title}
                  onChange={(e) => setNotebook(prev => ({ ...prev!, title: e.target.value }))}
                  className="border-0 bg-transparent text-lg font-medium focus:ring-0 px-0 w-auto"
                  style={{ width: `${Math.max(200, notebook.title.length * 10)}px` }}
                />
                <div className="flex items-center space-x-1 text-xs text-gray-500">
                  <span>•</span>
                  <span>Last saved {new Date().toLocaleTimeString()}</span>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <ShareDialog
                  notebookId={notebook.id}
                  notebookTitle={notebook.title}
                />
                <Button
                  onClick={saveNotebook}
                  disabled={saving}
                  size="sm"
                  variant="ghost"
                  className="text-xs"
                >
                  <Save className="h-3 w-3 mr-1" />
                  {saving ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </div>
          </div>

          {/* Cell Toolbar */}
          <div className="border-b border-gray-100 px-6 py-2 bg-gray-50">
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                onClick={() => addCell(notebook.cells.findIndex(c => c.id === selectedCellId))}
                className="bg-colab-orange hover:bg-orange-600 h-7 text-xs"
              >
                <Plus className="h-3 w-3 mr-1" />
                Code
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => addCell(notebook.cells.findIndex(c => c.id === selectedCellId), 'text')}
                className="h-7 text-xs"
              >
                <Plus className="h-3 w-3 mr-1" />
                Text
              </Button>
              <div className="h-4 w-px bg-gray-300 mx-2" />
              <Button size="sm" variant="ghost" className="h-7 text-xs">
                <Play className="h-3 w-3 mr-1" />
                Run all
              </Button>
            </div>
          </div>

          {/* Notebook Cells */}
          <div className="flex-1 overflow-auto">
            <div className="max-w-5xl mx-auto py-4">
              {notebook.cells.map((cell, index) => (
                <CellComponent
                  key={cell.id}
                  cell={cell}
                  isSelected={selectedCellId === cell.id}
                  onSelect={() => setSelectedCellId(cell.id)}
                  onUpdate={(content) => updateCellContent(cell.id, content)}
                  onLanguageChange={(language) => updateCellLanguage(cell.id, language)}
                  onExecute={() => executeCell(cell.id)}
                  onDelete={() => deleteCell(cell.id)}
                  onAddBelow={() => addCell(index)}
                  executionResult={executionResults[cell.id]}
                  isExecuting={executingCells.has(cell.id)}
                />
              ))}

              {notebook.cells.length === 0 && (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">This notebook is empty</p>
                  <div className="space-y-3">
                <p className="text-gray-600 text-center">Choose a language to start coding</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <Button onClick={() => addCell(-1, 'code', 'python')} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    🐍 Python
                  </Button>
                  <Button onClick={() => addCell(-1, 'code', 'cpp')} className="bg-purple-600 hover:bg-purple-700">
                    <Plus className="h-4 w-4 mr-2" />
                    ⚡ C++
                  </Button>
                  <Button onClick={() => addCell(-1, 'code', 'javascript')} className="bg-yellow-600 hover:bg-yellow-700">
                    <Plus className="h-4 w-4 mr-2" />
                    🟨 JavaScript
                  </Button>
                </div>
              </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
