import { getBrevoClient } from "../config/brevo.js";

const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const getSender = () => {
  if (!process.env.BREVO_SENDER_EMAIL) {
    throw new Error("BREVO_SENDER_EMAIL is not configured");
  }

  return {
    name: process.env.BREVO_SENDER_NAME || "Laundry Management",
    email: process.env.BREVO_SENDER_EMAIL,
  };
};

const getRecipient = (recipient) => {
  if (typeof recipient === "string") {
    if (!recipient.includes("@")) {
      throw new TypeError("A valid recipient email address is required");
    }

    return { email: recipient };
  }

  if (!recipient?.email) {
    throw new TypeError("A recipient email address is required");
  }

  return {
    email: recipient.email,
    ...(recipient.name ? { name: String(recipient.name) } : {}),
  };
};

export const sendEmail = async (options) => {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("Email options must be an object");
  }

  if (!options.subject) {
    throw new TypeError("Email subject is required");
  }

  if (!options.htmlContent && !options.textContent) {
    throw new TypeError("Email content is required");
  }

  if (!options.to) {
    throw new TypeError("A recipient is required");
  }

  const recipients = Array.isArray(options.to) ? options.to : [options.to];

  return getBrevoClient().transactionalEmails.sendTransacEmail({
    sender: options.sender || getSender(),
    to: recipients.map(getRecipient),
    subject: options.subject,
    ...(options.htmlContent ? { htmlContent: options.htmlContent } : {}),
    ...(options.textContent ? { textContent: options.textContent } : {}),
  });
};

const emailLayout = (title, body) => `
<!doctype html>
<html>
  <body style="margin:0;padding:24px;font-family:Arial,sans-serif;color:#222">
    <div style="max-width:600px;margin:auto">
      <h2>${escapeHtml(title)}</h2>
      ${body}
    </div>
  </body>
</html>
`;

export const sendWelcomeEmail = async (customer) => {
  if (!customer?.email) {
    throw new TypeError("Customer email is required");
  }

  return sendEmail({
    to: {
      email: customer.email,
      name: customer.fullName,
    },
    subject: "Welcome to Our Laundry Service",
    htmlContent: emailLayout(
      "Welcome",
      `<p>Hello ${escapeHtml(customer.fullName || "Customer")},</p>
       <p>Thank you for joining our laundry service.</p>`
    ),
  });
};

export const sendOrderConfirmation = async (customer, order, careTips = []) => {

  if (!customer?.email) {
    throw new TypeError("Customer email is required");
  }

  if (!order) {
    throw new TypeError("Order is required");
  }

    const careTipsContent = Array.isArray(careTips) && careTips.length 
      ? `
      <h3>Clothing Care Tips</h3>
      ${careTips.map((item) => `
        <div style="margin-bottom: 16px">
         <h4>Item ${item.itemNumber}: ${escapeHtml(item.clothingType)}</h4>
         <p><strong>Material:</strong> ${escapeHtml(item.material)}</p>
         <p>${escapeHtml(item.tips).replace(/\n/g,"<br>")}</p>
         </div> `).join("")}
        `
        : "<p>Personalised clothing-care tips are currently unavailable.</p>";

  return sendEmail({
    to: {
      email: customer.email,
      name: customer.fullName,
    },
    subject: `Order Confirmation - ${order._id || ""}`,
    htmlContent: emailLayout(
      "Order confirmed",
      `<p>Hello ${escapeHtml(customer.fullName || "Customer")},</p>
       <p>Your order <strong>${escapeHtml(order._id || "")}</strong> has been received.</p>
       <p>Total amount: <strong>${escapeHtml(order.totalAmount ?? 0)}</strong></p>
       ${careTipsContent}`
    ),
  });
};

export const sendLaundryReady = async (customer, order) => {
  if (!customer?.email) {
    throw new TypeError("Customer email is required");
  }

  if (!order) {
    throw new TypeError("Order is required");
  }

  return sendEmail({
    to: {
      email: customer.email,
      name: customer.fullName,
    },
    subject: `Laundry Ready - ${order._id || ""}`,
    htmlContent: emailLayout(
      "Your laundry is ready",
      `<p>Hello ${escapeHtml(customer.fullName || "Customer")},</p>
       <p>Order <strong>${escapeHtml(order._id || "")}</strong> is ready for collection.</p>`
    ),
  });
};

export const sendOrderStatusUpdate = async (customer, order, status) => {
  if (!customer?.email) {
    throw new TypeError("Customer email is required");
  }

  if (!order) {
    throw new TypeError("Order is required");
  }

  const orderStatus = status || order.orderStatus;

  return sendEmail({
    to: {
      email: customer.email,
      name: customer.fullName,
    },
    subject: `Order Status Update - ${order._id || ""}`,
    htmlContent: emailLayout(
      "Order status updated",
      `<p>Hello ${escapeHtml(customer.fullName || "Customer")},</p>
       <p>Your order is now <strong>${escapeHtml(orderStatus)}</strong>.</p>`
    ),
  });
};

export default {
  sendEmail,
  sendWelcomeEmail,
  sendOrderConfirmation,
  sendLaundryReady,
  sendOrderStatusUpdate,
};