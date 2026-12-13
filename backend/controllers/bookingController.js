const pool = require("../db");

// Create a booking
const createBooking = async (req, res) => {
  const { package_id, travelers } = req.body;

  if (!package_id || !travelers || travelers.length === 0) {
    return res.status(400).json({ message: "package_id and travelers are required" });
  }

  const count = travelers.length;

  try {
    // 1. check the package and its seats
    const [packages] = await pool.execute(
      "SELECT price, seats_left FROM packages WHERE id = ?",
      [package_id]
    );

    if (packages.length === 0) {
      return res.status(404).json({ message: "Package not found" });
    }

    if (count > packages[0].seats_left) {
      return res.status(400).json({ message: "Not enough seats left" });
    }

    const totalPrice = packages[0].price * count;

    // 2. save everything in one transaction
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [result] = await connection.execute(
        "INSERT INTO bookings (user_id, package_id, num_travelers, total_price, status) VALUES (?, ?, ?, ?, 'Pending')",
        [req.user.id, package_id, count, totalPrice]
      );

      for (const t of travelers) {
        await connection.execute(
          "INSERT INTO travelers (booking_id, full_name, age) VALUES (?, ?, ?)",
          [result.insertId, t.full_name, t.age]
        );
      }

      await connection.execute(
        "UPDATE packages SET seats_left = seats_left - ? WHERE id = ?",
        [count, package_id]
      );

      await connection.commit();

      res.status(201).json({
        id: result.insertId,
        total_price: totalPrice,
        status: "Pending"
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};

// My bookings
const getMyBookings = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT b.id, p.title, b.num_travelers, b.total_price, b.status, b.booking_date FROM bookings b JOIN packages p ON p.id = b.package_id WHERE b.user_id = ? ORDER BY b.id DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};

// Cancel a booking and return the seats
const cancelBooking = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM bookings WHERE id = ?",
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const booking = rows[0];

    if (booking.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only cancel your own booking" });
    }

    if (booking.status === "Cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }

    await pool.execute(
      "UPDATE bookings SET status = 'Cancelled' WHERE id = ?",
      [booking.id]
    );

    await pool.execute(
      "UPDATE packages SET seats_left = seats_left + ? WHERE id = ?",
      [booking.num_travelers, booking.package_id]
    );

    res.json({ message: "Booking cancelled, seats returned" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};

module.exports = { createBooking, getMyBookings, cancelBooking };