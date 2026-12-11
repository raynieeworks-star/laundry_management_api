import { Router } from "express";
import {
  getPaymentById,
  getPayments,
  recordPayment,
} from "../controllers/paymentController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = Router();

router.use(protect);
router.route("/").post(recordPayment).get(getPayments);
router.get("/:id", getPaymentById);

export default router;