import { spawn, ChildProcess } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { SupportedLanguage } from '@shared/api';

// Extend timeout for ML operations
const DEFAULT_TIMEOUT = 30000; // 30 seconds
const ML_TIMEOUT = 60000; // 60 seconds for ML operations

interface ExecutionResult {
  output: string;
  error?: string;
  executionTime: number;
}

export class CodeExecutionService {
  private static tempDir = path.join(process.cwd(), 'temp');
  
  static async ensureTempDir() {
    try {
      await fs.access(this.tempDir);
    } catch {
      await fs.mkdir(this.tempDir, { recursive: true });
    }
  }

  static async executeCode(code: string, language: SupportedLanguage): Promise<ExecutionResult> {
    await this.ensureTempDir();
    
    const startTime = Date.now();
    
    try {
      switch (language) {
        case 'python':
          return await this.executePython(code);
        case 'cpp':
          return await this.executeCpp(code);
        case 'javascript':
          return await this.executeJavaScript(code);
        default:
          throw new Error(`Unsupported language: ${language}`);
      }
    } catch (error) {
      return {
        output: '',
        error: error instanceof Error ? error.message : 'Unknown execution error',
        executionTime: Date.now() - startTime
      };
    }
  }

  private static async executePython(code: string): Promise<ExecutionResult> {
    const startTime = Date.now();
    const filename = `python_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.py`;
    const filepath = path.join(this.tempDir, filename);

    try {
      // Add ML imports if needed
      const enhancedCode = this.addPythonMLImports(code);
      
      // Write code to temporary file
      await fs.writeFile(filepath, enhancedCode);

      // Try python3 first, then python as fallback
      let result;
      const timeout = this.isMLCode(code) ? ML_TIMEOUT : DEFAULT_TIMEOUT;
      
      try {
        result = await this.runCommand('python3', [filepath], timeout);
      } catch (error) {
        // Fallback to python command
        try {
          result = await this.runCommand('python', [filepath], timeout);
        } catch (fallbackError) {
          return {
            output: '🐍 Python Setup Required\n\n📦 Installation Instructions:\n• Ubuntu/Debian: sudo apt-get install python3 python3-pip\n• macOS: brew install python3\n• Windows: Download from python.org\n\n🔬 ML Libraries:\npip install numpy pandas matplotlib scikit-learn jupyter\n\n💡 Quick Test:\npython3 -c "print(\'Hello Python!\')"',
            error: 'Python interpreter not available in this environment',
            executionTime: Date.now() - startTime
          };
        }
      }
      
      // Format output for better readability
      let formattedOutput = result.stdout;
      if (formattedOutput) {
        formattedOutput = `🐍 Python Execution Completed\n\n${formattedOutput}`;
      }
      
      return {
        output: formattedOutput,
        error: result.stderr || undefined,
        executionTime: Date.now() - startTime
      };
    } finally {
      // Clean up temporary file
      try {
        await fs.unlink(filepath);
      } catch (e) {
        console.warn('Failed to clean up temporary file:', filepath);
      }
    }
  }

