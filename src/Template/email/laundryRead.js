import {
  escapeHtml,
  getCustomerGreeting,
  getOrderNumber,
  renderEmailLayout,
  requireOrder,
} from "./emailTemplateUtils.js";

export const renderLaundryReady = ({ customer, order }) => {
  requireOrder(order);

  const orderNumber = getOrderNumber(order);

  return renderEmailLayout(
    "Your laundry is ready",
    `<p>${getCustomerGreeting(customer)}</p>
     <p>Your laundry order${
       orderNumber ? ` <strong>#${escapeHtml(orderNumber)}</strong>` : ""
     } is ready for collection.</p>
     <p>Please contact us if you have any questions about pickup.</p>`
  );
};

export default renderLaundryReady;