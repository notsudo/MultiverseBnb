// Bookings are whole days stored as UTC midnight. Reading them in local time
// shows the day before anywhere west of London, so always stay in UTC.
export const toDay = (value) => new Date(value).toISOString().slice(0, 10);

export const formatDay = (value) =>
  new Date(value).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export const nightsBetween = (start, end) =>
  start && end ? Math.round((new Date(end) - new Date(start)) / 86400000) : 0;

export const formatMonth = (value) =>
  new Date(value).toLocaleDateString("en-US", { month: "long", year: "numeric" });

export const money = (value) =>
  Number(value).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(Number(value)) ? 0 : 2,
  });
