import {
  getCustomerGreeting,
  renderEmailLayout,
} from "./emailTemplateUtils.js";

export const renderWelcomeEmail = (customer = {}) =>
  renderEmailLayout(
    "Welcome to our laundry service",
    `<p>${getCustomerGreeting(customer)}</p>
     <p>Thank you for choosing our laundry service. We look forward to taking care of your laundry.</p>`
  );

export default renderWelcomeEmail;