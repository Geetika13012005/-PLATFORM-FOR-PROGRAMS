import { RequestHandler } from "express";
import { User } from "@shared/api";

// Enhanced user interface for backend
interface StoredUser extends User {
  password: string;
  settings: {
    theme: 'light' | 'dark';
    language: string;
    notifications: boolean;
    autoSave: boolean;
    codeCompletion: boolean;
  };
  profile: {
    bio?: string;
    location?: string;
    website?: string;
    company?: string;
    avatar?: string;
  };
  lastActive: string;
  totalNotebooks: number;
  totalExecutions: number;
}

// External storage reference
let users: StoredUser[];

// Initialize users from auth module (for demo purposes)
try {
  const authModule = require('./auth');
  users = authModule.users || [];
} catch (error) {
  users = [];
}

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

export const handleGetProfile: RequestHandler = (req: any, res) => {
  verifyAuth(req, res, () => {
    const user = users.find(u => u.id === req.userId);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Return public profile data
    const profile = {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      settings: user.settings || {
        theme: 'light',
        language: 'en',
        notifications: true,
        autoSave: true,
        codeCompletion: true,
      },
      profile: user.profile || {},
      lastActive: user.lastActive || new Date().toISOString(),
      totalNotebooks: user.totalNotebooks || 0,
      totalExecutions: user.totalExecutions || 0,
    };

    res.json(profile);
  });
};

export const handleUpdateProfile: RequestHandler = (req: any, res) => {
  verifyAuth(req, res, () => {
    const { name, bio, location, website, company } = req.body;
    
    const userIndex = users.findIndex(u => u.id === req.userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update user profile
    if (name !== undefined) users[userIndex].name = name;
    
    if (!users[userIndex].profile) {
      users[userIndex].profile = {};
    }
    
    if (bio !== undefined) users[userIndex].profile.bio = bio;
    if (location !== undefined) users[userIndex].profile.location = location;
    if (website !== undefined) users[userIndex].profile.website = website;
    if (company !== undefined) users[userIndex].profile.company = company;

    users[userIndex].lastActive = new Date().toISOString();

    // Return updated profile
    const updatedProfile = {
      id: users[userIndex].id,
      email: users[userIndex].email,
      name: users[userIndex].name,
      createdAt: users[userIndex].createdAt,
      settings: users[userIndex].settings,
      profile: users[userIndex].profile,
      lastActive: users[userIndex].lastActive,
      totalNotebooks: users[userIndex].totalNotebooks || 0,
      totalExecutions: users[userIndex].totalExecutions || 0,
    };

    res.json(updatedProfile);
  });
};

export const handleUpdateSettings: RequestHandler = (req: any, res) => {
  verifyAuth(req, res, () => {
    const { theme, language, notifications, autoSave, codeCompletion } = req.body;
    
    const userIndex = users.findIndex(u => u.id === req.userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ message: "User not found" });
    }

    // Initialize settings if not exists
    if (!users[userIndex].settings) {
      users[userIndex].settings = {
        theme: 'light',
        language: 'en',
        notifications: true,
        autoSave: true,
        codeCompletion: true,
      };
    }

    // Update settings
    if (theme !== undefined) users[userIndex].settings.theme = theme;
    if (language !== undefined) users[userIndex].settings.language = language;
    if (notifications !== undefined) users[userIndex].settings.notifications = notifications;
    if (autoSave !== undefined) users[userIndex].settings.autoSave = autoSave;
    if (codeCompletion !== undefined) users[userIndex].settings.codeCompletion = codeCompletion;

    users[userIndex].lastActive = new Date().toISOString();

    res.json(users[userIndex].settings);
  });
};

export const handleChangePassword: RequestHandler = (req: any, res) => {
  verifyAuth(req, res, () => {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current password and new password are required" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters long" });
    }

    const userIndex = users.findIndex(u => u.id === req.userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ message: "User not found" });
    }

    // Verify current password
    if (users[userIndex].password !== currentPassword) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    // Update password
    users[userIndex].password = newPassword;
    users[userIndex].lastActive = new Date().toISOString();

    res.json({ message: "Password updated successfully" });
  });
};

export const handleGetUserStats: RequestHandler = (req: any, res) => {
  verifyAuth(req, res, () => {
    const user = users.find(u => u.id === req.userId);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const stats = {
      totalNotebooks: user.totalNotebooks || 0,
      totalExecutions: user.totalExecutions || 0,
      lastActive: user.lastActive || new Date().toISOString(),
      memberSince: user.createdAt,
      accountStatus: 'active',
    };

    res.json(stats);
  });
};

export const handleDeleteAccount: RequestHandler = (req: any, res) => {
  verifyAuth(req, res, () => {
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({ message: "Password is required to delete account" });
    }

    const userIndex = users.findIndex(u => u.id === req.userId);
    
    if (userIndex === -1) {
      return res.status(404).json({ message: "User not found" });
    }

    // Verify password
    if (users[userIndex].password !== password) {
      return res.status(400).json({ message: "Password is incorrect" });
    }

    // Remove user from storage
    users.splice(userIndex, 1);

    res.json({ message: "Account deleted successfully" });
  });
};