  private static async executeCpp(code: string): Promise<ExecutionResult> {
    const startTime = Date.now();
    const basename = `cpp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const sourceFile = path.join(this.tempDir, `${basename}.cpp`);
    const executableFile = path.join(this.tempDir, basename);

    try {
      // Enhance C++ code with better includes if needed
      const enhancedCode = this.addCppMLIncludes(code);
      
      // Write code to temporary file
      await fs.writeFile(sourceFile, enhancedCode);

      // Compile C++ code with optimizations
      const compileResult = await this.runCommand('g++', [
        sourceFile,
        '-o',
        executableFile,
        '-std=c++17',
        '-O2',
        '-Wall'
      ], 15000);

      if (compileResult.stderr) {
        return {
          output: '',
          error: `⚡ C++ Compilation Error:\n\n${this.formatCppError(compileResult.stderr)}\n\n💡 Common fixes:\n• Check for missing semicolons\n• Verify variable declarations\n• Ensure proper #include statements`,
          executionTime: Date.now() - startTime
        };
      }

      // Execute compiled program
      const timeout = this.isMLCode(code) ? ML_TIMEOUT : DEFAULT_TIMEOUT;
      const execResult = await this.runCommand(executableFile, [], timeout);
      
      // Format output for better readability
      let formattedOutput = execResult.stdout;
      if (formattedOutput) {
        formattedOutput = `⚡ C++ Execution Completed\n\n${formattedOutput}`;
      }
      
      return {
        output: formattedOutput,
        error: execResult.stderr || undefined,
        executionTime: Date.now() - startTime
      };
    } catch (error) {
      if (error instanceof Error && error.message.includes('spawn g++ ENOENT')) {
        return {
          output: '⚡ C++ Compiler Setup Required\n\n📦 Installation Instructions:\n• Ubuntu/Debian: sudo apt-get install build-essential g++\n• macOS: xcode-select --install\n• Windows: Install MinGW or Visual Studio\n\n🔧 Advanced Libraries:\n• Eigen (linear algebra): sudo apt-get install libeigen3-dev\n• OpenCV (computer vision): sudo apt-get install libopencv-dev\n\n💡 Quick Test:\ng++ -std=c++17 myfile.cpp -o myfile && ./myfile',
          error: 'C++ compiler not available in this environment',
          executionTime: Date.now() - startTime
        };
      }
      throw error;
    } finally {
      // Clean up temporary files
      try {
        await fs.unlink(sourceFile);
        await fs.unlink(executableFile);
      } catch (e) {
        console.warn('Failed to clean up temporary files');
      }
    }
  }

  private static async executeJavaScript(code: string): Promise<ExecutionResult> {
    const startTime = Date.now();
    const filename = `js_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.js`;
    const filepath = path.join(this.tempDir, filename);

    try {
      // Add ML/Data processing imports if needed
      const enhancedCode = this.addJavaScriptMLImports(code);
      
      // Write code to temporary file
      await fs.writeFile(filepath, enhancedCode);

      // Execute JavaScript code with Node.js
      const timeout = this.isMLCode(code) ? ML_TIMEOUT : DEFAULT_TIMEOUT;
      let result;
      
      try {
        result = await this.runCommand('node', [filepath], timeout);
      } catch (error) {
        if (error instanceof Error && error.message.includes('spawn node ENOENT')) {
          return {
            output: '🟨 Node.js Setup Required\n\n📦 Installation Instructions:\n• Ubuntu/Debian: curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt-get install -y nodejs\n• macOS: brew install node\n• Windows: Download from nodejs.org\n\n📊 Data Science Libraries:\nnpm install ml-matrix ml-regression simple-statistics d3-array\n\n🤖 AI/ML Libraries:\nnpm install @tensorflow/tfjs-node brain.js\n\n💡 Quick Test:\nnode -e "console.log(\'Hello Node.js!\')"',
            error: 'Node.js runtime not available in this environment',
            executionTime: Date.now() - startTime
          };
        }
        throw error;
      }
      
      // Format output for better readability
      let formattedOutput = result.stdout;
      if (formattedOutput) {
        formattedOutput = `🟨 JavaScript Execution Completed\n\n${formattedOutput}`;
      }
      
      return {
        output: formattedOutput,
        error: result.stderr || undefined,
        executionTime: Date.now() - startTime
      };
    } finally {
      // Clean up temporary file
      try {
        await fs.unlink(filepath);
      } catch (e) {
        console.warn('Failed to clean up temporary file:', filepath);
      }
    }
  }

  private static runCommand(command: string, args: string[], timeout: number): Promise<{stdout: string, stderr: string}> {
    return new Promise((resolve, reject) => {
      const child: ChildProcess = spawn(command, args, {
        stdio: ['pipe', 'pipe', 'pipe'],
        timeout,
        shell: false
      });

      let stdout = '';
      let stderr = '';
      let killed = false;

      child.stdout?.on('data', (data) => {
        stdout += data.toString();
        // Limit output size to prevent memory issues
        if (stdout.length > 100000) {
          if (!killed) {
            killed = true;
            child.kill();
            reject(new Error('Output size limit exceeded (100KB)'));
          }
        }
      });

      child.stderr?.on('data', (data) => {
        stderr += data.toString();
        // Limit error output size
        if (stderr.length > 50000) {
          if (!killed) {
            killed = true;
            child.kill();
            reject(new Error('Error output size limit exceeded (50KB)'));
          }
        }
      });

      const timeoutHandle = setTimeout(() => {
        if (!killed) {
          killed = true;
          child.kill('SIGKILL');
          reject(new Error(`Execution timeout after ${timeout}ms`));
        }
      }, timeout);

      child.on('close', (code) => {
        clearTimeout(timeoutHandle);
        
        if (killed) return; // Already handled
        
        resolve({ stdout: stdout.trim(), stderr: stderr.trim() });
      });

      child.on('error', (error) => {
        clearTimeout(timeoutHandle);
        if (!killed) {
          reject(error);
        }
      });
    });
  }

  // Check if code contains ML operations (for timeout adjustment)
  private static isMLCode(code: string): boolean {
    const mlKeywords = [
      'numpy', 'pandas', 'matplotlib', 'sklearn', 'tensorflow', 'torch',
      'fit(', 'predict(', 'train', 'model', 'dataset', 'DataFrame'
    ];
    return mlKeywords.some(keyword => code.includes(keyword));
  }

  // Helper method to add Python ML imports
  private static addPythonMLImports(code: string): string {
    const hasImports = code.includes('import') || code.includes('from');
    
    if (!hasImports && (code.includes('np.') || code.includes('numpy') || 
                       code.includes('pd.') || code.includes('pandas') ||
                       code.includes('plt.') || code.includes('matplotlib') ||
                       code.includes('sklearn') || code.includes('tf.') || code.includes('tensorflow'))) {
      const mlImports = `# 🐍 Auto-added ML imports for enhanced functionality
try:
    import numpy as np
    import pandas as pd
    import matplotlib.pyplot as plt
    from sklearn import datasets, linear_model, metrics, model_selection
    from sklearn.preprocessing import StandardScaler
    import warnings
    warnings.filterwarnings('ignore')
    print("✅ Python ML libraries loaded successfully!")
    print("📊 Available: numpy, pandas, matplotlib, scikit-learn")
except ImportError as e:
    print(f"⚠️  ML library missing: {e}")
    print("📦 Install command: pip install numpy pandas matplotlib scikit-learn")
    print("🔬 For deep learning: pip install tensorflow torch")

`;
      return mlImports + code;
    }
    
    return code;
  }

  // Helper method to add C++ ML includes
  private static addCppMLIncludes(code: string): string {
    const hasIncludes = code.includes('#include');
    
    if (!hasIncludes && (code.includes('vector') || code.includes('mean') || 
                        code.includes('std::') || code.includes('algorithm'))) {
      const mlIncludes = `// ⚡ Auto-added C++ ML includes for enhanced functionality
#include <iostream>
#include <vector>
#include <numeric>
#include <cmath>
#include <algorithm>
#include <iomanip>
using namespace std;

`;
      return mlIncludes + code;
    }
    
    return code;
  }

  // Helper method to format C++ compilation errors
  private static formatCppError(error: string): string {
    return error
      .replace(/error:/g, '❌ Error:')
      .replace(/warning:/g, '⚠️ Warning:')
      .replace(/note:/g, '📝 Note:');
  }

  // Helper method to add JavaScript ML imports
  private static addJavaScriptMLImports(code: string): string {
    const hasRequire = code.includes('require(') || code.includes('import');
    
    if (!hasRequire && (code.includes('math.') || code.includes('stats.') || code.includes('ml.') || 
                       code.includes('mean(') || code.includes('std(') || code.includes('correlation'))) {
      const mlImports = `// 🟨 Auto-added JavaScript ML functionality
const math = {
  sum: (arr) => arr.reduce((a, b) => a + b, 0),
  mean: (arr) => arr.reduce((a, b) => a + b, 0) / arr.length,
  std: (arr) => {
    const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
    const variance = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / arr.length;
    return Math.sqrt(variance);
  },
  random: () => Math.random(),
  range: (start, end) => Array.from({length: end - start}, (_, i) => start + i),
  max: (arr) => Math.max(...arr),
  min: (arr) => Math.min(...arr),
  correlation: (x, y) => {
    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumYY = y.reduce((sum, yi) => sum + yi * yi, 0);
    
    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));
    
    return numerator / denominator;
  }
};

// Advanced data processing utilities
const stats = {
  median: (arr) => {
    const sorted = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  },
  mode: (arr) => {
    const freq = {};
    arr.forEach(num => freq[num] = (freq[num] || 0) + 1);
    const maxFreq = Math.max(...Object.values(freq));
    return Object.keys(freq).filter(key => freq[key] === maxFreq).map(Number);
  },
  quartiles: (arr) => {
    const sorted = [...arr].sort((a, b) => a - b);
    const q1 = stats.median(sorted.slice(0, Math.floor(sorted.length / 2)));
    const q2 = stats.median(sorted);
    const q3 = stats.median(sorted.slice(Math.ceil(sorted.length / 2)));
    return { q1, q2, q3 };
  }
};

// Linear regression function
const linearRegression = (x, y) => {
  const n = x.length;
  const sumX = math.sum(x);
  const sumY = math.sum(y);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  return { slope, intercept };
};

console.log("✅ JavaScript ML utilities loaded successfully!");
console.log("📊 Available: math, stats, linearRegression functions");

`;
      return mlImports + code;
    }
    
    return code;
  }

  static getLanguageInfo(language: SupportedLanguage) {
    const languageInfo = {
      python: {
        name: 'Python',
        extension: '.py',
        template: `# 🐍 Python Machine Learning - Enhanced Template
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score, mean_squared_error
from sklearn.model_selection import train_test_split
import warnings
warnings.filterwarnings('ignore')

print("🐍 Welcome to Python Machine Learning!")
print("📊 Libraries loaded: NumPy, Pandas, Matplotlib, Scikit-learn")

# 📈 Example 1: Data analysis
print("\\n" + "="*50)
print("📈 DATA ANALYSIS EXAMPLE")
print("="*50)

np.random.seed(42)
data = np.random.normal(100, 15, 1000)
print(f"📊 Dataset Statistics (n=1000):")
print(f"   Mean: {np.mean(data):.2f}")
print(f"   Std Dev: {np.std(data):.2f}")
print(f"   Min: {np.min(data):.2f}")
print(f"   Max: {np.max(data):.2f}")

# 🔬 Example 2: DataFrame analysis
print("\\n" + "="*50)
print("🔬 DATAFRAME ANALYSIS")
print("="*50)

df = pd.DataFrame({
    'x': np.arange(1, 11),
    'y': np.arange(1, 11) * 2 + np.random.normal(0, 1, 10),
    'category': ['A'] * 5 + ['B'] * 5
})
print("📋 Sample DataFrame:")
print(df.head())
print(f"\\n📏 Shape: {df.shape}")
print(f"🔗 Correlation (x,y): {df['x'].corr(df['y']):.3f}")

# 🤖 Example 3: Machine Learning
print("\\n" + "="*50)
print("🤖 MACHINE LEARNING EXAMPLE")
print("="*50)

X = df[['x']]
y = df['y']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)

model = LinearRegression()
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
r2 = r2_score(y_test, y_pred)
mse = mean_squared_error(y_test, y_pred)

print(f"🎯 Model Performance:")
print(f"   Slope: {model.coef_[0]:.3f}")
print(f"   Intercept: {model.intercept_:.3f}")
print(f"   R² Score: {r2:.3f}")
print(f"   MSE: {mse:.3f}")

print("\\n✅ Python ML demonstration completed!")`,
        requirements: '🐍 Python 3.x + pip install numpy pandas matplotlib scikit-learn jupyter'
      },
      cpp: {
        name: 'C++',
        extension: '.cpp',
        template: `// ⚡ C++ Statistical Computing and Data Analysis - Enhanced Template
#include <iostream>
#include <vector>
#include <numeric>
#include <cmath>
#include <algorithm>
#include <iomanip>
#include <random>
using namespace std;

// 📊 Statistical Analysis Class
class Statistics {
public:
    static double mean(const vector<double>& data) {
        return accumulate(data.begin(), data.end(), 0.0) / data.size();
    }
    
    static double variance(const vector<double>& data) {
        double avg = mean(data);
        double var = 0.0;
        for(double val : data) {
            var += (val - avg) * (val - avg);
        }
        return var / data.size();
    }
    
    static double standardDeviation(const vector<double>& data) {
        return sqrt(variance(data));
    }
    
    static double correlation(const vector<double>& x, const vector<double>& y) {
        int n = x.size();
        double sumX = accumulate(x.begin(), x.end(), 0.0);
        double sumY = accumulate(y.begin(), y.end(), 0.0);
        double sumXY = 0, sumXX = 0, sumYY = 0;
        
        for(int i = 0; i < n; i++) {
            sumXY += x[i] * y[i];
            sumXX += x[i] * x[i];
            sumYY += y[i] * y[i];
        }
        
        double numerator = n * sumXY - sumX * sumY;
        double denominator = sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));
        
        return numerator / denominator;
    }
};

// 🤖 Linear Regression Class
class LinearRegression {
public:
    double slope, intercept, r_squared;
    
    void fit(const vector<double>& x, const vector<double>& y) {
        int n = x.size();
        double sumX = accumulate(x.begin(), x.end(), 0.0);
        double sumY = accumulate(y.begin(), y.end(), 0.0);
        double sumXY = 0, sumXX = 0;
        
        for(int i = 0; i < n; i++) {
            sumXY += x[i] * y[i];
            sumXX += x[i] * x[i];
        }
        
        slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        intercept = (sumY - slope * sumX) / n;
        
        // Calculate R-squared
        double ss_res = 0, ss_tot = 0;
        double y_mean = Statistics::mean(y);
        
        for(int i = 0; i < n; i++) {
            double y_pred = slope * x[i] + intercept;
            ss_res += (y[i] - y_pred) * (y[i] - y_pred);
            ss_tot += (y[i] - y_mean) * (y[i] - y_mean);
        }
        
        r_squared = 1 - (ss_res / ss_tot);
    }
    
    double predict(double x) {
        return slope * x + intercept;
    }
};

int main() {
    cout << "⚡ Welcome to C++ Statistical Computing!" << endl;
    cout << "📊 Advanced Data Analysis and Machine Learning" << endl;
    cout << fixed << setprecision(3);
    
    // 📈 Example 1: Random data generation and analysis
    cout << "\\n" << string(50, '=') << endl;
    cout << "📈 STATISTICAL ANALYSIS" << endl;
    cout << string(50, '=') << endl;
    
    random_device rd;
    mt19937 gen(rd());
    normal_distribution<> dis(100.0, 15.0);
    
    vector<double> dataset;
    for(int i = 0; i < 100; i++) {
        dataset.push_back(dis(gen));
    }
    
    cout << "📊 Dataset Statistics (n=100):" << endl;
    cout << "   Mean: " << Statistics::mean(dataset) << endl;
    cout << "   Std Dev: " << Statistics::standardDeviation(dataset) << endl;
    cout << "   Min: " << *min_element(dataset.begin(), dataset.end()) << endl;
    cout << "   Max: " << *max_element(dataset.begin(), dataset.end()) << endl;
    
    // 🤖 Example 2: Linear regression
    cout << "\\n" << string(50, '=') << endl;
    cout << "🤖 LINEAR REGRESSION" << endl;
    cout << string(50, '=') << endl;
    
    vector<double> x = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10};
    vector<double> y;
    
    // Generate y = 2x + 1 + noise
    uniform_real_distribution<> noise(-1.0, 1.0);
    for(double xi : x) {
        y.push_back(2 * xi + 1 + noise(gen));
    }
    
    LinearRegression model;
    model.fit(x, y);
    
    cout << "🎯 Model Results:" << endl;
    cout << "   Slope: " << model.slope << endl;
    cout << "   Intercept: " << model.intercept << endl;
    cout << "   R² Score: " << model.r_squared << endl;
    cout << "   Correlation: " << Statistics::correlation(x, y) << endl;
    
    // 🔮 Predictions
    cout << "\\n🔮 Predictions:" << endl;
    for(int i = 11; i <= 13; i++) {
        cout << "   f(" << i << ") = " << model.predict(i) << endl;
    }
    
    cout << "\\n✅ C++ ML demonstration completed!" << endl;
    
    return 0;
}`,
        requirements: '⚡ G++ compiler (build-essential) + optional: libeigen3-dev libopencv-dev'
      },
      javascript: {
        name: 'JavaScript',
        extension: '.js',
        template: `// 🟨 JavaScript Data Science and Machine Learning - Enhanced Template
console.log("🟨 Welcome to JavaScript Data Science!");
console.log("📊 Advanced Analytics and Machine Learning in the Browser");

// 📊 Enhanced Statistical Library
class DataScience {
    static mean(arr) {
        return arr.reduce((a, b) => a + b, 0) / arr.length;
    }
    
    static std(arr) {
        const avg = this.mean(arr);
        const variance = arr.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / arr.length;
        return Math.sqrt(variance);
    }
    
    static median(arr) {
        const sorted = [...arr].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    }
    
    static correlation(x, y) {
        const n = x.length;
        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
        const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
        const sumYY = y.reduce((sum, yi) => sum + yi * yi, 0);
        
        const numerator = n * sumXY - sumX * sumY;
        const denominator = Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY));
        
        return numerator / denominator;
    }
    
    static generateData(n, mean = 100, std = 15) {
        return Array.from({length: n}, () => {
            // Box-Muller transform for normal distribution
            const u1 = Math.random();
            const u2 = Math.random();
            const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
            return mean + std * z;
        });
    }
}

// 🤖 Machine Learning Class
class LinearRegression {
    constructor() {
        this.slope = 0;
        this.intercept = 0;
        this.rSquared = 0;
    }
    
    fit(x, y) {
        const n = x.length;
        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
        const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
        
        this.slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        this.intercept = (sumY - this.slope * sumX) / n;
        
        // Calculate R-squared
        const yMean = DataScience.mean(y);
        const predictions = x.map(xi => this.predict(xi));
        
        const ssRes = y.reduce((sum, yi, i) => sum + Math.pow(yi - predictions[i], 2), 0);
        const ssTot = y.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
        
        this.rSquared = 1 - (ssRes / ssTot);
    }
    
    predict(x) {
        return this.slope * x + this.intercept;
    }
}

// 📈 Example 1: Statistical Analysis
console.log("\\n" + "=".repeat(50));
console.log("📈 STATISTICAL ANALYSIS");
console.log("=".repeat(50));

const dataset = DataScience.generateData(1000, 100, 15);

console.log(\`📊 Dataset Statistics (n=1000):\`);
console.log(\`   Mean: \${DataScience.mean(dataset).toFixed(2)}\`);
console.log(\`   Std Dev: \${DataScience.std(dataset).toFixed(2)}\`);
console.log(\`   Median: \${DataScience.median(dataset).toFixed(2)}\`);
console.log(\`   Min: \${Math.min(...dataset).toFixed(2)}\`);
console.log(\`   Max: \${Math.max(...dataset).toFixed(2)}\`);

// 🔬 Example 2: Data Processing
console.log("\\n" + "=".repeat(50));
console.log("🔬 DATA PROCESSING");
console.log("=".repeat(50));

const salesData = [
    {month: 'Jan', sales: 12000, region: 'North'},
    {month: 'Feb', sales: 15000, region: 'North'},
    {month: 'Mar', sales: 18000, region: 'North'},
    {month: 'Jan', sales: 10000, region: 'South'},
    {month: 'Feb', sales: 12000, region: 'South'},
    {month: 'Mar', sales: 14000, region: 'South'}
];

const totalSales = salesData.reduce((sum, record) => sum + record.sales, 0);
const avgSales = totalSales / salesData.length;

console.log(\`💰 Total Sales: $\${totalSales.toLocaleString()}\`);
console.log(\`📊 Average Sales: $\${avgSales.toLocaleString()}\`);

// Group by region
const salesByRegion = salesData.reduce((acc, record) => {
    if (!acc[record.region]) acc[record.region] = [];
    acc[record.region].push(record.sales);
    return acc;
}, {});

for (const [region, sales] of Object.entries(salesByRegion)) {
    console.log(\`\\n🌍 \${region} Region:\`);
    console.log(\`   Total: $\${sales.reduce((a, b) => a + b, 0).toLocaleString()}\`);
    console.log(\`   Average: $\${DataScience.mean(sales).toFixed(0)}\`);
}

// 🤖 Example 3: Machine Learning
console.log("\\n" + "=".repeat(50));
console.log("🤖 MACHINE LEARNING");
console.log("=".repeat(50));

const x = Array.from({length: 20}, (_, i) => i + 1);
const y = x.map(xi => 2 * xi + 5 + (Math.random() - 0.5) * 4); // y = 2x + 5 + noise

const model = new LinearRegression();
model.fit(x, y);

console.log(\`🎯 Model Performance:\`);
console.log(\`   Slope: \${model.slope.toFixed(3)}\`);
console.log(\`   Intercept: \${model.intercept.toFixed(3)}\`);
console.log(\`   R² Score: \${model.rSquared.toFixed(3)}\`);
console.log(\`   Correlation: \${DataScience.correlation(x, y).toFixed(3)}\`);

// 🔮 Predictions
console.log(\`\\n🔮 Predictions:\`);
for (let i = 21; i <= 25; i++) {
    console.log(\`   f(\${i}) = \${model.predict(i).toFixed(2)}\`);
}

console.log("\\n✅ JavaScript ML demonstration completed!");`,
        requirements: '🟨 Node.js runtime + optional: npm install ml-matrix simple-statistics @tensorflow/tfjs-node'
      }
    };

    return languageInfo[language];
  }

  // Install ML packages helper (for documentation)
  static getMLInstallInstructions(language: SupportedLanguage): string {
    const instructions = {
      python: `# Install Python ML packages:
pip install numpy pandas matplotlib scikit-learn tensorflow jupyter

# Or using conda:
conda install numpy pandas matplotlib scikit-learn tensorflow jupyter

# For deep learning:
pip install torch torchvision torchaudio`,
      cpp: `# Install C++ ML libraries:
# For Ubuntu/Debian:
sudo apt-get install libeigen3-dev libopencv-dev

# For macOS:
brew install eigen opencv

# For advanced ML: Install PyTorch C++ API or TensorFlow C++`,
      javascript: `# Install JavaScript ML packages:
npm install ml-matrix ml-regression simple-statistics

# For TensorFlow.js:
npm install @tensorflow/tfjs-node

# For data processing:
npm install lodash d3-array`
    };
    
    return instructions[language] || 'No specific ML packages available for this language';
  }
}
