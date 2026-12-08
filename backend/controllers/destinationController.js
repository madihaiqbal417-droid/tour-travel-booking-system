const pool = require("../db");

// READ: all destinations
const getDestinations = async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM destinations ORDER BY id");
    res.json(rows);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};

// READ: one destination by id
const getDestinationById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM destinations WHERE id = ?",
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: "Destination not found" });
    }
    res.json(rows[0]);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database error" });
  }
};

module.exports = { getDestinations, getDestinationById };