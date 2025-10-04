import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Notebook } from '@shared/api';
import Layout from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  FileText,
  Plus,
  Search,
  Upload,
  Filter,
  MoreVertical,
  Clock,
  Grid3X3,
  List
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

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
    } finally {
      setLoading(false);
    }
  };

  const createNotebook = async () => {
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
  };

  const filteredNotebooks = notebooks.filter(notebook =>
    notebook.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exampleNotebooks = [
    {
      id: 'ml-python-intro',
      title: 'Python Machine Learning Intro',
      description: 'Learn ML fundamentals with Python, NumPy, Pandas, and Scikit-learn',
      isExample: true,
      language: 'python',
      icon: '🐍'
    },
    {
      id: 'data-analysis-python',
      title: 'Data Analysis with Pandas',
      description: 'Comprehensive data analysis and statistical computing with Pandas',
      isExample: true,
      language: 'python',
      icon: '📈'
    },
    {
      id: 'cpp-statistics',
      title: 'C++ Statistical Computing',
      description: 'High-performance statistical analysis and data processing with C++',
      isExample: true,
      language: 'cpp',
      icon: '⚡'
    },
    {
      id: 'js-data-processing',
      title: 'JavaScript Data Processing',
      description: 'Modern data science and analytics with JavaScript and Node.js',
      isExample: true,
      language: 'javascript',
      icon: '🟨'
    }
  ];

  return (
    <Layout onNewNotebook={createNotebook}>
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-12">
          <h1 className="text-3xl font-normal text-gray-900 mb-4">Welcome to Colaboratory</h1>
          <p className="text-gray-600 mb-8 max-w-3xl">
            Colaboratory is a free Jupyter notebook environment with built-in machine learning capabilities.
            Execute Python, C++, and JavaScript code with support for NumPy, Pandas, Scikit-learn, and more.
          </p>

          {/* Action Buttons */}
          <div className="flex items-center space-x-4 mb-8">
            <Button
              onClick={createNotebook}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2"
            >
              <Plus className="h-4 w-4 mr-2" />
              New notebook
            </Button>
            <Button
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-2"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
            <Button
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 px-6 py-2"
              onClick={() => navigate('/notebook/sample')}
            >
              <FileText className="h-4 w-4 mr-2" />
              Open sample notebook
            </Button>
          </div>

          {/* Search and Filter */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Search notebooks"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-80"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              className="border-gray-300 text-gray-700"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <div className="flex items-center space-x-1 ml-auto">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="p-2"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="p-2"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Recent Notebooks Section */}
        {filteredNotebooks.length > 0 && (
          <div className="mb-12">
            <h2 className="text-xl font-medium text-gray-900 mb-6">Recent notebooks</h2>

            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading notebooks...</p>
              </div>
            ) : viewMode === 'list' ? (
              <div className="space-y-1">
                {filteredNotebooks.map((notebook) => (
                  <div key={notebook.id} className="group flex items-center px-4 py-3 rounded hover:bg-gray-50 border border-transparent hover:border-gray-200">
                    <div className="w-8 h-8 bg-orange-100 rounded flex items-center justify-center mr-4">
                      <FileText className="h-5 w-5 text-orange-600" />
                    </div>
                    <Link to={`/notebook/${notebook.id}`} className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-medium text-blue-600 hover:text-blue-800 transition-colors truncate">
                            {notebook.title}
                          </h3>
                          <div className="flex items-center text-sm text-gray-500 space-x-2 mt-1">
                            <Clock className="h-3 w-3" />
                            <span>{new Date(notebook.updatedAt).toLocaleDateString()}</span>
                            <span>•</span>
                            <span>Owned by You</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 h-8 w-8 p-0 ml-2">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={`/notebook/${notebook.id}`}>Open</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>Share</DropdownMenuItem>
                        <DropdownMenuItem>Download</DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredNotebooks.map((notebook) => (
                  <div key={notebook.id} className="group bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-8 h-8 bg-orange-100 rounded flex items-center justify-center">
                        <FileText className="h-5 w-5 text-orange-600" />
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 h-6 w-6 p-0">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link to={`/notebook/${notebook.id}`}>Open</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem>Share</DropdownMenuItem>
                          <DropdownMenuItem>Download</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <Link to={`/notebook/${notebook.id}`} className="block">
                      <h3 className="font-medium text-blue-600 hover:text-blue-800 transition-colors mb-2">
                        {notebook.title}
                      </h3>
                      <div className="flex items-center text-xs text-gray-500 space-x-2">
                        <Clock className="h-3 w-3" />
                        <span>{new Date(notebook.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ML Examples Section */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-medium text-gray-900">Machine Learning Examples</h2>
            <div className="text-sm text-gray-500">
              🎆 Ready-to-run ML notebooks
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            {exampleNotebooks.map((example) => (
              <div key={example.id} className="group bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      example.language === 'python' ? 'bg-blue-100' :
                      example.language === 'cpp' ? 'bg-purple-100' :
                      'bg-yellow-100'
                    }`}>
                      <span className="text-lg">{example.icon}</span>
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{example.title}</h3>
                      <div className={`text-xs font-medium ${
                        example.language === 'python' ? 'text-blue-600' :
                        example.language === 'cpp' ? 'text-purple-600' :
                        'text-yellow-600'
                      }`}>
                        {example.language.toUpperCase()}
                      </div>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 h-8 w-8 p-0">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link to={`/notebook/${example.id}`}>Open</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem>Copy to Drive</DropdownMenuItem>
                      <DropdownMenuItem>Download</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <p className="text-sm text-gray-600 mb-4">{example.description}</p>
                <Link to={`/notebook/${example.id}`}>
                  <Button
                    size="sm"
                    className={`w-full ${
                      example.language === 'python' ? 'bg-blue-600 hover:bg-blue-700' :
                      example.language === 'cpp' ? 'bg-purple-600 hover:bg-purple-700' :
                      'bg-yellow-600 hover:bg-yellow-700'
                    }`}
                  >
                    Open Notebook
                  </Button>
                </Link>
              </div>
            ))}
          </div>

          {/* Quick Start Tips */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
            <h3 className="font-medium text-gray-900 mb-3">🎓 Getting Started with ML</h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="space-y-2">
                <div className="font-medium text-blue-700">🐍 Python ML</div>
                <ul className="text-gray-600 space-y-1">
                  <li>• NumPy for numerical computing</li>
                  <li>• Pandas for data analysis</li>
                  <li>• Scikit-learn for ML models</li>
                  <li>��� Matplotlib for visualization</li>
                </ul>
              </div>
              <div className="space-y-2">
                <div className="font-medium text-purple-700">⚡ C++ Performance</div>
                <ul className="text-gray-600 space-y-1">
                  <li>• High-performance computing</li>
                  <li>• Statistical algorithms</li>
                  <li>• Numerical analysis</li>
                  <li>• Custom data structures</li>
                </ul>
              </div>
              <div className="space-y-2">
                <div className="font-medium text-yellow-700">🟨 JavaScript Data</div>
                <ul className="text-gray-600 space-y-1">
                  <li>• Modern data processing</li>
                  <li>• Statistical functions</li>
                  <li>• Data visualization</li>
                  <li>• Web-based analytics</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
