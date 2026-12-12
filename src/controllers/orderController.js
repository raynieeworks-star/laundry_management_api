import mongoose from "mongoose";
import Customer from "../models/Customer.js";
import Order from "../models/Order.js";
import Service from "../models/Service.js";
import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { sendOrderConfirmation } from "../services/emailService.js";
import { generateResponse } from "../services/groqService.js";

const ORDER_STATUSES = [
"pending",
"processing",
"ready",
"collected",
"cancelled",
];

const validateId = (id, label = "order") => {
if (!mongoose.Types.ObjectId.isValid(id)) {
throw ApiError.badRequest(`Invalid ${label} id`);
}
};

const requireAdmin = (req) => {
if (!req.user || req.user.role !== "admin") {
throw ApiError.forbidden("Admin access is required");
}
};

const roundToCents = (amount) => Math.round((amount + Number.EPSILON) * 100);

const populateOrder = (query) =>
query
.populate("customer", "fullName email phone")
.populate("items.service", "name price");

export const createOrder = asyncHandler(async (req, res) => {
requireAdmin(req);

const { customer: customerId, items, estimatedCompletionDate, notes } =
req.body ?? {};

validateId(customerId, "customer");
if (!Array.isArray(items) || items.length === 0) {
throw ApiError.badRequest("An order must contain at least one item");
}

const customer = await Customer.findOne({
_id: customerId,
isActive: true,
});
if (!customer) {
throw ApiError.notFound("Active customer was not found");
}

const requestedItems = items.map((item, index) => {
if (!item || typeof item !== "object" || Array.isArray(item)) {
throw ApiError.badRequest(`Order item ${index + 1} must be an object`);
}

validateId(item.service, `service for order item ${index + 1}`);  
const quantity = Number(item.quantity);  
if (!Number.isInteger(quantity) || quantity < 1) {  
  throw ApiError.badRequest(  
    `Quantity for order item ${index + 1} must be a positive integer`  
  );  
}  

return { serviceId: String(item.service), quantity };

});

const serviceIds = [...new Set(requestedItems.map((item) => item.serviceId))];
const services = await Service.find({
_id: { $in: serviceIds },
isAvailable: true,
});
const servicesById = new Map(
services.map((service) => [String(service._id), service])
);

const orderItems = requestedItems.map(({ serviceId, quantity }, index) => {
const service = servicesById.get(serviceId);
if (!service) {
throw ApiError.badRequest(
`Service for order item ${index + 1} is unavailable`
);
}

const servicePrice = Number(service.price);  
if (!Number.isFinite(servicePrice) || servicePrice < 0) {  
  throw ApiError.internal("Service has an invalid price");  
}  

const unitPriceCents = roundToCents(servicePrice);  
if (!Number.isSafeInteger(unitPriceCents)) {  
  throw ApiError.badRequest(`Order item ${index + 1} price is too large`);  
}  

const subtotalCents = unitPriceCents * quantity;  
if (!Number.isSafeInteger(subtotalCents)) {  
  throw ApiError.badRequest(`Order item ${index + 1} amount is too large`);  
}  

return {  
  service: service._id,  
  clothingType: service.clothingType,  
  material: service.material,  
  thickness: service.thickness,  
  quantity,  
  unitPrice: unitPriceCents / 100,  
  subtotal: subtotalCents / 100,  
  subtotalCents,  
};

});

const totalCents = orderItems.reduce(
(total, item) => total + item.subtotalCents,
0
);
if (!Number.isSafeInteger(totalCents)) {
throw ApiError.badRequest("Order total is too large");
}

const orderData = {
customer: customer._id,
items: orderItems.map(({ subtotalCents: _subtotalCents, ...item }) => item),
totalAmount: totalCents / 100,
amountPaid: 0,
balance: totalCents / 100,
};

if (estimatedCompletionDate !== undefined) {
const estimatedDate = new Date(estimatedCompletionDate);
if (Number.isNaN(estimatedDate.getTime())) {
throw ApiError.badRequest("Estimated completion date is invalid");
}
orderData.estimatedCompletionDate = estimatedDate;
}

if (notes !== undefined) {
if (typeof notes !== "string") {
throw ApiError.badRequest("Order notes must be a string");
}
orderData.notes = notes.trim();
}

const order = await Order.create(orderData);
await order.populate([
{ path: "customer", select: "fullName email phone" },
{ path: "items.service", select: "name price" },
]);

let careTips = [];
console.log("Starting Groq care-tip generation...");
try {
for (const [index, item] of order.items.entries()) {
console.log("Generating tips for:", item.material, item.thickness);
const tips = await generateResponse(
`Provide 3 to 4 practical clothing-care tips for this laundry item.

Clothing type: ${item.clothingType}
Material: ${item.material}
Thickness: ${item.thickness}

Only provide care recommendations supported by the information given.
Do not invent fabric properties or assume special treatments.
Return concise bullet points.`,
{
systemPrompt:
"You are a professional laundry-care assistant. Give safe, practical and accurate clothing-care advice."
}
); console.log("Groq response received:", tips);

careTips.push({  
  itemNumber: index + 1,  
  clothingType: item.clothingType,  
  material: item.material,  
  tips,  
});

}
} catch (error) {
console.error("Groq care-tip generation failed:", error.message);
careTips = [];
}
let emailSent = false;

console.log("Populated customer:", order.customer);
console.log("Customer email:", order.customer?.email);

if (order.customer?.email) {
  try {
    await sendOrderConfirmation(order.customer, order, careTips);
    emailSent = true;
    console.log("Email sent successfully");
  } catch (error) {
    console.error("Order confirmation email failed:", error);
  }
} else {
  console.error("EMAIL SKIPPED: Customer email is missing");
}

return res.status(201).json({ success: true, data: { order, emailSent } });
});

