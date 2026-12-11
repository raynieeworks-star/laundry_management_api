import { Router } from "express";
import {
  createService,
  deleteService,
  getServiceById,
  getServices,
  updateService,
} from "../controllers/serviceController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = Router();

router.get("/", getServices);
router.get("/:id", getServiceById);
router.post("/", protect, createService);
router.patch("/:id", protect, updateService);
router.delete("/:id", protect, deleteService);

export default router;