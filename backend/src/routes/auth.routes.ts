import { Router } from "express";

export const authRouter = Router();

// POST /api/auth/register
authRouter.post("/register", (_req, res) => {
  res.status(501).json({ success: false, error: "Not implemented yet" });
});

// POST /api/auth/login
authRouter.post("/login", (_req, res) => {
  res.status(501).json({ success: false, error: "Not implemented yet" });
});

// POST /api/auth/logout
authRouter.post("/logout", (_req, res) => {
  res.status(501).json({ success: false, error: "Not implemented yet" });
});

// GET /api/auth/me
authRouter.get("/me", (_req, res) => {
  res.status(501).json({ success: false, error: "Not implemented yet" });
});
