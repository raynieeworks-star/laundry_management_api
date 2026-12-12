import {
  escapeHtml,
  formatAmount,
  formatDate,
  getCustomerGreeting,
  getOrderNumber,
  renderEmailLayout,
  requireOrder,
} from "./emailTemplateUtils.js";

export const renderOrderConfirmation = ({ customer, order }) => {
  requireOrder(order);

  const orderNumber = getOrderNumber(order);
  const totalAmount = formatAmount(order.totalAmount);
  const estimatedCompletionDate = formatDate(order.estimatedCompletionDate);
  const items = Array.isArray(order.items) ? order.items : [];
  const itemList = items.length
    ? `<ul>${items
        .map((item) => {
          const description =
            item.clothingType || item.service?.name || "Laundry item";
          const quantity =
            item.quantity === undefined
              ? ""
              : ` (quantity: ${escapeHtml(item.quantity)})`;

          return `<li>${escapeHtml(description)}${quantity}</li>`;
        })
        .join("")}</ul>`
    : "";

  return renderEmailLayout(
    "Order confirmation",
    `<p>${getCustomerGreeting(customer)}</p>
     <p>We have received your laundry order${
       orderNumber ? ` <strong>#${escapeHtml(orderNumber)}</strong>` : ""
     }.</p>
     ${itemList}
     ${
       totalAmount === null
         ? ""
         : `<p>Total amount: <strong>${totalAmount}</strong></p>`
     }
     ${
       estimatedCompletionDate
         ? `<p>Estimated completion: <strong>${escapeHtml(estimatedCompletionDate)}</strong></p>`
         : ""
     }`
  );
};

export default renderOrderConfirmation;