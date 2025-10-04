// API Constants and Types (converted from TypeScript)

// Supported languages for code execution
export const SUPPORTED_LANGUAGES = ['python', 'cpp', 'javascript'];

// User themes
export const THEMES = ['light', 'dark'];

// Cell types
export const CELL_TYPES = ['code', 'text'];

// Account statuses
export const ACCOUNT_STATUSES = ['active', 'pending', 'suspended'];

// Default user settings
export const DEFAULT_USER_SETTINGS = {
  theme: 'light',
  language: 'en',
  notifications: true,
  autoSave: true,
  codeCompletion: true,
};

// Default user profile
export const DEFAULT_USER_PROFILE = {
  bio: '',
  location: '',
  website: '',
  company: '',
  avatar: '',
};

// API Response helpers
export const createAuthResponse = (token, user) => ({ token, user });

export const createExecuteCodeResponse = (output, executionOrder, language, error = null, executionTime = null) => ({
  output,
  error,
  executionOrder,
  executionTime,
  language,
});

// Validation helpers
export const isValidLanguage = (language) => SUPPORTED_LANGUAGES.includes(language);
export const isValidTheme = (theme) => THEMES.includes(theme);
export const isValidCellType = (type) => CELL_TYPES.includes(type);

/*
Original TypeScript interfaces for reference:

interface DemoResponse {
  message: string;
}

interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

interface AuthResponse {
  token: string;
  user: User;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface SignupRequest {
  email: string;
  password: string;
  name: string;
}

interface Notebook {
  id: string;
  title: string;
  cells: NotebookCell[];
  userId: string;
  createdAt: string;
  updatedAt: string;
}

type SupportedLanguage = 'python' | 'cpp' | 'javascript';

interface NotebookCell {
  id: string;
  type: 'code' | 'text';
  content: string;
  language?: SupportedLanguage;
  output?: string;
  executionOrder?: number;
}

interface ExecuteCodeRequest {
  code: string;
  cellId: string;
  notebookId: string;
  language: SupportedLanguage;
}

interface ExecuteCodeResponse {
  output: string;
  error?: string;
  executionOrder: number;
  executionTime?: number;
  language: SupportedLanguage;
}

interface UserSettings {
  theme: 'light' | 'dark';
  language: string;
  notifications: boolean;
  autoSave: boolean;
  codeCompletion: boolean;
}

interface UserProfile {
  bio?: string;
  location?: string;
  website?: string;
  company?: string;
  avatar?: string;
}

interface EnhancedUser extends User {
  settings: UserSettings;
  profile: UserProfile;
  lastActive: string;
  totalNotebooks: number;
  totalExecutions: number;
}

interface UpdateProfileRequest {
  name?: string;
  bio?: string;
  location?: string;
  website?: string;
  company?: string;
}

interface UpdateSettingsRequest {
  theme?: 'light' | 'dark';
  language?: string;
  notifications?: boolean;
  autoSave?: boolean;
  codeCompletion?: boolean;
}

interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

interface UserStats {
  totalNotebooks: number;
  totalExecutions: number;
  lastActive: string;
  memberSince: string;
  accountStatus: string;
}
*/
