import { Router } from "express";
import { askAssistant } from "../controllers/assisstantController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = Router();

router.post("/", protect, askAssistant);

export default router;