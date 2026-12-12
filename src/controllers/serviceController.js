import mongoose from "mongoose";
import Service from "../models/Service.js";
import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const validateId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw ApiError.badRequest("Invalid service id");
  }
};

const requireAdmin = (req) => {
  if (!req.user || req.user.role !== "admin") {
    throw ApiError.forbidden("Admin access is required");
  }
};

const validatePrice = (price) => {
  const value = Number(price);
  if (!Number.isFinite(value) || value < 0) {
    throw ApiError.badRequest("Service price must be a non-negative number");
  }
  return value;
};

export const createService = asyncHandler(async (req, res) => {
  requireAdmin(req);

  const { name, description, clothingType, material, thickness, price } =
    req.body ?? {};

  for (const [field, value] of Object.entries({
    name,
    clothingType,
    material,
    thickness,
  })) {
    if (typeof value !== "string" || !value.trim()) {
      throw ApiError.badRequest(`${field} is required`);
    }
  }

  const service = await Service.create({
    name: name.trim(),
    ...(typeof description === "string"
      ? { description: description.trim() }
      : {}),
    clothingType: clothingType.trim(),
    material: material.trim(),
    thickness: thickness.trim(),
    price: validatePrice(price),
  });

  return res.status(201).json({ success: true, data: { service } });
});

export const getServices = asyncHandler(async (_req, res) => {
  const services = await Service.find({ isAvailable: true }).sort({ name: 1 });

  return res.status(200).json({
    success: true,
    count: services.length,
    data: { services },
  });
});

export const getServiceById = asyncHandler(async (req, res) => {
  validateId(req.params.id);

  const service = await Service.findOne({
    _id: req.params.id,
    isAvailable: true,
});
  if (!service) {
    throw ApiError.notFound("Service was not found");
  }

  return res.status(200).json({ success: true, data: { service } });
});

export const updateService = asyncHandler(async (req, res) => {
  requireAdmin(req);
  validateId(req.params.id);

  const updates = {};
  const { name, description, clothingType, material, thickness, price, isAvailable } =
    req.body ?? {};

  for (const [field, value] of Object.entries({
    name,
    clothingType,
    material,
    thickness,
  })) {
    if (value !== undefined) {
      if (typeof value !== "string" || !value.trim()) {
        throw ApiError.badRequest(`${field} must not be empty`);
      }
      updates[field] = value.trim();
    }
  }

  if (description !== undefined) {
    if (typeof description !== "string") {
      throw ApiError.badRequest("Service description must be a string");
    }
    updates.description = description.trim();
  }

  if (price !== undefined) {
    updates.price = validatePrice(price);
  }

  if (isAvailable !== undefined) {
    if (typeof isAvailable !== "boolean") {
      throw ApiError.badRequest("isAvailable must be a boolean");
    }
    updates.isAvailable = isAvailable;
  }

  if (Object.keys(updates).length === 0) {
    throw ApiError.badRequest("At least one valid service field is required");
  }

  const service = await Service.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    { new: true, runValidators: true }
  );
  if (!service) {
    throw ApiError.notFound("Service was not found");
  }

  return res.status(200).json({ success: true, data: { service } });
});

export const deleteService = asyncHandler(async (req, res) => {
  requireAdmin(req);
  validateId(req.params.id);

  const service = await Service.findByIdAndUpdate(
    req.params.id,
    { $set: { isAvailable: false } },
    { new: true, runValidators: true }
  );
  if (!service) {
    throw ApiError.notFound("Service was not found");
  }

  return res.status(200).json({
    success: true,
    message: "Service deactivated",
    data: { service },
  });
});

export default {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService,
};