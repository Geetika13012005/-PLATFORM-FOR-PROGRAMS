import { RequestHandler } from "express";
import { Notebook, NotebookCell, ExecuteCodeRequest, ExecuteCodeResponse, SupportedLanguage } from "@shared/api";
import { CodeExecutionService } from "../services/codeExecution";

// In-memory notebook store (in production, use a real database)
const notebooks: Notebook[] = [];
let executionCounter = 1;

// Add sample notebooks with ML examples
const sampleNotebooks: Notebook[] = [
  {
    id: 'ml-python-intro',
    title: 'Python Machine Learning Intro',
    cells: [
      {
        id: 'cell-1',
        type: 'code',
        content: `# Python Machine Learning Introduction
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

print("🐍 Welcome to Python Machine Learning!")
print("This notebook demonstrates basic ML concepts")

# Generate sample data
np.random.seed(42)
data = np.random.normal(100, 15, 1000)

print(f"\nDataset Statistics:")
print(f"Mean: {np.mean(data):.2f}")
print(f"Std Dev: {np.std(data):.2f}")
print(f"Min: {np.min(data):.2f}")
print(f"Max: {np.max(data):.2f}")`,
        language: 'python'
      },
      {
        id: 'cell-2',
        type: 'code',
        content: `# Linear Regression Example
from sklearn.linear_model import LinearRegression
from sklearn.metrics import r2_score
import numpy as np

# Create sample data
X = np.array([[1], [2], [3], [4], [5], [6], [7], [8], [9], [10]])
y = np.array([2.1, 3.9, 6.1, 7.8, 10.2, 12.1, 13.9, 16.2, 17.8, 20.1])

print("Linear Regression Example")
print("X (input):", X.flatten())
print("y (output):", y)

# Train the model
model = LinearRegression()
model.fit(X, y)

# Make predictions
y_pred = model.predict(X)
r2 = r2_score(y, y_pred)

print(f"\nModel Results:")
print(f"Slope: {model.coef_[0]:.3f}")
print(f"Intercept: {model.intercept_:.3f}")
print(f"R² Score: {r2:.3f}")

# Predict new values
new_X = np.array([[11], [12]])
predictions = model.predict(new_X)
print(f"\nPredictions for X=11,12: {predictions}")`,
        language: 'python'
      }
    ],
    userId: 'demo-user',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'data-analysis-python',
    title: 'Data Analysis with Pandas',
    cells: [
      {
        id: 'cell-3',
        type: 'code',
        content: `# Data Analysis with Pandas
import pandas as pd
import numpy as np

print("📈 Data Analysis Tutorial")

# Create a sample dataset
data = {
    'Name': ['Alice', 'Bob', 'Charlie', 'Diana', 'Eve'],
    'Age': [25, 30, 35, 28, 32],
    'Salary': [50000, 60000, 70000, 55000, 65000],
    'Department': ['IT', 'HR', 'IT', 'Finance', 'IT']
}

df = pd.DataFrame(data)
print("Sample Dataset:")
print(df)

print("\nDataset Info:")
print(f"Shape: {df.shape}")
print(f"Columns: {list(df.columns)}")
print(f"Data types: {df.dtypes.to_dict()}")`,
        language: 'python'
      },
      {
        id: 'cell-4',
        type: 'code',
        content: `# Statistical Analysis
print("Statistical Summary:")
print(df.describe())

print("\nGrouped Analysis by Department:")
dept_analysis = df.groupby('Department').agg({
    'Age': ['mean', 'min', 'max'],
    'Salary': ['mean', 'min', 'max'],
    'Name': 'count'
})
print(dept_analysis)

# Correlation analysis
numeric_df = df.select_dtypes(include=[np.number])
correlation = numeric_df.corr()
print("\nCorrelation Matrix:")
print(correlation)

# Filter and sort
high_earners = df[df['Salary'] > 60000].sort_values('Salary', ascending=False)
print("\nHigh Earners (>60k):")
print(high_earners[['Name', 'Salary', 'Department']])`,
        language: 'python'
      }
    ],
    userId: 'demo-user',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'cpp-statistics',
    title: 'C++ Statistical Computing',
    cells: [
      {
        id: 'cell-5',
        type: 'code',
        content: `#include <iostream>
#include <vector>
#include <numeric>
#include <cmath>
#include <algorithm>
using namespace std;

// Statistical functions
double mean(const vector<double>& data) {
    return accumulate(data.begin(), data.end(), 0.0) / data.size();
}

double variance(const vector<double>& data) {
    double avg = mean(data);
    double var = 0.0;
    for(double val : data) {
        var += (val - avg) * (val - avg);
    }
    return var / data.size();
}

double standardDeviation(const vector<double>& data) {
    return sqrt(variance(data));
}

int main() {
    cout << "⚡ C++ Statistical Computing" << endl;

    vector<double> dataset = {23.1, 25.6, 22.8, 24.9, 26.2, 23.7, 25.1, 24.3, 25.8, 23.9};

    cout << "Dataset: ";
    for(double val : dataset) cout << val << " ";
    cout << endl;

    cout << "\nStatistical Measures:" << endl;
    cout << "Mean: " << mean(dataset) << endl;
    cout << "Variance: " << variance(dataset) << endl;
    cout << "Std Dev: " << standardDeviation(dataset) << endl;
    cout << "Min: " << *min_element(dataset.begin(), dataset.end()) << endl;
    cout << "Max: " << *max_element(dataset.begin(), dataset.end()) << endl;

    return 0;
}`,
        language: 'cpp'
      }
    ],
    userId: 'demo-user',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'js-data-processing',
    title: 'JavaScript Data Processing',
    cells: [
      {
        id: 'cell-6',
        type: 'code',
        content: `// JavaScript Data Processing and Analysis
console.log("🟨 JavaScript Data Science Tutorial");

// Sample dataset
const salesData = [
    { month: 'Jan', sales: 12000, region: 'North' },
    { month: 'Feb', sales: 15000, region: 'North' },
    { month: 'Mar', sales: 18000, region: 'North' },
    { month: 'Jan', sales: 10000, region: 'South' },
    { month: 'Feb', sales: 12000, region: 'South' },
    { month: 'Mar', sales: 14000, region: 'South' }
];

console.log("Sales Dataset:");
console.table(salesData);

// Data aggregation
const totalSales = salesData.reduce((sum, record) => sum + record.sales, 0);
const avgSales = totalSales / salesData.length;

console.log(\`\nTotal Sales: $\${totalSales.toLocaleString()}\`);
console.log(\`Average Sales: $\${avgSales.toLocaleString()}\`);`,
        language: 'javascript'
      },
      {
        id: 'cell-7',
        type: 'code',
        content: `// Advanced data analysis functions
const groupBy = (array, key) => {
    return array.reduce((result, item) => {
        const group = item[key];
        if (!result[group]) result[group] = [];
        result[group].push(item);
        return result;
    }, {});
};

const mean = arr => arr.reduce((a, b) => a + b, 0) / arr.length;
const std = arr => {
    const avg = mean(arr);
    const variance = arr.reduce((a, b) => a + Math.pow(b - avg, 2), 0) / arr.length;
    return Math.sqrt(variance);
};

// Group by region
const salesByRegion = groupBy(salesData, 'region');
console.log("\nSales by Region:");

for (const [region, data] of Object.entries(salesByRegion)) {
    const sales = data.map(d => d.sales);
    console.log(\`\n\${region} Region:\`);
    console.log(\`  Total: $\${sales.reduce((a, b) => a + b, 0).toLocaleString()}\`);
    console.log(\`  Average: $\${mean(sales).toLocaleString()}\`);
    console.log(\`  Std Dev: $\${std(sales).toFixed(0)}\`);
}

// Trend analysis
const months = ['Jan', 'Feb', 'Mar'];
const monthlyTotals = months.map(month => {
    const monthData = salesData.filter(d => d.month === month);
    return monthData.reduce((sum, d) => sum + d.sales, 0);
});

console.log("\nMonthly Trends:");
months.forEach((month, i) => {
    const growth = i > 0 ? ((monthlyTotals[i] - monthlyTotals[i-1]) / monthlyTotals[i-1] * 100).toFixed(1) : 'N/A';
    console.log(\`\${month}: $\${monthlyTotals[i].toLocaleString()} (Growth: \${growth}%)\`);
});`,
        language: 'javascript'
      }
    ],
    userId: 'demo-user',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// Add sample notebooks to the main array for demo purposes
notebooks.push(...sampleNotebooks);

// Middleware to verify auth token
const verifyAuth = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: "Authorization token required" });
  }

  const token = authHeader.slice(7);
  // In production, verify JWT token properly
  req.userId = 'demo-user-id'; // For demo purposes
  next();
};