export const getOrders = asyncHandler(async (req, res) => {
requireAdmin(req);

const filter = {};
const { status, customer } = req.query;

if (status !== undefined) {
if (!ORDER_STATUSES.includes(status)) {
throw ApiError.badRequest("Invalid order status filter");
}
filter.orderStatus = status;
}

if (customer !== undefined) {
validateId(customer, "customer");
filter.customer = customer;
}

const orders = await populateOrder(
Order.find(filter).sort({ createdAt: -1 })
);

return res.status(200).json({
success: true,
count: orders.length,
data: { orders },
});
});

export const getOrderById = asyncHandler(async (req, res) => {
requireAdmin(req);
validateId(req.params.id);

const order = await populateOrder(Order.findById(req.params.id));
if (!order) {
throw ApiError.notFound("Order was not found");
}

return res.status(200).json({ success: true, data: { order } });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
requireAdmin(req);
validateId(req.params.id);

const status = req.body?.orderStatus ?? req.body?.status;
if (!ORDER_STATUSES.includes(status)) {
throw ApiError.badRequest("A valid order status is required");
}

const order = await Order.findById(req.params.id);
if (!order) {
throw ApiError.notFound("Order was not found");
}

if(
order.orderStatus === "collected" || order.orderStatus === "cancelled"
) {
throw ApiError.badRequest(
"Collected or cancelled orders cannot be updated"
);
}
order.orderStatus = status;
if (status === "ready") {
order.completedAt = new Date();
} else if (status === "collected") {
order.completedAt ??= new Date();
order.collectedAt = new Date();
} else if (status === "pending" || status === "processing") {
order.completedAt = undefined;
order.collectedAt = undefined;
}

await order.save();
await order.populate([
{ path: "customer", select: "fullName email phone" },
{ path: "items.service", select: "name price" },
]);

return res.status(200).json({ success: true, data: { order } });
});

export default {
createOrder,
getOrders,
getOrderById,
updateOrderStatus,
};