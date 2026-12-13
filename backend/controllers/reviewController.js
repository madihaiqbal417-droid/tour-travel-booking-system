const pool = require("../db");

// READ: all reviews of one package, with the average rating
const getReviews = async (req, res) => {
  const { id } = req.params;

  try {
    const [pkg] = await pool.execute(
      "SELECT id FROM packages WHERE id = ?",
      [id]
    );

    if (pkg.length === 0) {
      return res.status(404).json({ message: "Package not found" });
    }

    const [reviews] = await pool.execute(
      `SELECT r.id, r.rating, r.comment, r.created_at, u.name AS user_name
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.package_id = ?
       ORDER BY r.created_at DESC`,
      [id]
    );

    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    const average = reviews.length > 0 ? Number((total / reviews.length).toFixed(1)) : 0;

    res.json({ average, count: reviews.length, reviews });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};

// CREATE: a customer reviews a package after finishing the trip
const createReview = async (req, res) => {
  const { id } = req.params;
  const { rating, comment } = req.body || {};
  const userId = req.user.id;

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be a whole number from 1 to 5" });
  }

  try {
    const [pkg] = await pool.execute(
      "SELECT id FROM packages WHERE id = ?",
      [id]
    );

    if (pkg.length === 0) {
      return res.status(404).json({ message: "Package not found" });
    }

    // Must have a confirmed booking and the trip must be finished
    const [eligible] = await pool.execute(
      `SELECT b.id
       FROM bookings b
       JOIN packages p ON p.id = b.package_id
       WHERE b.user_id = ?
         AND b.package_id = ?
         AND b.status = 'Confirmed'
         AND DATE_ADD(p.start_date, INTERVAL p.duration_days DAY) <= CURDATE()
       LIMIT 1`,
      [userId, id]
    );

    if (eligible.length === 0) {
      return res.status(403).json({
        message: "You can review only after finishing a confirmed trip"
      });
    }

    const [existing] = await pool.execute(
      "SELECT id FROM reviews WHERE user_id = ? AND package_id = ?",
      [userId, id]
    );

    if (existing.length > 0) {
      return res.status(409).json({ message: "You already reviewed this package" });
    }

    const [result] = await pool.execute(
      "INSERT INTO reviews (user_id, package_id, rating, comment) VALUES (?, ?, ?, ?)",
      [userId, id, rating, comment || null]
    );

    res.status(201).json({
      id: result.insertId,
      package_id: Number(id),
      rating,
      comment: comment || null
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};

module.exports = { getReviews, createReview };