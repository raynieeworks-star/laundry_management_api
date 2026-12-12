import { Router } from "express";
import {
  createAdmin,
  getCurrentAdmin,
  loginAdmin,
} from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/login", loginAdmin);
router.get("/me", protect, getCurrentAdmin);
router.post("/admins", protect, createAdmin);

export default router;