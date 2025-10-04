import { RequestHandler } from "express";
import { AuthResponse, LoginRequest, SignupRequest, User } from "@shared/api";

// In-memory user store (in production, use a real database)
interface StoredUser extends User {
  password: string; // Store password for demo (in production, hash this!)
}

const users: StoredUser[] = [
  // Demo users for testing
  {
    id: 'user-1',
    email: 'geetikadidwania17@gmail.com',
    name: 'Geetika Didwania',
    password: 'akiteeg', // The password the user was trying to use
    createdAt: new Date().toISOString()
  },
  {
    id: 'user-2',
    email: 'demo@example.com',
    name: 'Demo User',
    password: 'password123',
    createdAt: new Date().toISOString()
  }
];
const sessions: Map<string, string> = new Map(); // token -> userId

// Simple token generation (in production, use proper JWT)
const generateToken = (): string => {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
};

export const handleLogin: RequestHandler = (req, res) => {
  try {
    const { email, password }: LoginRequest = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // Find user and check password (in production, hash and compare passwords properly)
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken();
    sessions.set(token, user.id);

    // Create clean user object without password
    const cleanUser: User = {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt
    };

    const response: AuthResponse = {
      token,
      user: cleanUser
    };

    res.json(response);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const handleSignup: RequestHandler = (req, res) => {
  try {
    const { email, password, name }: SignupRequest = req.body;

    // Validate required fields
    if (!email || !password || !name) {
      return res.status(400).json({ message: "Email, password, and name are required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    // Check if user already exists
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return res.status(409).json({
        message: "An account with this email already exists. Please sign in instead."
      });
    }

    // Create new user
    const storedUser: StoredUser = {
      id: generateToken(),
      email: email.toLowerCase().trim(),
      name: name.trim(),
      password, // Store password (in production, hash this!)
      createdAt: new Date().toISOString()
    };

    users.push(storedUser);

    // Create public user object (without password)
    const user: User = {
      id: storedUser.id,
      email: storedUser.email,
      name: storedUser.name,
      createdAt: storedUser.createdAt
    };

    const token = generateToken();
    sessions.set(token, user.id);

    const response: AuthResponse = {
      token,
      user
    };

    res.json(response);
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const handleMe: RequestHandler = (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: "Authorization token required" });
  }

  const token = authHeader.slice(7);
  const userId = sessions.get(token);

  if (!userId) {
    return res.status(401).json({ message: "Invalid token" });
  }

  const storedUser = users.find(u => u.id === userId);
  if (!storedUser) {
    return res.status(404).json({ message: "User not found" });
  }

  // Return public user object (without password)
  const user: User = {
    id: storedUser.id,
    email: storedUser.email,
    name: storedUser.name,
    createdAt: storedUser.createdAt
  };

  res.json(user);
};

export const handleLogout: RequestHandler = (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    sessions.delete(token);
  }

  res.json({ message: "Logged out successfully" });
};
