const { Op } = require("sequelize");
const { Booking, Spot, sequelize } = require("../db/models");

const CONFLICT = {
  message: "Sorry, this spot is already booked for the specified dates",
  errors: {
    startDate: "Someone has booked some of these nights",
    endDate: "Try different dates",
  },
};

// "YYYY-MM-DD..." -> Date at UTC midnight, or null if missing or not a real day
const toDay = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(value)) return null;
  const day = value.slice(0, 10);
  const date = new Date(day);
  return !isNaN(date) && date.toISOString().startsWith(day) ? date : null;
};

const parseBookingDates = (body) => {
  const start = toDay(body.startDate);
  const end = toDay(body.endDate);
  const errors = {};

  if (!start) errors.startDate = "Pick a check-in date";
  else if (start < toDay(new Date().toISOString())) {
    errors.startDate = "Check-in can't be in the past";
  }
  if (!end) errors.endDate = "Pick a check-out date";
  else if (start && end <= start) errors.endDate = "Check-out must be after check-in";

  return { start, end, errors: Object.keys(errors).length ? errors : null };
};

// Runs write(transaction) unless the stay overlaps another one (returns null).
// The ranges are half-open, so checking in on someone's checkout day is fine.
// The spot row lock serializes writers on Postgres; IMMEDIATE does it on SQLite.
const writeIfFree = ({ spotId, start, end, bookingId }, write) =>
  sequelize.transaction({ type: "IMMEDIATE" }, async (transaction) => {
    await Spot.findByPk(spotId, { transaction, lock: transaction.LOCK.UPDATE });

    const where = {
      spotId,
      startDate: { [Op.lt]: end },
      endDate: { [Op.gt]: start },
    };
    if (bookingId) where.id = { [Op.ne]: bookingId };

    if (await Booking.findOne({ where, transaction })) return null;
    return write(transaction);
  });

module.exports = { CONFLICT, parseBookingDates, writeIfFree };
