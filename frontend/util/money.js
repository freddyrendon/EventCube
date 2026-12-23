const USD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

// Prices are integer cents; 0 means a free ticket.
export const formatPrice = (cents) => (cents === 0 ? "Free" : USD.format(cents / 100));
