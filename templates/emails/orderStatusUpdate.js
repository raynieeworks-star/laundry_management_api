import {
  escapeHtml,
  getCustomerGreeting,
  getOrderNumber,
  renderEmailLayout,
  requireOrder,
} from "./emailTemplateUtils.js";

export const renderOrderStatusUpdate = ({ customer, order, status }) => {
  requireOrder(order);

  const orderStatus = status ?? order.orderStatus;
  if (typeof orderStatus !== "string" || !orderStatus.trim()) {
    throw new TypeError("Order status is required");
  }

  const orderNumber = getOrderNumber(order);

  return renderEmailLayout(
    "Order status update",
    `<p>${getCustomerGreeting(customer)}</p>
     <p>The status of your laundry order${
       orderNumber ? ` <strong>#${escapeHtml(orderNumber)}</strong>` : ""
     } is now <strong>${escapeHtml(orderStatus.trim())}</strong>.</p>`
  );
};

export default renderOrderStatusUpdate;