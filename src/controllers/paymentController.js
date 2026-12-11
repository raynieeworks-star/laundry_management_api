import mongoose from "mongoose";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const PAYMENT_METHODS = ["cash", "bank_transfer", "POS"];

const validateId = (id, label) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest(`Invalid ${label} id`);
  }
};

const toCents = (amount) => Math.round((amount + Number.EPSILON) * 100);

const requireAdmin = (req) => {
  if (!req.user || req.user.role !== "admin") {
    throw ApiError.forbidden("Admin access is required");
  }
};

export const recordPayment = asyncHandler(async (req, res) => {
  requireAdmin(req);

  const { order: orderId, amount, paymentMethod, transactionReference } =
    req.body ?? {};
  const adminId = req.user?.id ?? req.user?._id;

  validateId(orderId, "order");
  validateId(adminId, "admin");

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw ApiError.badRequest("Payment amount must be greater than zero");
  }

  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    throw ApiError.badRequest("A valid payment method is required");
  }

  if (
    transactionReference !== undefined &&
    typeof transactionReference !== "string"
  ) {
    throw ApiError.badRequest("Transaction reference must be a string");
  }

  const amountCents = toCents(numericAmount);
  if (amountCents < 1) {
    throw ApiError.badRequest("Payment amount must be at least 0.01");
  }

  const session = await mongoose.startSession();
  let payment;

  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);
      if (!order) {
        throw ApiError.notFound("Order was not found");
      }

      if (order.orderStatus === "cancelled") {
        throw ApiError.badRequest("A cancelled order cannot receive payment");
      }

      const balanceCents = toCents(Number(order.balance));
      if (!Number.isSafeInteger(balanceCents) || balanceCents < 0) {
        throw ApiError.internal("Order has an invalid balance");
      }

      if (amountCents > balanceCents) {
        throw ApiError.badRequest("Payment amount exceeds the order balance");
      }

      const [createdPayment] = await Payment.create(
        [
          {
            order: order._id,
            amount: amountCents / 100,
            paymentMethod,
            paymentStatus: "successful",
            ...(transactionReference
              ? { transactionReference: transactionReference.trim() }
              : {}),
            receivedBy: adminId,
          },
        ],
        { session }
      );

      const newBalanceCents = balanceCents - amountCents;
      order.amountPaid =
        (toCents(Number(order.amountPaid)) + amountCents) / 100;
      order.balance = newBalanceCents / 100;
      order.paymentStatus =
        newBalanceCents === 0 ? "paid" : "partially_paid";

      await order.save({ session });
      payment = createdPayment;
    });
  } finally {
    await session.endSession();
  }

  await payment.populate([
    { path: "order", select: "customer totalAmount amountPaid balance" },
    { path: "receivedBy", select: "name email" },
  ]);

  return res.status(201).json({ success: true, data: { payment } });
});

export const getPayments = asyncHandler(async (req, res) => {
  requireAdmin(req);

  const filter = {};
  if (req.query.order !== undefined) {
    validateId(req.query.order, "order");
    filter.order = req.query.order;
  }

  const payments = await Payment.find(filter)
    .populate("order", "customer totalAmount amountPaid balance")
    .populate("receivedBy", "name email")
    .sort({ paymentDate: -1 });

  return res.status(200).json({
    success: true,
    count: payments.length,
    data: { payments },
  });
});

export const getPaymentById = asyncHandler(async (req, res) => {
  requireAdmin(req);
  validateId(req.params.id, "payment");

  const payment = await Payment.findById(req.params.id)
    .populate("order", "customer totalAmount amountPaid balance")
    .populate("receivedBy", "name email");
  if (!payment) {
    throw ApiError.notFound("Payment was not found");
  }

  return res.status(200).json({ success: true, data: { payment } });
});

export default {
  recordPayment,
  getPayments,
  getPaymentById,
};