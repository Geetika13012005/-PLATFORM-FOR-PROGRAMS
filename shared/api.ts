export interface DemoResponse {
  message: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
}

export interface Notebook {
  id: string;
  title: string;
  cells: NotebookCell[];
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export type SupportedLanguage = 'python' | 'cpp' | 'javascript';

export interface NotebookCell {
  id: string;
  type: 'code' | 'text';
  content: string;
  language?: SupportedLanguage;
  output?: string;
  executionOrder?: number;
}

export interface ExecuteCodeRequest {
  code: string;
  cellId: string;
  notebookId: string;
  language: SupportedLanguage;
}

export interface ExecuteCodeResponse {
  output: string;
  error?: string;
  executionOrder: number;
  executionTime?: number;
  language: SupportedLanguage;
}

export interface UserSettings {
  theme: 'light' | 'dark';
  language: string;
  notifications: boolean;
  autoSave: boolean;
  codeCompletion: boolean;
}

export interface UserProfile {
  bio?: string;
  location?: string;
  website?: string;
  company?: string;
  avatar?: string;
}

export interface EnhancedUser extends User {
  settings: UserSettings;
  profile: UserProfile;
  lastActive: string;
  totalNotebooks: number;
  totalExecutions: number;
}

export interface UpdateProfileRequest {
  name?: string;
  bio?: string;
  location?: string;
  website?: string;
  company?: string;
}

export interface UpdateSettingsRequest {
  theme?: 'light' | 'dark';
  language?: string;
  notifications?: boolean;
  autoSave?: boolean;
  codeCompletion?: boolean;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UserStats {
  totalNotebooks: number;
  totalExecutions: number;
  lastActive: string;
  memberSince: string;
  accountStatus: string;
}
