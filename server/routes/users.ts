import { Router } from "express";
import {
  getUserProfile,
  refreshTokens,
  signIn,
  signUp,
  verifyUser,
} from "@/controllers/users.ts";
import { authMiddleware } from "@/middleware/authMiddleware.ts";

const routerUser = Router();

// GET - verify user
routerUser.get("/verification", authMiddleware, verifyUser);
// POST - refresh tokens
routerUser.post("/tokens/renewal", refreshTokens);
// POST - sign up
routerUser.post("/signUp", signUp);
// POST - sign in
routerUser.post("/signIn", signIn);
// GET - user profile
routerUser.get("/:userID", authMiddleware, getUserProfile);

export default routerUser;
