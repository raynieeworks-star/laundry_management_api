export const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

export const renderEmailLayout = (title, content) => `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:24px;background:#f4f6f8;font-family:Arial,sans-serif;color:#222">
    <main style="max-width:600px;margin:0 auto;padding:24px;background:#fff;border-radius:8px">
      <h1 style="font-size:24px">${escapeHtml(title)}</h1>
      ${content}
      <p style="margin-top:32px;color:#666;font-size:12px">Laundry Management</p>
    </main>
  </body>
</html>
`;

export const getCustomerGreeting = (customer) => {
  const name = customer?.fullName?.trim();
  return name ? `Hello ${escapeHtml(name)},` : "Hello,";
};

export const getOrderNumber = (order) => {
  const id = order?._id ?? order?.id;
  return id === undefined || id === null ? "" : String(id);
};

export const formatAmount = (amount) => {
  if (amount === undefined || amount === null) {
    return null;
  }

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount)) {
    throw new TypeError("Order amount must be a finite number");
  }

  return new Intl.NumberFormat("en", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numericAmount);
};

export const formatDate = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new TypeError("Order date must be a valid date");
  }

  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
};

export const requireOrder = (order) => {
  if (!order || typeof order !== "object") {
    throw new TypeError("Order is required");
  }

  return order;
};
