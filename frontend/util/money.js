const USD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

// Prices are integer cents; 0 means a free ticket.
export const formatPrice = (cents) => (cents === 0 ? "Free" : USD.format(cents / 100));

// Amounts of money (revenue, totals): $0.00 rather than "Free".
export const formatMoney = (cents) => USD.format(cents / 100);
