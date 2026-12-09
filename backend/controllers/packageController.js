const pool = require("../db");

// READ: get all packages
const getPackages = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.id, p.destination_id, p.title, p.description, p.price,
              p.duration_days,
              DATE_FORMAT(p.start_date, '%Y-%m-%d') AS start_date,
              p.total_seats, p.seats_left, p.image,
              d.name AS destination_name
       FROM packages p
       JOIN destinations d ON d.id = p.destination_id
       ORDER BY p.start_date`
    );
    res.json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};

module.exports = { getPackages };