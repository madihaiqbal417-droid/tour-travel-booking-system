// Helper: is this a whole number greater than 0?
const isPositiveInt = (value) =>
  Number.isInteger(Number(value)) && Number(value) > 0;

// Checks the rules for creating or updating a package
const validatePackage = (req, res, next) => {
  const {
    destination_id, title, description, price,
    duration_days, start_date, total_seats, days
  } = req.body || {};

  if (!isPositiveInt(destination_id)) {
    return res.status(400).json({ message: "destination_id must be a whole number above 0" });
  }

  const cleanTitle = String(title || "").trim();
  if (cleanTitle.length < 3 || cleanTitle.length > 150) {
    return res.status(400).json({ message: "Title must be between 3 and 150 characters" });
  }

  if (String(description || "").trim().length < 10) {
    return res.status(400).json({ message: "Description must be at least 10 characters" });
  }

  if (isNaN(Number(price)) || Number(price) <= 0) {
    return res.status(400).json({ message: "Price must be a number above 0" });
  }

  if (!isPositiveInt(duration_days)) {
    return res.status(400).json({ message: "duration_days must be a whole number above 0" });
  }

  // date must look like 2027-09-12 and be a real calendar date
  const date = new Date(start_date);
  if (isNaN(date) || date.toISOString().slice(0, 10) !== String(start_date)) {
    return res.status(400).json({ message: "start_date must be a real date like 2027-09-12" });
  }

  if (!isPositiveInt(total_seats)) {
    return res.status(400).json({ message: "total_seats must be a whole number above 0" });
  }

  if (!Array.isArray(days) || days.length === 0) {
    return res.status(400).json({ message: "At least one day is required" });
  }

  for (let i = 0; i < days.length; i++) {
    if (!days[i] || String(days[i].title || "").trim() === "") {
      return res.status(400).json({ message: "Day " + (i + 1) + " needs a title" });
    }
  }

  next();
};

module.exports = { validatePackage };