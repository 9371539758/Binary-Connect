import { Router } from "express";
import { registerUsername } from "../controllers/auth.controller.js";
import { validateUsername } from "../validators/auth.validators.js";

const router = Router();

router.post("/register", validateUsername, registerUsername);

export default router;