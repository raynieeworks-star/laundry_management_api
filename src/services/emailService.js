import { getBrevoClient } from "../config/brevo.js";
import renderWelcomeEmail from "../../templates/emails/WelcomeEmail.js";
import renderLaundryReady from "../../templates/emails/laundryReady.js";
import renderOrderConfirmation from "../../templates/emails/orderConfirmation.js";
import renderOrderStatusUpdate from "../../templates/emails/orderStatusUpdate.js";

const getSender = () => {
  const email = process.env.BREVO_SENDER_EMAIL?.trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("BREVO_SENDER_EMAIL is missing or invalid");
  }

  return {
    name: process.env.BREVO_SENDER_NAME || "Laundry Management",
    email,
  };
};

const normalizeRecipient = (recipient) => {
  const normalized =
    typeof recipient === "string" ? { email: recipient } : recipient;

  if (
    !normalized ||
    typeof normalized.email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized.email.trim())
  ) {
    throw new TypeError("A valid recipient email address is required");
  }

  return {
    email: normalized.email.trim(),
    ...(normalized.name ? { name: String(normalized.name) } : {}),
  };
};

export const sendEmail = async (options) => {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Email options must be an object");
  }

  const { to, subject, htmlContent, textContent } = options;

  if (!subject || typeof subject !== "string" || !subject.trim()) {
    throw new TypeError("Email subject is required");
  }

  if (
    (typeof htmlContent !== "string" || !htmlContent.trim()) &&
    (typeof textContent !== "string" || !textContent.trim())
  ) {
    throw new TypeError("HTML or text email content is required");
  }

  const recipients = Array.isArray(to) ? to : [to];
  if (recipients.length === 0) {
    throw new TypeError("At least one email recipient is required");
  }

  return getBrevoClient().transactionalEmails.sendTransacEmail({
    sender: getSender(),
    to: recipients.map(normalizeRecipient),
    subject: subject.trim(),
    ...(htmlContent ? { htmlContent } : {}),
    ...(textContent ? { textContent } : {}),
  });
};

const requireCustomerEmail = (customer) => {
  if (!customer?.email) {
    throw new TypeError("Customer email is required");
  }

  return {
    email: customer.email,
    ...(customer.fullName ? { name: customer.fullName } : {}),
  };
};

export const sendWelcomeEmail = (customer) =>
  sendEmail({
    to: requireCustomerEmail(customer),
    subject: "Welcome to our laundry service",
    htmlContent: renderWelcomeEmail(customer),
  });

export const sendOrderConfirmation = (customer, order) =>
  sendEmail({
    to: requireCustomerEmail(customer),
    subject: `Order confirmation${order?._id ? ` - ${order._id}` : ""}`,
    htmlContent: renderOrderConfirmation({ customer, order }),
  });

export const sendLaundryReady = (customer, order) =>
  sendEmail({
    to: requireCustomerEmail(customer),
    subject: `Your laundry is ready${order?._id ? ` - ${order._id}` : ""}`,
    htmlContent: renderLaundryReady({ customer, order }),
  });

export const sendOrderStatusUpdate = (customer, order, status) =>
  sendEmail({
    to: requireCustomerEmail(customer),
    subject: `Order status update${order?._id ? ` - ${order._id}` : ""}`,
    htmlContent: renderOrderStatusUpdate({ customer, order, status }),
  });

export default {
  sendEmail,
  sendWelcomeEmail,
  sendOrderConfirmation,
  sendLaundryReady,
  sendOrderStatusUpdate,
};