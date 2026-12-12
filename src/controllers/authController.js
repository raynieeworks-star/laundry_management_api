import Admin from "../models/Admin.js";
import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { generateToken } from "../utils/generateToken.js";

const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

const getAdminResponse = (admin) => ({
  id: admin._id,
  name: admin.name,
  email: admin.email,
});
const requireAdmin = (req) => {
    if (!req.user || req.user.role !== "admin")
{ 
    throw ApiError.forbidden("Administrator access is required")
} };

export const createAdmin = asyncHandler(async (req, res) => {
  requireAdmin(req);

  const { name, email, password } = req.body ?? {};
  if (typeof name !== "string" || !name.trim()) {
    throw ApiError.badRequest("Admin name is required");
  }

  if (!isValidEmail(email)) {
    throw ApiError.badRequest("A valid admin email is required");
  }

  if (typeof password !== "string" || password.length < 8) {
    throw ApiError.badRequest("Password must be at least 8 characters");
  }

  let admin;
  try {
    admin = await Admin.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });
  } catch (error) {
    if (error?.code === 11000) {
      throw ApiError.conflict("An admin with this email already exists");
    }

    throw error;
  }

  return res.status(201).json({
    success: true,
    data: { admin: getAdminResponse(admin) },
  });
});

export const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!isValidEmail(email) || typeof password !== "string" || !password) {
    throw ApiError.badRequest("A valid email and password are required");
  }

  const admin = await Admin.findOne({
    email: email.trim().toLowerCase(),
    isActive: true,
  }).select("+password");

  if (!admin || !(await admin.comparePassword(password))) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const token = generateToken(admin, { role: "admin" });

  return res.status(200).json({
    success: true,
    data: {
      token,
      admin: getAdminResponse(admin),
    },
  });
});

export const getCurrentAdmin = asyncHandler(async (req, res) => {
  requireAdmin(req);

  const adminId = req.user?.id ?? req.user?._id;
  if (!adminId) {
    throw ApiError.unauthorized();
  }

  const admin = await Admin.findById(adminId);
  if (!admin || !admin.isActive) {
    throw ApiError.notFound("Admin account was not found");
  }

  return res.status(200).json({
    success: true,
    data: { admin: getAdminResponse(admin) },
  });
});

export default {
  createAdmin,
  loginAdmin,
  getCurrentAdmin,
};