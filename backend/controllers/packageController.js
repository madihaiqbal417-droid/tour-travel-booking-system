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
// READ: get one package with its day-by-day plan
const getPackageById = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.execute(
      `SELECT p.id, p.destination_id, p.title, p.description, p.price,
              p.duration_days,
              DATE_FORMAT(p.start_date, '%Y-%m-%d') AS start_date,
              p.total_seats, p.seats_left, p.image,
              d.name AS destination_name
       FROM packages p
       JOIN destinations d ON d.id = p.destination_id
       WHERE p.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Package not found" });
    }

    const [days] = await pool.execute(
      "SELECT id, day_number, title, description FROM package_days WHERE package_id = ? ORDER BY day_number",
      [id]
    );

    res.json({ ...rows[0], days });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};
module.exports = { getPackages, getPackageById };