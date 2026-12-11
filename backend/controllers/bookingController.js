const pool = require("../db");

// CREATE BOOKING: seats check, save booking + travelers, reduce seats (one transaction)
const createBooking = async (req, res) => {
  const { package_id, travelers } = req.body || {};
  const userId = req.user.id;

  if (!package_id || !Array.isArray(travelers) || travelers.length === 0) {
    return res.status(400).json({
      message: "package_id and at least one traveler are required"
    });
  }

  for (const t of travelers) {
    if (!t.full_name || String(t.full_name).trim() === "" || !Number.isInteger(t.age) || t.age < 0) {
      return res.status(400).json({
        message: "Each traveler needs a full_name and a valid age"
      });
    }
  }

  const numTravelers = travelers.length;
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // FOR UPDATE locks this package row so two people can't book the last seats together
    const [rows] = await connection.execute(
      "SELECT price, seats_left FROM packages WHERE id = ? FOR UPDATE",
      [package_id]
    );

    if (rows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Package not found" });
    }

    const { price, seats_left } = rows[0];

    if (numTravelers > seats_left) {
      await connection.rollback();
      return res.status(400).json({
        message: `Only ${seats_left} seats left`
      });
    }

    const totalPrice = Number(price) * numTravelers;

    const [result] = await connection.execute(
      "INSERT INTO bookings (user_id, package_id, num_travelers, total_price, status) VALUES (?, ?, ?, ?, 'Pending')",
      [userId, package_id, numTravelers, totalPrice]
    );

    const bookingId = result.insertId;

    for (const t of travelers) {
      await connection.execute(
        "INSERT INTO travelers (booking_id, full_name, age) VALUES (?, ?, ?)",
        [bookingId, t.full_name.trim(), t.age]
      );
    }

    await connection.execute(
      "UPDATE packages SET seats_left = seats_left - ? WHERE id = ?",
      [numTravelers, package_id]
    );

    await connection.commit();

    res.status(201).json({
      id: bookingId,
      package_id,
      num_travelers: numTravelers,
      total_price: totalPrice,
      status: "Pending"
    });
  } catch (error) {
    await connection.rollback();
    console.log(error);
    res.status(500).json({ message: "Database error" });
  } finally {
    connection.release();
  }
};

module.exports = { createBooking };