export const handleCreateNotebook: RequestHandler = (req: any, res) => {
  verifyAuth(req, res, () => {
    const { title } = req.body;
    
    const notebook: Notebook = {
      id: Math.random().toString(36).substr(2, 9),
      title: title || 'Untitled Notebook',
      cells: [{
        id: Math.random().toString(36).substr(2, 9),
        type: 'code',
        content: '',
        language: 'python' as SupportedLanguage,
      }],
      userId: req.userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    notebooks.push(notebook);
    res.json(notebook);
  });
};

export const handleGetNotebooks: RequestHandler = (req: any, res) => {
  verifyAuth(req, res, () => {
    const userNotebooks = notebooks.filter(n => n.userId === req.userId);
    res.json(userNotebooks);
  });
};

export const handleGetNotebook: RequestHandler = (req: any, res) => {
  verifyAuth(req, res, () => {
    const { id } = req.params;
    const notebook = notebooks.find(n => n.id === id && n.userId === req.userId);
    
    if (!notebook) {
      return res.status(404).json({ message: "Notebook not found" });
    }

    res.json(notebook);
  });
};

export const handleUpdateNotebook: RequestHandler = (req: any, res) => {
  verifyAuth(req, res, () => {
    const { id } = req.params;
    const { title, cells } = req.body;
    
    const notebookIndex = notebooks.findIndex(n => n.id === id && n.userId === req.userId);
    
    if (notebookIndex === -1) {
      return res.status(404).json({ message: "Notebook not found" });
    }

    if (title !== undefined) notebooks[notebookIndex].title = title;
    if (cells !== undefined) notebooks[notebookIndex].cells = cells;
    notebooks[notebookIndex].updatedAt = new Date().toISOString();

    res.json(notebooks[notebookIndex]);
  });
};

export const handleExecuteCode: RequestHandler = async (req: any, res) => {
  verifyAuth(req, res, async () => {
    try {
      const { code, cellId, notebookId, language }: ExecuteCodeRequest = req.body;

      // Validate input
      if (!code || !code.trim()) {
        return res.json({
          output: '',
          error: undefined,
          executionOrder: executionCounter++,
          executionTime: 0,
          language
        });
      }

      if (!language || !['python', 'cpp', 'javascript'].includes(language)) {
        return res.status(400).json({
          message: 'Invalid or missing language parameter'
        });
      }

      // Execute code using the CodeExecutionService
      const result = await CodeExecutionService.executeCode(code, language);

      const response: ExecuteCodeResponse = {
        output: result.output,
        error: result.error,
        executionOrder: executionCounter++,
        executionTime: result.executionTime,
        language
      };

      res.json(response);
    } catch (error) {
      console.error('Code execution error:', error);
      res.status(500).json({
        message: 'Internal server error during code execution',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });
};
