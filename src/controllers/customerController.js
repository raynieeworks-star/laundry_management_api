import mongoose from "mongoose";
import Customer from "../models/Customer.js";
import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const validateId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest("Invalid customer id");
  }
};

const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const requireAdmin = (req) => {
  if (!req.user || req.user.role !== "admin") {
    throw ApiError.forbidden("Admin access is required");
  }
};

export const createCustomer = asyncHandler(async (req, res) => {
  requireAdmin(req);

  const { fullName, email, phone, address } = req.body ?? {};

  if (typeof fullName !== "string" || !fullName.trim()) {
    throw ApiError.badRequest("Customer name is required");
  }

  if (!isValidEmail(email)) {
    throw ApiError.badRequest("A valid customer email is required");
  }

  if (typeof phone !== "string" || !phone.trim()) {
    throw ApiError.badRequest("Customer phone number is required");
  }
 
  let customer;
  try{
   customer = await Customer.create({
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    ...(typeof address === "string" ? { address: address.trim() } : {}),
  });
  } catch (error) {
    if (errorr?.code === 11000) {
        throw ApiError.conflict("A customer with this email already exists");
    }
    throw error;
  }
  return res.status(201).json({ success: true, data: { customer } });
});

export const getCustomers = asyncHandler(async (req, res) => {
  requireAdmin(req);

  const customers = await Customer.find({ isActive: true }).sort({
    createdAt: -1,
  });

  return res.status(200).json({
    success: true,
    count: customers.length,
    data: { customers },
  });
});

export const getCustomerById = asyncHandler(async (req, res) => {
  requireAdmin(req);
  validateId(req.params.id);

  const customer = await Customer.findOne({
    _id: req.params.id,
    isActive: true,
  });
  if (!customer) {
    throw ApiError.notFound("Customer was not found");
  }

  return res.status(200).json({ success: true, data: { customer } });
});

export const updateCustomer = asyncHandler(async (req, res) => {
  requireAdmin(req);
  validateId(req.params.id);

  const updates = {};
  const { fullName, email, phone, address } = req.body ?? {};

  if (fullName !== undefined) {
    if (typeof fullName !== "string" || !fullName.trim()) {
      throw ApiError.badRequest("Customer name must not be empty");
    }
    updates.fullName = fullName.trim();
  }

  if (email !== undefined) {
    if (!isValidEmail(email)) {
      throw ApiError.badRequest("A valid customer email is required");
    }
    updates.email = email.trim().toLowerCase();
  }

  if (phone !== undefined) {
    if (typeof phone !== "string" || !phone.trim()) {
      throw ApiError.badRequest("Customer phone number must not be empty");
    }
    updates.phone = phone.trim();
  }

  if (address !== undefined) {
    if (typeof address !== "string") {
      throw ApiError.badRequest("Customer address must be a string");
    }
    updates.address = address.trim();
  }

  if (Object.keys(updates).length === 0) {
    throw ApiError.badRequest("At least one valid customer field is required");
  }

  let customer;
  
  try {
   customer = await Customer.findOneAndUpdate(
    { _id: req.params.id, isActive: true },
    { $set: updates },
    { new: true, runValidators: true }
  );
} catch (error) {
    if (error?.code === 11000) {
        throw ApiError.conflict("A customer with this email already exists");
    }
    throw error;
}
  if (!customer) {
    throw ApiError.notFound("Customer was not found");
  }

  return res.status(200).json({ success: true, data: { customer } });
});

export const deleteCustomer = asyncHandler(async (req, res) => {
  requireAdmin(req);
  validateId(req.params.id);

  const customer = await Customer.findOneAndUpdate(
    { _id: req.params.id, isActive: true },
    { $set: { isActive: false } },
    { new: true }
  );
  if (!customer) {
    throw ApiError.notFound("Active customer was not found");
  }

  return res.status(200).json({
    success: true,
    message: "Customer deactivated",
    data: { customer },
  });
});

export default {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
};