import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleLogin, handleSignup, handleMe, handleLogout } from "./routes/auth";
import {
  handleCreateNotebook,
  handleGetNotebooks,
  handleGetNotebook,
  handleUpdateNotebook,
  handleExecuteCode
} from "./routes/notebooks";
import {
  handleGetProfile,
  handleUpdateProfile,
  handleUpdateSettings,
  handleChangePassword,
  handleGetUserStats,
  handleDeleteAccount
} from "./routes/profile";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Auth routes
  app.post("/api/auth/login", handleLogin);
  app.post("/api/auth/signup", handleSignup);
  app.get("/api/auth/me", handleMe);
  app.post("/api/auth/logout", handleLogout);

  // Notebook routes
  app.post("/api/notebooks", handleCreateNotebook);
  app.get("/api/notebooks", handleGetNotebooks);
  app.get("/api/notebooks/:id", handleGetNotebook);
  app.put("/api/notebooks/:id", handleUpdateNotebook);
  app.post("/api/notebooks/execute", handleExecuteCode);

  // Profile routes
  app.get("/api/profile", handleGetProfile);
  app.put("/api/profile", handleUpdateProfile);
  app.put("/api/profile/settings", handleUpdateSettings);
  app.put("/api/profile/password", handleChangePassword);
  app.get("/api/profile/stats", handleGetUserStats);
  app.delete("/api/profile", handleDeleteAccount);

  return app;
}
